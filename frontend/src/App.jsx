import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AuthProvider } from "./components/AuthContext"
import Navbar from "./components/Navbar"
import BlogPage from "./pages/BlogPage"
import BlogDetails from "./pages/BlogDetails"
import CreateBlog from "./pages/CreateBlog"
import Home from "./pages/Home"
import ForgotPassword from "./pages/ForgotPassword"
import AuthorProfile from "./pages/AuthorProfile"
import Authors from "./pages/Authors"
import Login from "./pages/Login"
import Profile from "./pages/Profile"
import Signup from "./pages/Signup"
import Summariser from "./pages/Summariser"
import "./App.css"

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="page-shell min-h-screen text-slate-100">
          <Navbar />
          <main className="container mx-auto px-4 py-10">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:blogId" element={<BlogDetails />} />
              <Route path="/authors/:authorId" element={<AuthorProfile />} />
              <Route path="/authors/email/:authorEmail" element={<AuthorProfile />} />
              <Route path="/authors" element={<Authors />} />
              <Route path="/create-blog" element={<CreateBlog />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/summariser" element={<Summariser />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/signup" element={<Signup />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
