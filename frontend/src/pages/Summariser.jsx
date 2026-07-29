import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../components/useAuth"
import { summarizeText, summarizeYouTubeVideo } from "../services/gemini"

function isYouTubeUrl(value) {
  try {
    const url = new URL(value)
    const hostname = url.hostname.replace(/^www\./, "")

    return (
      hostname === "youtu.be" ||
      hostname === "youtube.com" ||
      hostname.endsWith(".youtube.com")
    )
  } catch {
    return false
  }
}

function Summariser() {
  const { currentUser } = useAuth()
  const [blogText, setBlogText] = useState("")
  const [summary, setSummary] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [youtubeSummary, setYoutubeSummary] = useState("")
  const [youtubeLoading, setYoutubeLoading] = useState(false)
  const [youtubeError, setYoutubeError] = useState("")

  const handleSummarize = async (event) => {
    event.preventDefault()
    setError("")
    setSummary("")

    if (!blogText.trim()) {
      setError("Please enter a text to summarize.")
      return
    }

    if (!currentUser) {
      setError("You must be logged in to use the summarizer.")
      return
    }

    setLoading(true)
    try {
      const result = await summarizeText(blogText)
      setSummary(result || "No summary was returned. Please try again.")
    } catch (err) {
      console.error("Summarization error:", err)
      setError(
        err.message || "Unable to summarize the text. Check your Gemini API key and network settings."
      )
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setBlogText("")
    setSummary("")
    setError("")
  }

  const handleYouTubeSummarize = async (event) => {
    event.preventDefault()
    setYoutubeError("")
    setYoutubeSummary("")

    if (!youtubeUrl.trim()) {
      setYoutubeError("Please paste a YouTube video URL.")
      return
    }

    if (!isYouTubeUrl(youtubeUrl.trim())) {
      setYoutubeError("Please enter a valid YouTube URL.")
      return
    }

    if (!currentUser) {
      setYoutubeError("You must be logged in to use the summarizer.")
      return
    }

    setYoutubeLoading(true)
    try {
      const result = await summarizeYouTubeVideo(youtubeUrl.trim())
      setYoutubeSummary(result || "No summary was returned. Please try again.")
    } catch (err) {
      console.error("YouTube summarization error:", err)
      setYoutubeError(
        err.message || "Unable to summarize this video. Check the URL and try again."
      )
    } finally {
      setYoutubeLoading(false)
    }
  }

  const handleYouTubeClear = () => {
    setYoutubeUrl("")
    setYoutubeSummary("")
    setYoutubeError("")
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl">
        <div className="hero-glow" />
        <div className="relative z-10 space-y-4">
          <p className="inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-200">
            Gemini AI summariser
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            Create polished, concise summaries in seconds.
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-slate-300">
            Paste your text, click summarize, and let the AI turn long articles into short, readable highlights.
          </p>
        </div>
      </section>

      {!currentUser && (
        <section className="glass-card rounded-[28px] border border-white/10 p-8">
          <h2 className="text-2xl font-semibold text-white mb-3">Unlock the summariser</h2>
          <p className="text-slate-300 mb-6">
            Login or sign up to use Gemini and generate summaries directly from your dashboard.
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

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="glass-card rounded-[32px] border border-white/10 p-8 shadow-xl">
          <form onSubmit={handleSummarize} className="space-y-6">
            <div>
              <label htmlFor="text" className="block text-sm font-semibold text-slate-200 mb-3">
                Text to Summarize
              </label>
              <textarea
                id="text"
                value={blogText}
                onChange={(event) => setBlogText(event.target.value)}
                placeholder="Paste a blog post, article, or any text here..."
                rows={12}
                className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                disabled={!currentUser}
              />
            </div>

            {error && <p className="text-sm text-rose-400">{error}</p>}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={!currentUser || loading}
                className="btn-primary flex-1 disabled:pointer-events-none disabled:opacity-60"
              >
                {loading ? "Summarising..." : "Summarise with Gemini"}
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={loading}
                className="btn-secondary flex-1 disabled:pointer-events-none disabled:opacity-60"
              >
                Clear
              </button>
            </div>
          </form>

          {summary && (
            <div className="rounded-[28px] border border-white/10 bg-slate-950/90 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-white mb-3">Summary</h3>
              <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">{summary}</p>
            </div>
          )}
        </div>

        <aside className="glass-card rounded-[32px] border border-white/10 p-8 shadow-xl">
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">How it works</h2>
            <ul className="space-y-3 text-slate-300 text-sm">
              <li>1. Paste your long text</li>
              <li>2. Click the summarise button</li>
              <li>3. Review the AI-generated bullet summary</li>
            </ul>
          </div>

          <div className="mt-8 rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-5 text-sm text-cyan-100">
            <p className="font-semibold mb-2">Note</p>
            <p>Login is required to access the summariser, ensuring your session stays secure.</p>
          </div>
        </aside>
      </div>

      <section className="relative overflow-hidden rounded-[32px] border border-red-400/15 bg-slate-900/90 p-8 shadow-2xl shadow-red-500/5">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-red-500/10 blur-3xl" />
        <div className="relative">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-4 py-1 text-sm font-semibold text-red-200">
                <span aria-hidden="true">▶</span>
                YouTube summariser
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Summarise a YouTube video
              </h2>
              <p className="mt-2 max-w-2xl text-slate-300">
                Paste a public YouTube link to get a quick overview, key points, and the main takeaway.
              </p>
            </div>
          </div>

          <form onSubmit={handleYouTubeSummarize} className="space-y-5">
            <div>
              <label htmlFor="youtube-url" className="mb-3 block text-sm font-semibold text-slate-200">
                YouTube video URL
              </label>
              <input
                id="youtube-url"
                type="url"
                value={youtubeUrl}
                onChange={(event) => setYoutubeUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20"
                disabled={!currentUser}
              />
            </div>

            {youtubeError && <p className="text-sm text-rose-400">{youtubeError}</p>}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={!currentUser || youtubeLoading}
                className="inline-flex flex-1 items-center justify-center rounded-full bg-red-500 px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-red-400 disabled:pointer-events-none disabled:opacity-60"
              >
                {youtubeLoading ? "Analysing video..." : "Summarise YouTube video"}
              </button>
              <button
                type="button"
                onClick={handleYouTubeClear}
                disabled={youtubeLoading}
                className="btn-secondary flex-1 disabled:pointer-events-none disabled:opacity-60"
              >
                Clear
              </button>
            </div>
          </form>

          {youtubeSummary && (
            <div className="mt-8 rounded-[28px] border border-red-400/15 bg-slate-950/90 p-6 shadow-lg">
              <h3 className="mb-3 text-lg font-semibold text-white">Video summary</h3>
              <p className="whitespace-pre-wrap leading-relaxed text-slate-200">{youtubeSummary}</p>
            </div>
          )}

          <p className="mt-5 text-xs leading-5 text-slate-500">
            The video must be public and available to Gemini. Private, age-restricted, or region-restricted videos may not work.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Summariser
