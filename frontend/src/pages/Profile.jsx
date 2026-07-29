import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../components/useAuth"
import { getMyProfile, updateMyProfile } from "../services/authors"

function Profile() {
  const navigate = useNavigate()
  const { currentUser, updateCurrentUser } = useAuth()
  const [formData, setFormData] = useState({
    name: "",
    profileImage: "",
    designation: "",
    skills: "",
    education: "",
    bio: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let isMounted = true

    async function loadProfile() {
      if (!currentUser) {
        navigate("/login")
        return
      }

      try {
        const profile = await getMyProfile()
        if (isMounted) {
          setFormData({
            name: profile.name || "",
            profileImage: profile.profileImage || "",
            designation: profile.designation || "",
            skills: Array.isArray(profile.skills) ? profile.skills.join(", ") : "",
            education: profile.education || "",
            bio: profile.bio || "",
          })
        }
      } catch (err) {
        if (isMounted) {
          setError("Could not load profile details.")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadProfile()

    return () => {
      isMounted = false
    }
  }, [currentUser, navigate])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage("")
    setError("")

    if (!formData.name.trim()) {
      setError("Name is required.")
      return
    }

    setSaving(true)

    try {
      const updatedUser = await updateMyProfile({
        ...formData,
        name: formData.name.trim(),
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      })

      updateCurrentUser(updatedUser)
      setMessage("Profile updated successfully.")
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="text-slate-300">Loading profile...</p>
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-[32px] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:items-center">
          <div className="flex justify-center lg:justify-start">
            <div className="h-40 w-40 overflow-hidden rounded-full border border-cyan-400/30 bg-slate-950">
              {formData.profileImage ? (
                <img
                  src={formData.profileImage}
                  alt={formData.name || "Profile preview"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl font-bold text-cyan-200">
                  {(formData.name || currentUser?.name || "A").charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          </div>
          <div>
            <p className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-200">
              Author profile
            </p>
            <h1 className="text-4xl font-extrabold text-white">Edit your profile</h1>
            <p className="mt-3 max-w-3xl text-slate-300">
              Add the details readers see when they hover your author name or open your author page.
            </p>
          </div>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl md:p-8"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <label className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
              required
            />
          </label>

          <label className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Profile picture URL</span>
            <input
              type="url"
              name="profileImage"
              value={formData.profileImage}
              onChange={handleChange}
              placeholder="https://example.com/photo.jpg"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>

          <label className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Designation</span>
            <input
              type="text"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              placeholder="Frontend Developer"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>

          <label className="space-y-2">
            <span className="block text-sm font-semibold text-slate-200">Skills</span>
            <input
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </label>
        </div>

        <label className="mt-6 block space-y-2">
          <span className="block text-sm font-semibold text-slate-200">Education</span>
          <input
            type="text"
            name="education"
            value={formData.education}
            onChange={handleChange}
            placeholder="B.Tech Computer Science"
            className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          />
        </label>

        <label className="mt-6 block space-y-2">
          <span className="block text-sm font-semibold text-slate-200">About</span>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            rows={6}
            placeholder="Write a short author bio..."
            className="w-full resize-y rounded-[28px] border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
          />
        </label>

        {(message || error) && (
          <p
            className={`mt-6 rounded-3xl border px-5 py-4 text-sm ${
              error
                ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                : "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {error || message}
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary disabled:pointer-events-none disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
          {currentUser?.id && (
            <Link to={`/authors/${currentUser.id}`} className="btn-secondary">
              View Public Profile
            </Link>
          )}
        </div>
      </form>
    </div>
  )
}

export default Profile
