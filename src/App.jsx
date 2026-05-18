import { useState, useRef, useCallback } from 'react'
import { Search, RefreshCw, AlertCircle } from 'lucide-react'

const MOODS = ['calm', 'loud', 'warm', 'lonely', 'bright']
const IMAGE_COUNT = 5

function SkeletonCard() {
  return (
    <div className="aspect-[3/4] rounded-xl bg-white/[0.04] ring-1 ring-white/[0.06] overflow-hidden relative">
      <div className="absolute inset-0 shimmer" />
    </div>
  )
}

function App() {
  const [mood, setMood] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [images, setImages] = useState([])
  const fetching = useRef(false)

  const fetchImages = useCallback(async (selectedMood) => {
    if (fetching.current) return
    fetching.current = true
    setLoading(true)
    setError(null)
    setMood(selectedMood)
    setImages([])

    try {
      const page = Math.floor(Math.random() * 100) + 1
      const res = await fetch(
        `https://picsum.photos/v2/list?page=${page}&limit=${IMAGE_COUNT}`
      )
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      const data = await res.json()
      setImages(data.map((item) => `https://picsum.photos/id/${item.id}/400/300`))
    } catch (err) {
      setError(err.message || 'Failed to load images')
    } finally {
      setLoading(false)
      fetching.current = false
    }
  }, [])

  const handleMoodClick = (selectedMood) => {
    if (selectedMood === mood && !error) return
    fetchImages(selectedMood)
  }

  const handleRetry = () => {
    if (mood) fetchImages(mood)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex flex-col items-center px-4 py-16">
      <header className="text-center mb-14">
        <h1 className="text-5xl font-bold text-white mb-2 tracking-tight">
          The Vibe Atlas
        </h1>
        <p className="text-gray-500 text-sm">Select a mood to discover images</p>
      </header>

      <div className="flex flex-wrap gap-3 justify-center mb-14">
        {MOODS.map((m) => (
          <button
            key={m}
            onClick={() => handleMoodClick(m)}
            disabled={loading}
            className={`px-7 py-2.5 rounded-full font-medium capitalize transition-all duration-200 text-sm tracking-wide ${
              mood === m && !error
                ? 'bg-white text-gray-900 shadow-lg shadow-white/10 scale-105'
                : 'bg-white/[0.06] text-gray-400 hover:bg-white/[0.12] hover:text-white border border-white/[0.08]'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="w-full max-w-6xl">
        {!mood && !loading && (
          <div className="flex flex-col items-center justify-center py-24 text-gray-600">
            <Search className="w-14 h-14 mb-4 opacity-20" strokeWidth={1.5} />
            <p className="text-sm">Pick a mood above to get started</p>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {Array.from({ length: IMAGE_COUNT }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-24">
            <AlertCircle className="w-12 h-12 mb-4 text-red-400/70" strokeWidth={1.5} />
            <p className="text-red-300/80 text-sm mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white/90 rounded-full transition-colors text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
          </div>
        )}

        {!loading && !error && images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {images.map((url, i) => (
              <div
                key={i}
                className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-white/[0.04] shadow-lg ring-1 ring-white/[0.06]"
              >
                <img
                  src={url}
                  alt={`${mood} ${i + 1}`}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 group-hover:brightness-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
