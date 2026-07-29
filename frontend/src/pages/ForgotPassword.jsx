import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import API from "../services/api"

function ForgotPassword() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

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

    if (formData.newPassword.length < 6) {
      setError("Password must be at least 6 characters long.")
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setLoading(true)

    try {
      await API.post("/auth/forgot-password", {
        email: formData.email,
        newPassword: formData.newPassword,
      })

      setMessage("Password updated successfully. Redirecting to login...")
      setFormData({ email: "", newPassword: "", confirmPassword: "" })

      setTimeout(() => {
        navigate("/login")
      }, 1200)
    } catch (err) {
      setError(err.response?.data?.message || "Could not update password. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950/90 px-4 py-10 text-slate-100">
      <form
        onSubmit={handleSubmit}
        className="glass-card w-full max-w-md rounded-[32px] border border-white/10 bg-slate-900/85 p-10 shadow-2xl"
      >
        <h1 className="text-3xl font-bold text-white text-center mb-6">Reset password</h1>
        <p className="text-center text-slate-400 mb-8">
          Enter your registered email and choose a new password.
        </p>

        <input
          type="email"
          name="email"
          placeholder="Registered email"
          value={formData.email}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-4"
          required
        />
        <input
          type="password"
          name="newPassword"
          placeholder="New password"
          value={formData.newPassword}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-4"
          required
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm new password"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-6"
          required
        />

        {(message || error) && (
          <p
            className={`mb-5 rounded-3xl border px-5 py-4 text-sm ${
              error
                ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                : "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
            }`}
          >
            {error || message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>

        <p className="text-center text-slate-400 mt-5">
          Remembered it?{" "}
          <Link to="/login" className="text-cyan-300 hover:text-cyan-100">
            Login
          </Link>
        </p>
      </form>
    </div>
  )
}

export default ForgotPassword
