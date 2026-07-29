import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../components/useAuth"
import { createBlog } from "../services/blogs"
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

function CreateBlog() {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  // Summariser state
  const [summarisingText, setSummarisingText] = useState("")
  const [generatedSummary, setGeneratedSummary] = useState("")
  const [generatedSummarySource, setGeneratedSummarySource] = useState("")
  const [summarisingLoading, setSummarisingLoading] = useState(false)
  const [summarisingError, setSummarisingError] = useState("")
  const [youtubeUrl, setYoutubeUrl] = useState("")
  const [youtubeLoading, setYoutubeLoading] = useState(false)
  const [youtubeError, setYoutubeError] = useState("")
  const titleLength = formData.title.trim().length
  const summaryWordCount = formData.summary.trim()
    ? formData.summary.trim().split(/\s+/).length
    : 0
  const sourceWordCount = summarisingText.trim()
    ? summarisingText.trim().split(/\s+/).length
    : 0

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")

    if (!formData.title.trim() || !formData.summary.trim()) {
      setError("Please fill in all fields.")
      return
    }

    if (!currentUser) {
      setError("You must be logged in to create a blog.")
      return
    }

    setLoading(true)

    try {
      const newBlog = {
        title: formData.title,
        summary: formData.summary,
        authorId: currentUser.id,
        authorEmail: currentUser.email,
        author: currentUser.name,
      }

      await createBlog(newBlog)
      setSuccess("Blog created successfully!")
      setFormData({ title: "", summary: "" })

      setTimeout(() => {
        navigate("/")
      }, 1500)
    } catch (err) {
      console.error("Error creating blog:", err)
      setError("Failed to create blog. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleSummarize = async (event) => {
    event.preventDefault()
    setSummarisingError("")
    setGeneratedSummary("")

    if (!summarisingText.trim()) {
      setSummarisingError("Please enter a text to summarize.")
      return
    }

    setSummarisingLoading(true)
    try {
      const result = await summarizeText(summarisingText)
      setGeneratedSummary(result || "No summary was returned. Please try again.")
      setGeneratedSummarySource("text")
    } catch (err) {
      console.error("Summarization error:", err)
      setSummarisingError(
        err.message || "Unable to summarize the text. Check your Gemini API key and network settings."
      )
    } finally {
      setSummarisingLoading(false)
    }
  }

  const handleYouTubeSummarize = async (event) => {
    event.preventDefault()
    setYoutubeError("")
    setGeneratedSummary("")
    setGeneratedSummarySource("")

    if (!youtubeUrl.trim()) {
      setYoutubeError("Please paste a YouTube video URL.")
      return
    }

    if (!isYouTubeUrl(youtubeUrl.trim())) {
      setYoutubeError("Please enter a valid YouTube URL.")
      return
    }

    setYoutubeLoading(true)
    try {
      const result = await summarizeYouTubeVideo(youtubeUrl.trim())
      setGeneratedSummary(result || "No summary was returned. Please try again.")
      setGeneratedSummarySource("youtube")
    } catch (err) {
      console.error("YouTube summarization error:", err)
      setYoutubeError(
        err.message || "Unable to summarize this video. Check the URL and try again."
      )
    } finally {
      setYoutubeLoading(false)
    }
  }

  const useSummaryInBlog = () => {
    if (generatedSummary) {
      setFormData((currentFormData) => {
        const currentSummary = currentFormData.summary.trim()
        const summaryToAdd = generatedSummary.trim()

        return {
          ...currentFormData,
          summary: currentSummary
            ? `${currentSummary}\n\n${summaryToAdd}`
            : summaryToAdd,
        }
      })
      setSummarisingText("")
      setYoutubeUrl("")
      setGeneratedSummary("")
      setGeneratedSummarySource("")
    }
  }

  if (!currentUser) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-4xl items-center justify-center px-4 py-10 text-slate-100">
        <div className="glass-card relative w-full overflow-hidden rounded-[32px] border border-white/10 p-8 shadow-2xl md:p-10">
          <div className="hero-glow" />
          <div className="relative z-10">
            <p className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-1 text-sm font-semibold text-cyan-200">
              Creator access required
            </p>
            <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-white">
              Start your next blog post.
            </h1>
            <p className="mb-7 max-w-2xl text-slate-300">
              Login to open the writing studio, generate AI summaries, and publish posts from your account.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/login")}
              className="btn-primary relative z-10"
            >
              Login
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="btn-secondary relative z-10"
            >
              Signup
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/90 p-8 shadow-2xl shadow-cyan-500/10 backdrop-blur-xl md:p-10">
        <div className="hero-glow" />
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-end">
          <div className="space-y-5">
            <p className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-1 text-sm font-semibold text-emerald-200">
              Blog creation studio
            </p>
            <div>
              <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white md:text-5xl">
                Shape an idea into a publish-ready blog.
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">
                Draft your title, compose the summary, or let Gemini compress source text into a clean post preview.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-[28px] border border-white/10 bg-slate-950/55 p-4">
            <div>
              <p className="text-2xl font-bold text-white">{titleLength}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Title chars</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{summaryWordCount}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Blog words</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{sourceWordCount}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">AI source</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl md:p-8">
          <div className="mb-7 flex flex-col gap-3 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-200">
                Editor
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">Blog Details</h2>
            </div>
            <span className="w-fit rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              Author: {currentUser.name}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <label htmlFor="title" className="block text-sm font-semibold text-slate-200">
                Blog Title
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Give your idea a sharp, memorable title..."
                className="w-full rounded-[24px] border border-white/10 bg-slate-950/80 px-5 py-4 text-base text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="summary" className="block text-sm font-semibold text-slate-200">
                  Blog Summary
                </label>
                <span className="text-xs text-slate-400">{summaryWordCount} words</span>
              </div>
              <textarea
                id="summary"
                name="summary"
                value={formData.summary}
                onChange={handleChange}
                placeholder="Write a crisp summary, key idea, or polished intro paragraph..."
                rows={12}
                className="w-full resize-y rounded-[28px] border border-white/10 bg-slate-950/80 px-5 py-4 text-sm leading-7 text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </div>

            {(error || success) && (
              <div
                className={`rounded-3xl border px-5 py-4 text-sm ${
                  error
                    ? "border-rose-400/20 bg-rose-500/10 text-rose-200"
                    : "border-emerald-400/20 bg-emerald-500/10 text-emerald-200"
                }`}
              >
                {error || success}
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 disabled:pointer-events-none disabled:opacity-60"
              >
                {loading ? "Creating..." : "Publish Blog"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/blog")}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>

        <aside className="space-y-6">
          <section className="glass-card rounded-[32px] border border-white/10 p-6 shadow-2xl md:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-200">
                Gemini assistant
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">AI Summariser</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Paste raw notes or an article, then move the generated summary straight into your blog draft.
              </p>
            </div>

            <form onSubmit={handleSummarize} className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="summarisingText" className="block text-sm font-semibold text-slate-200">
                    Source Text
                  </label>
                  <span className="text-xs text-slate-400">{sourceWordCount} words</span>
                </div>
                <textarea
                  id="summarisingText"
                  value={summarisingText}
                  onChange={(e) => setSummarisingText(e.target.value)}
                  placeholder="Paste long text here to generate a summary..."
                  rows={9}
                  className="w-full resize-y rounded-[28px] border border-white/10 bg-slate-950/80 px-5 py-4 text-sm leading-7 text-slate-100 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                />
              </div>

              {summarisingError && (
                <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
                  {summarisingError}
                </p>
              )}

              <button
                type="submit"
                disabled={summarisingLoading}
                className="inline-flex w-full items-center justify-center rounded-full bg-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:pointer-events-none disabled:opacity-60"
              >
                {summarisingLoading ? "Summarising..." : "Generate Summary"}
              </button>
            </form>
          </section>

          <section className="glass-card rounded-[32px] border border-red-400/15 p-6 shadow-2xl md:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-200">
                YouTube assistant
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white">Video Summariser</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Turn a public YouTube video into ready-to-use blog content.
              </p>
            </div>

            <form onSubmit={handleYouTubeSummarize} className="space-y-5">
              <div className="space-y-3">
                <label
                  htmlFor="create-blog-youtube-url"
                  className="block text-sm font-semibold text-slate-200"
                >
                  YouTube video URL
                </label>
                <input
                  id="create-blog-youtube-url"
                  type="url"
                  value={youtubeUrl}
                  onChange={(event) => setYoutubeUrl(event.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-[24px] border border-white/10 bg-slate-950/80 px-5 py-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20"
                />
              </div>

              {youtubeError && (
                <p className="rounded-3xl border border-rose-400/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
                  {youtubeError}
                </p>
              )}

              <button
                type="submit"
                disabled={youtubeLoading}
                className="inline-flex w-full items-center justify-center rounded-full bg-red-500 px-6 py-3.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-red-400 disabled:pointer-events-none disabled:opacity-60"
              >
                {youtubeLoading ? "Analysing video..." : "Summarise YouTube Video"}
              </button>
            </form>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              Private, age-restricted, or region-restricted videos may not be available to Gemini.
            </p>
          </section>

          {generatedSummary ? (
            <section className="rounded-[32px] border border-cyan-400/20 bg-cyan-500/10 p-6 shadow-xl shadow-cyan-500/10">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-200">
                {generatedSummarySource === "youtube" ? "YouTube Summary" : "Generated Summary"}
              </p>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-100">
                {generatedSummary}
              </p>
              <button
                type="button"
                onClick={useSummaryInBlog}
                className="mt-5 w-full rounded-full bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-200"
              >
                Add Summarised Content to Blog
              </button>
            </section>
          ) : (
            <section className="rounded-[32px] border border-white/10 bg-slate-950/55 p-6">
              <p className="text-sm font-semibold text-white">Writing flow</p>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  1. Draft a clear title.
                </p>
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  2. Generate or write the summary.
                </p>
                <p className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  3. Publish and review it on the blog page.
                </p>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}

export default CreateBlog
