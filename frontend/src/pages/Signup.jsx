import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/useAuth";

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await signup(formData.name, formData.email, formData.password);
      if (result) {
        alert("Signup Successful! Please login.");
        navigate("/login");
      } else {
        alert("User already exists with this email");
      }
    } catch (error) {
      alert("Signup failed. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950/90 px-4 py-10 text-slate-100">
      <form
        onSubmit={handleSubmit}
        className="glass-card w-full max-w-md rounded-[32px] border border-white/10 bg-slate-900/85 p-10 shadow-2xl"
      >
        <h1 className="text-3xl font-bold text-white text-center mb-6">Create your account</h1>
        <p className="text-center text-slate-400 mb-8">
          Signup to save your summaries and write better blog posts.
        </p>
        <input
          type="text"
          name="name"
          placeholder="Enter Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-4"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Enter Email"
          value={formData.email}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-4"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          value={formData.password}
          onChange={handleChange}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 mb-6"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full disabled:pointer-events-none disabled:opacity-60"
        >
          {loading ? "Signing up..." : "Signup"}
        </button>
        <p className="text-center text-slate-400 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-300 hover:text-cyan-100">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;