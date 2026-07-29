import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import AuthorBadge from "../components/AuthorBadge"
import { useAuth } from "../components/useAuth"
import { getBlogs } from "../services/blogs"

function BlogPage() {
  const { currentUser } = useAuth()
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)

  const isCurrentUserBlog = (blog) => {
    if (!currentUser) {
      return false
    }

    return (
      String(blog.authorId) === String(currentUser.id) ||
      blog.authorEmail === currentUser.email ||
      blog.author === currentUser.name
    )
  }

  const myBlogs = blogs.filter(isCurrentUserBlog)
  const otherBlogs = currentUser ? blogs.filter((blog) => !isCurrentUserBlog(blog)) : blogs

  const renderBlogCard = (blog) => (
    <article
      key={blog.id}
      className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30"
    >
      <h3 className="text-2xl font-semibold text-white mb-3">{blog.title}</h3>
      {blog.author && (
        <div className="mb-4">
          <AuthorBadge blog={blog} />
        </div>
      )}
      <p className="text-slate-300 mb-4">{blog.summary}</p>
      <Link
        to={`/blog/${blog.id}`}
        className="inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
      >
        Read Blog
      </Link>
    </article>
  )

  useEffect(() => {
    let isMounted = true

    getBlogs()
      .then((blogs) => {
        if (isMounted) {
          setBlogs(blogs)
        }
      })
      .catch((err) => {
        console.error("Failed to fetch blogs:", err)
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white">Blog Posts</h1>
            <p className="text-slate-300 mt-3 max-w-2xl">
              Browse AI-curated blog posts and run them through the summariser to turn long text into crisp insights.
            </p>
          </div>
          <Link to="/summariser" className="btn-primary">
            Go to Summariser
          </Link>
        </div>
      </section>

      {currentUser && (
        <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
          <div className="mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">My Blogs</h2>
              <p className="mt-1 text-sm text-slate-400">Posts created by your account.</p>
            </div>
            <Link to="/create-blog" className="btn-primary">
              Create Blog
            </Link>
          </div>
          {loading ? (
            <p className="text-slate-300">Loading blogs...</p>
          ) : myBlogs.length === 0 ? (
            <p className="text-slate-300">You have not published any blogs yet.</p>
          ) : (
            <div className="space-y-4">
              {myBlogs.map(renderBlogCard)}
            </div>
          )}
        </section>
      )}

      <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
        <div className="mb-5">
          <h2 className="text-2xl font-bold text-white">
            {currentUser ? "All Blogs" : "All Blog Posts"}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {currentUser
              ? "Posts published by other authors."
              : "Posts published by every author."}
          </p>
        </div>
        {loading ? (
          <p className="text-slate-300">Loading blogs...</p>
        ) : otherBlogs.length === 0 ? (
          <p className="text-slate-300">
            {currentUser ? "No other authors have published blogs yet." : "No blogs available yet."}
          </p>
        ) : (
          <div className="space-y-4">
            {otherBlogs.map(renderBlogCard)}
          </div>
        )}
      </section>
    </div>
  )
}

export default BlogPage
