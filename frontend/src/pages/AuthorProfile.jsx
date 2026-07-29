import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import AuthorBadge from "../components/AuthorBadge"
import { useAuth } from "../components/useAuth"
import { followAuthor, getAuthorProfile, getMyProfile, unfollowAuthor } from "../services/authors"
import { getBlogs } from "../services/blogs"

function AuthorProfile() {
  const { authorId, authorEmail } = useParams()
  const { currentUser, updateCurrentUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [blogs, setBlogs] = useState([])
  const [following, setFollowing] = useState([])
  const [loading, setLoading] = useState(true)
  const [savingFollow, setSavingFollow] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let isMounted = true

    async function loadAuthor() {
      try {
        const authorProfile = await getAuthorProfile({
          authorId,
          authorEmail,
        })
        const blogList = await getBlogs()
        const currentProfile = currentUser ? await getMyProfile() : null
        const authorBlogs = blogList.filter((blog) => (
          String(blog.authorId) === String(authorProfile.id) ||
          blog.authorEmail === authorProfile.email ||
          blog.author === authorProfile.name
        ))

        if (isMounted) {
          setProfile(authorProfile)
          setBlogs(authorBlogs)
          setFollowing(currentProfile?.following || [])
          setError("")
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not load this author profile.")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadAuthor()

    return () => {
      isMounted = false
    }
  }, [authorId, authorEmail, currentUser?.id])

  const isOwnProfile = String(profile?.id) === String(currentUser?.id)
  const isFollowing = following.includes(String(profile?.id))

  const handleToggleFollow = async () => {
    if (!currentUser || !profile) {
      setError("Please login to follow authors.")
      return
    }

    setSavingFollow(true)
    setError("")

    try {
      const result = isFollowing
        ? await unfollowAuthor(profile.id)
        : await followAuthor(profile.id)

      setFollowing(result.following || [])
      updateCurrentUser({
        ...currentUser,
        following: result.following || [],
      })
    } catch (err) {
      setError(err.response?.data?.message || "Could not update follow status.")
    } finally {
      setSavingFollow(false)
    }
  }

  const joinedDate = profile?.joinedAt
    ? new Date(profile.joinedAt).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : ""

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap gap-3">
        <Link to="/blog" className="btn-secondary inline-flex">
          Back to Blogs
        </Link>
        <Link to="/authors" className="btn-secondary inline-flex">
          Browse Authors
        </Link>
      </div>

      {loading ? (
        <p className="text-slate-300">Loading author...</p>
      ) : error ? (
        <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
          {error}
        </p>
      ) : (
        <>
          <section className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
            <div className="grid gap-7 md:grid-cols-[150px_1fr] md:items-center">
              <div className="h-36 w-36 overflow-hidden rounded-full border border-cyan-400/30 bg-slate-950">
                {profile.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-5xl font-bold text-cyan-200">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <p className="mb-4 inline-flex rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-1 text-sm font-semibold text-emerald-200">
                  Author profile
                </p>
                <h1 className="text-4xl font-extrabold text-white">{profile.name}</h1>
                {profile.designation && (
                  <p className="mt-2 text-lg font-semibold text-cyan-200">{profile.designation}</p>
                )}
                <p className="mt-2 break-all text-sm text-slate-400">{profile.email}</p>
                <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300">{profile.bio}</p>
                {currentUser && !isOwnProfile && (
                  <button
                    type="button"
                    onClick={handleToggleFollow}
                    disabled={savingFollow}
                    className={`mt-5 rounded-full border px-5 py-3 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-60 ${
                      isFollowing
                        ? "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                        : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
                    }`}
                  >
                    {savingFollow ? "Updating..." : isFollowing ? "Unfollow Author" : "Follow Author"}
                  </button>
                )}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-300">
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                {blogs.length} published blog{blogs.length === 1 ? "" : "s"}
              </span>
              {joinedDate && (
                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                  Joined {joinedDate}
                </span>
              )}
            </div>
            {(profile.skills?.length > 0 || profile.education) && (
              <div className="mt-7 grid gap-5 md:grid-cols-2">
                {profile.skills?.length > 0 && (
                  <div className="rounded-[24px] border border-white/10 bg-slate-950/55 p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
                      Skills
                    </h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {profile.education && (
                  <div className="rounded-[24px] border border-white/10 bg-slate-950/55 p-5">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-200">
                      Education
                    </h2>
                    <p className="mt-4 text-sm leading-6 text-slate-300">{profile.education}</p>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl">
            <h2 className="text-2xl font-bold text-white">Blogs by {profile.name}</h2>
            <div className="mt-5 space-y-4">
              {blogs.length === 0 ? (
                <p className="text-slate-300">This author has not published blogs yet.</p>
              ) : (
                blogs.map((blog) => (
                  <article
                    key={blog.id}
                    className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5"
                  >
                    <h3 className="text-xl font-semibold text-white">{blog.title}</h3>
                    <div className="mt-3">
                      <AuthorBadge blog={blog} />
                    </div>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">
                      {blog.summary}
                    </p>
                    <Link
                      to={`/blog/${blog.id}`}
                      className="mt-4 inline-flex rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      View Blog
                    </Link>
                  </article>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

export default AuthorProfile
