import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/useAuth";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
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
      const result = await login(formData.email, formData.password);
      if (result) {
        alert("Login Successful");
        navigate("/");
      } else {
        alert("Invalid Email or Password");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login failed. Please check that the backend server is running.");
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
        <h1 className="text-3xl font-bold text-white text-center mb-6">Welcome Back</h1>
        <p className="text-center text-slate-400 mb-8">
          Login to access the AI summariser and manage your blogs.
        </p>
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
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="text-center text-slate-400 mt-4">
          Forgot your password?{' '}
          <Link to="/forgot-password" className="text-cyan-300 hover:text-cyan-100">
            Reset it
          </Link>
        </p>
        <p className="text-center text-slate-400 mt-5">
          Don't have an account?{' '}
          <Link to="/signup" className="text-cyan-300 hover:text-cyan-100">
            Signup
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
