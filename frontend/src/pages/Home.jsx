import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../components/useAuth"
import { deleteBlog, getBlogs, updateBlog } from "../services/blogs"

function Home() {
  const { currentUser } = useAuth()
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingBlogId, setEditingBlogId] = useState(null)
  const [editForm, setEditForm] = useState({ title: "", summary: "" })
  const [actionMessage, setActionMessage] = useState("")
  const [actionError, setActionError] = useState("")
  const [saving, setSaving] = useState(false)

  const canManageBlog = (blog) => {
    if (!currentUser) {
      return false
    }

    return (
      String(blog.authorId) === String(currentUser.id) ||
      blog.authorEmail === currentUser.email ||
      blog.author === currentUser.name
    )
  }

  const refreshBlogs = async () => {
    try {
      const blogList = await getBlogs()
      setBlogs(blogList)
    } catch (err) {
      console.error("Failed to load blogs:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let isMounted = true

    getBlogs()
      .then((blogList) => {
        if (isMounted) {
          setBlogs(blogList)
        }
      })
      .catch((err) => {
        console.error("Failed to load blogs:", err)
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

  const startEditing = (blog) => {
    setActionMessage("")
    setActionError("")
    setEditingBlogId(blog.id)
    setEditForm({
      title: blog.title,
      summary: blog.summary,
    })
  }

  const cancelEditing = () => {
    setEditingBlogId(null)
    setEditForm({ title: "", summary: "" })
  }

  const handleEditChange = (event) => {
    const { name, value } = event.target
    setEditForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSaveBlog = async (blogId) => {
    setActionMessage("")
    setActionError("")

    if (!editForm.title.trim() || !editForm.summary.trim()) {
      setActionError("Title and summary are required.")
      return
    }

    setSaving(true)
    try {
      await updateBlog(blogId, {
        title: editForm.title.trim(),
        summary: editForm.summary.trim(),
      })
      await refreshBlogs()
      cancelEditing()
      setActionMessage("Blog updated successfully.")
    } catch (error) {
      console.error("Failed to update blog:", error)
      setActionError("Could not update the blog. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteBlog = async (blogId) => {
    const shouldDelete = window.confirm("Delete this blog permanently?")
    if (!shouldDelete) {
      return
    }

    setActionMessage("")
    setActionError("")
    setSaving(true)
    try {
      await deleteBlog(blogId)
      await refreshBlogs()
      if (editingBlogId === blogId) {
        cancelEditing()
      }
      setActionMessage("Blog deleted successfully.")
    } catch (error) {
      console.error("Failed to delete blog:", error)
      setActionError("Could not delete the blog. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/80 p-10 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
        <div className="hero-glow" />
        <div className="relative z-10 space-y-6">
          <p className="inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-200">
            AI-powered summarisation for modern bloggers
          </p>
          <h1 className="text-5xl font-extrabold tracking-tight text-white md:text-6xl">
             Blogs With AI Summarisation
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-slate-300">
            Use Gemini AI to extract the best insight from any article, blog post, or document. Sign in and let the summariser work for you.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/summariser" className="btn-primary">
              Start Summarising
            </Link>
            <Link to="/blog" className="btn-secondary">
              Browse Blog Posts
            </Link>
          </div>
        </div>
      </section>

      {!currentUser && (
        <section className="glass-card rounded-[28px] border border-white/10 p-8">
          <h2 className="text-2xl font-semibold text-white mb-3">Unlock the AI summariser</h2>
          <p className="text-slate-300 mb-6">
            Sign in to access advanced summarisation, save blogs, and generate smarter content faster.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/login" className="btn-primary">
              Login
            </Link>
            <Link to="/signup" className="btn-secondary">
              Signup
            </Link>
          </div>
        </section>
      )}

      <div className="card-grid">
        <div className="glass-card rounded-[28px] border border-white/10 p-8">
          <h3 className="text-2xl font-semibold text-white mb-3">
            All blog posts
          </h3>
          {loading ? (
            <p className="text-slate-300">Loading blogs...</p>
          ) : blogs.length === 0 ? (
              <div className="space-y-5">
                <p className="text-slate-300 leading-relaxed">
                  No blogs have been published yet.
                </p>
                {currentUser ? (
                  <Link to="/create-blog" className="btn-primary inline-flex">
                    Create Blog
                  </Link>
                ) : (
                  <Link to="/login" className="btn-primary inline-flex">
                    Login to Create Blog
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {(actionMessage || actionError) && (
                  <p
                    className={`rounded-3xl border px-5 py-4 text-sm ${
                      actionError
                        ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                        : "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                    }`}
                  >
                    {actionError || actionMessage}
                  </p>
                )}
                {blogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5"
                  >
                    {editingBlogId === blog.id ? (
                      <div className="space-y-4">
                        <input
                          type="text"
                          name="title"
                          value={editForm.title}
                          onChange={handleEditChange}
                          className="w-full rounded-[20px] border border-white/10 bg-slate-900 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                          placeholder="Blog title"
                        />
                        <textarea
                          name="summary"
                          value={editForm.summary}
                          onChange={handleEditChange}
                          rows={5}
                          className="w-full resize-y rounded-[22px] border border-white/10 bg-slate-900 px-4 py-3 text-sm leading-6 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                          placeholder="Blog summary"
                        />
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleSaveBlog(blog.id)}
                            disabled={saving}
                            className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 disabled:pointer-events-none disabled:opacity-60"
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={saving}
                            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:pointer-events-none disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h4 className="text-lg font-semibold text-white">{blog.title}</h4>
                        {blog.author && (
                          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200">
                            By {blog.author}
                          </p>
                        )}
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-300">
                          {blog.summary}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <Link
                            to={`/blog/${blog.id}`}
                            className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                          >
                            View
                          </Link>
                          {canManageBlog(blog) && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditing(blog)}
                                disabled={saving}
                                className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20 disabled:pointer-events-none disabled:opacity-60"
                              >
                                Modify
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteBlog(blog.id)}
                                disabled={saving}
                                className="rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:pointer-events-none disabled:opacity-60"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                ))}
                <Link to="/blog" className="btn-secondary inline-flex">
                  View All Blogs
                </Link>
              </div>
            )
          }
          <p className="mt-5 text-slate-400">
            Use the summariser page to convert long text into a short, polished summary in seconds.
          </p>
        </div>

        <div className="glass-card rounded-[28px] border border-white/10 p-8">
          <h3 className="text-2xl font-semibold text-white mb-3">Why this app?</h3>
          <ul className="space-y-3 text-slate-300">
            <li>• Fast AI summarisation for blog content</li>
            <li>• Clean management for posts and drafts</li>
            <li>• Elegant, modern interface for writers</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Home
