import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './useAuth';

function Navbar() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="relative overflow-hidden border-b border-white/10 bg-slate-950/95 text-slate-100 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="relative z-10 text-xl font-bold tracking-tight text-cyan-300">
          AI Summariser Studio
        </Link>

        <div className="relative z-10 flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <Link to="/blog" className="transition hover:text-white">
            Blog
          </Link>
          <Link to="/authors" className="transition hover:text-white">
            Authors
          </Link>
          <Link to="/summariser" className="transition hover:text-white">
            Summariser
          </Link>
          {currentUser && (
            <>
              <Link to="/create-blog" className="transition hover:text-white">
                Create Blog
              </Link>
              <Link to="/profile" className="transition hover:text-white">
                Profile
              </Link>
            </>
          )}
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 text-sm">
          {currentUser ? (
            <>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-200">
                {currentUser.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-cyan-200 transition hover:bg-cyan-500/20"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-slate-200 transition hover:bg-white/10">
                Login
              </Link>
              <Link to="/signup" className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-cyan-200 transition hover:bg-cyan-500/20">
                Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
