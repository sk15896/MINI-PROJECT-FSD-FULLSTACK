import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../components/useAuth"
import {
  followAuthor,
  getAuthors,
  getMyProfile,
  unfollowAuthor,
} from "../services/authors"
import { getBlogs } from "../services/blogs"

function Authors() {
  const { currentUser, updateCurrentUser } = useAuth()
  const [authors, setAuthors] = useState([])
  const [blogs, setBlogs] = useState([])
  const [following, setFollowing] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingAuthorId, setSavingAuthorId] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let isMounted = true

    async function loadAuthors() {
      try {
        const [authorList, blogList] = await Promise.all([
          getAuthors(),
          getBlogs(),
        ])

        let profile = currentUser
        if (currentUser) {
          profile = await getMyProfile()
        }

        if (isMounted) {
          setAuthors(authorList)
          setBlogs(blogList)
          setFollowing(profile?.following || [])
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not load authors.")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadAuthors()

    return () => {
      isMounted = false
    }
  }, [currentUser?.id])

  const visibleAuthors = useMemo(() => (
    authors.filter((author) => String(author.id) !== String(currentUser?.id))
  ), [authors, currentUser])

  const followedAuthors = useMemo(() => (
    authors.filter((author) => following.includes(String(author.id)))
  ), [authors, following])

  const followedBlogs = useMemo(() => (
    blogs.filter((blog) => following.includes(String(blog.authorId)))
  ), [blogs, following])

  const isFollowing = (authorId) => following.includes(String(authorId))

  const handleToggleFollow = async (authorId) => {
    if (!currentUser) {
      setError("Please login to follow authors.")
      return
    }

    setError("")
    setSavingAuthorId(authorId)

    try {
      const result = isFollowing(authorId)
        ? await unfollowAuthor(authorId)
        : await followAuthor(authorId)

      setFollowing(result.following || [])
      setAuthors(result.authors || authors)
      updateCurrentUser({
        ...currentUser,
        following: result.following || [],
      })
    } catch (err) {
      setError(err.response?.data?.message || "Could not update follow status.")
    } finally {
      setSavingAuthorId("")
    }
  }

  const renderAvatar = (author) => (
    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-cyan-400/30 bg-slate-950">
      {author.profileImage ? (
        <img src={author.profileImage} alt={author.name} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-cyan-200">
          {author.name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
        <h1 className="text-4xl font-extrabold text-white">Authors</h1>
        <p className="mt-3 max-w-3xl text-slate-300">
          Discover authors, follow the ones you like, and quickly view their latest blogs.
        </p>
      </section>

      {error && (
        <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          {error}
        </p>
      )}

      <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-white">Following</h2>
        {!currentUser ? (
          <p className="mt-4 text-slate-300">Login to follow authors and track their blogs.</p>
        ) : loading ? (
          <p className="mt-4 text-slate-300">Loading authors...</p>
        ) : followedAuthors.length === 0 ? (
          <p className="mt-4 text-slate-300">You are not following any authors yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {followedAuthors.map((author) => (
              <article key={author.id} className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5">
                <div className="flex gap-4">
                  {renderAvatar(author)}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold text-white">{author.name}</h3>
                    {author.designation && <p className="text-sm text-cyan-200">{author.designation}</p>}
                    <p className="mt-2 text-sm text-slate-400">
                      {author.blogCount} blog{author.blogCount === 1 ? "" : "s"} published
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link to={`/authors/${author.id}`} className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                        View Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggleFollow(author.id)}
                        disabled={savingAuthorId === author.id}
                        className="rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 disabled:pointer-events-none disabled:opacity-60"
                      >
                        {savingAuthorId === author.id ? "Updating..." : "Unfollow"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-white">Blogs from followed authors</h2>
        {!currentUser ? (
          <p className="mt-4 text-slate-300">Follow authors to collect their blogs here.</p>
        ) : followedBlogs.length === 0 ? (
          <p className="mt-4 text-slate-300">No blogs from followed authors yet.</p>
        ) : (
          <div className="mt-5 space-y-4">
            {followedBlogs.map((blog) => (
              <article key={blog.id} className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5">
                <h3 className="text-xl font-semibold text-white">{blog.title}</h3>
                <p className="mt-1 text-sm text-cyan-200">By {blog.author || "Unknown author"}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">{blog.summary}</p>
                <Link to={`/blog/${blog.id}`} className="mt-4 inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                  Read Blog
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-white">All authors</h2>
        {loading ? (
          <p className="mt-4 text-slate-300">Loading authors...</p>
        ) : visibleAuthors.length === 0 ? (
          <p className="mt-4 text-slate-300">No other authors available yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleAuthors.map((author) => (
              <article key={author.id} className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5">
                <div className="flex gap-4">
                  {renderAvatar(author)}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-white">{author.name}</h3>
                    {author.designation && <p className="text-sm text-cyan-200">{author.designation}</p>}
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-300">{author.bio}</p>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                      {author.blogCount} blogs · {author.followerCount} followers
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link to={`/authors/${author.id}`} className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200">
                        Profile
                      </Link>
                      {currentUser && (
                        <button
                          type="button"
                          onClick={() => handleToggleFollow(author.id)}
                          disabled={savingAuthorId === author.id}
                          className={`rounded-full border px-4 py-2 text-sm font-semibold disabled:pointer-events-none disabled:opacity-60 ${
                            isFollowing(author.id)
                              ? "border-rose-400/30 bg-rose-500/10 text-rose-200"
                              : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
                          }`}
                        >
                          {savingAuthorId === author.id
                            ? "Updating..."
                            : isFollowing(author.id)
                              ? "Unfollow"
                              : "Follow"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Authors
