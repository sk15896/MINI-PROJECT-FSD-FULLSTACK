import API from "./api"

const LOCAL_BLOGS_KEY = "localBlogs"

function normalizeBlog(blog) {
  return {
    ...blog,
    id: blog.id || blog._id,
  }
}

function getLocalBlogs() {
  const stored = localStorage.getItem(LOCAL_BLOGS_KEY)
  if (!stored) {
    return []
  }

  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.warn("Failed to parse local blogs, resetting local blog store.", error)
    localStorage.removeItem(LOCAL_BLOGS_KEY)
    return []
  }
}

function setLocalBlogs(blogs) {
  localStorage.setItem(LOCAL_BLOGS_KEY, JSON.stringify(blogs))
}

function sortBlogsByNewest(blogs) {
  return [...blogs].sort((a, b) => {
    const firstDate = new Date(a.createdAt || 0).getTime()
    const secondDate = new Date(b.createdAt || 0).getTime()
    return secondDate - firstDate
  })
}

function getBlogKey(blog) {
  if (blog.id || blog._id) {
    return `id:${blog.id || blog._id}`
  }

  return [
    "draft",
    blog.title || "",
    blog.authorEmail || "",
    blog.createdAt || "",
  ].join(":")
}

function mergeBlogs(...blogGroups) {
  const blogMap = new Map()

  blogGroups.flat().forEach((blog) => {
    const normalizedBlog = normalizeBlog(blog)
    blogMap.set(getBlogKey(normalizedBlog), normalizedBlog)
  })

  return sortBlogsByNewest([...blogMap.values()])
}

export async function getBlogs() {
  const localBlogs = getLocalBlogs()

  try {
    const response = await API.get("/blogs")
    return mergeBlogs(response.data, localBlogs)
  } catch (error) {
    console.warn("Blogs API unavailable, using local fallback blogs.", error)
    return sortBlogsByNewest(localBlogs.map(normalizeBlog))
  }
}

export async function createBlog(blog) {
  const blogToSave = {
    createdAt: new Date().toISOString(),
    ...blog,
  }

  try {
    const response = await API.post("/blogs", blogToSave)
    return normalizeBlog(response.data)
  } catch (error) {
    console.warn("Failed to publish blog to API, saving locally.", error)
    if (error.response?.status === 401) {
      throw error
    }

    const savedBlog = { ...blogToSave, id: blogToSave.id || Date.now() }
    const blogs = getLocalBlogs()
    setLocalBlogs([...blogs, savedBlog])
    return savedBlog
  }
}

export async function updateBlog(blogId, updates) {
  const updatedAt = new Date().toISOString()

  try {
    const response = await API.patch(`/blogs/${blogId}`, {
      ...updates,
      updatedAt,
    })
    return normalizeBlog(response.data)
  } catch (error) {
    console.warn("Failed to update blog through API, updating locally.", error)
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw error
    }

    const blogs = getLocalBlogs()
    const updatedBlogs = blogs.map((blog) =>
      String(blog.id) === String(blogId)
        ? { ...blog, ...updates, updatedAt }
        : blog
    )
    setLocalBlogs(updatedBlogs)
    return updatedBlogs.find((blog) => String(blog.id) === String(blogId))
  }
}

export async function deleteBlog(blogId) {
  try {
    await API.delete(`/blogs/${blogId}`)
  } catch (error) {
    console.warn("Failed to delete blog through API, deleting locally.", error)
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw error
    }

    const blogs = getLocalBlogs()
    setLocalBlogs(blogs.filter((blog) => String(blog.id) !== String(blogId)))
  }
}

export function getBlogsByUser(blogs, user) {
  if (!user) {
    return []
  }

  return blogs.filter((blog) => {
    return (
      String(blog.authorId) === String(user.id) ||
      blog.authorEmail === user.email ||
      blog.author === user.name
    )
  })
}
