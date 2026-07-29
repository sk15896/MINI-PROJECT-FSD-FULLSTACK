import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { getAuthorProfile } from "../services/authors"

function AuthorBadge({ blog }) {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const authorName = blog.author || "Unknown author"
  const profilePath = blog.authorId
    ? `/authors/${blog.authorId}`
    : blog.authorEmail
      ? `/authors/email/${encodeURIComponent(blog.authorEmail)}`
      : ""

  useEffect(() => {
    setProfile(null)
    setLoaded(false)
  }, [blog.authorId, blog.authorEmail])

  const loadProfile = async () => {
    if (loaded || loading || (!blog.authorId && !blog.authorEmail)) {
      return
    }

    setLoading(true)
    try {
      const authorProfile = await getAuthorProfile({
        authorId: blog.authorId,
        authorEmail: blog.authorEmail,
      })
      setProfile(authorProfile)
    } catch (error) {
      setProfile({
        name: authorName,
        email: blog.authorEmail,
        bio: "Profile details are not available for this author.",
        blogCount: 0,
      })
    } finally {
      setLoaded(true)
      setLoading(false)
    }
  }

  const content = (
    <span
      onMouseEnter={loadProfile}
      onFocus={loadProfile}
      className="group relative inline-flex w-fit items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200"
      tabIndex={0}
    >
      By {authorName}
      <span className="pointer-events-none absolute left-0 top-full z-20 mt-3 hidden w-72 rounded-2xl border border-white/10 bg-slate-950 p-4 text-left text-slate-200 shadow-2xl shadow-cyan-500/20 group-hover:block group-focus:block">
        {loading ? (
          <span className="text-sm text-slate-400">Loading author...</span>
        ) : (
          <>
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-cyan-400/20 bg-slate-900 text-sm font-bold text-cyan-200">
                {profile?.profileImage ? (
                  <img
                    src={profile.profileImage}
                    alt={profile?.name || authorName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (profile?.name || authorName).charAt(0).toUpperCase()
                )}
              </span>
              <span>
                <span className="block text-sm font-bold text-white">{profile?.name || authorName}</span>
                {profile?.designation && (
                  <span className="mt-0.5 block text-xs text-cyan-200">{profile.designation}</span>
                )}
              </span>
            </span>
            {profile?.email && (
              <span className="mt-1 block break-all text-xs text-slate-400">{profile.email}</span>
            )}
            <span className="mt-3 block text-sm leading-6 text-slate-300">
              {profile?.bio || "Hover to load author details."}
            </span>
            {profile?.skills?.length > 0 && (
              <span className="mt-3 flex flex-wrap gap-2">
                {profile.skills.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </span>
            )}
            {typeof profile?.blogCount === "number" && (
              <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200">
                {profile.blogCount} published blog{profile.blogCount === 1 ? "" : "s"}
              </span>
            )}
          </>
        )}
      </span>
    </span>
  )

  if (!profilePath) {
    return content
  }

  return (
    <Link to={profilePath} className="inline-flex">
      {content}
    </Link>
  )
}

export default AuthorBadge
