import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import AuthorBadge from "../components/AuthorBadge"
import { getBlogs } from "../services/blogs"

function BlogDetails() {
  const { blogId } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let isMounted = true

    getBlogs()
      .then((blogs) => {
        if (!isMounted) {
          return
        }

        const selectedBlog = blogs.find((item) => String(item.id) === String(blogId))
        if (selectedBlog) {
          setBlog(selectedBlog)
          setError("")
        } else {
          setError("Blog not found.")
        }
      })
      .catch((err) => {
        console.error("Failed to fetch blog:", err)
        if (isMounted) {
          setError("Could not load this blog. Please try again.")
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [blogId])

  const publishedDate = blog?.createdAt
    ? new Date(blog.createdAt).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : ""

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link to="/blog" className="btn-secondary inline-flex">
        Back to Blogs
      </Link>

      <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl md:p-8">
        {loading ? (
          <p className="text-slate-300">Loading blog...</p>
        ) : error ? (
          <div className="space-y-5">
            <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
              {error}
            </p>
            <Link to="/blog" className="btn-primary inline-flex">
              Browse Blogs
            </Link>
          </div>
        ) : (
          <article>
            <p className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-200">
              Blog post
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
              {blog.title}
            </h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-400">
              {blog.author && <AuthorBadge blog={blog} />}
              {publishedDate && <span>Published {publishedDate}</span>}
            </div>
            <p className="mt-8 whitespace-pre-wrap text-base leading-8 text-slate-200">
              {blog.summary}
            </p>
          </article>
        )}
      </section>
    </div>
  )
}

export default BlogDetails
