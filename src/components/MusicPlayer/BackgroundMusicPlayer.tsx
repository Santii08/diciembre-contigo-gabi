import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface BackgroundMusicPlayerProps {
  autoStartSignal: number
  muted: boolean
}

const YOUTUBE_VIDEO_ID = '-aQw3DoGuqs' // Frank Sinatra - Jingle Bells (Official Topic)
const LOCAL_AUDIO_URL = `${import.meta.env.BASE_URL}music/frank-sinatra-jingle-bells.mp3`

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  mute: () => void
  unMute: () => void
  setVolume: (vol: number) => void
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          videoId: string
          playerVars?: Record<string, string | number>
          events?: {
            onReady?: (e: { target: YTPlayer }) => void
            onStateChange?: (e: { data: number }) => void
          }
        },
      ) => YTPlayer
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

export function BackgroundMusicPlayer({ autoStartSignal, muted }: BackgroundMusicPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [useLocalMp3, setUseLocalMp3] = useState<boolean | null>(null)
  const [ytReady, setYtReady] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)
  const ytContainerRef = useRef<HTMLDivElement>(null)
  const ytPlayerRef = useRef<YTPlayer | null>(null)
  const pendingPlayRef = useRef(false)

  // Detect optional local MP3 in /public/music/frank-sinatra-jingle-bells.mp3
  useEffect(() => {
    let active = true
    fetch(LOCAL_AUDIO_URL, { method: 'HEAD' })
      .then((res) => {
        if (!active) return
        const ct = res.headers.get('content-type') ?? ''
        setUseLocalMp3(res.ok && !ct.includes('text/html'))
      })
      .catch(() => {
        if (active) setUseLocalMp3(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Load YouTube IFrame API when using YouTube stream
  useEffect(() => {
    if (useLocalMp3 !== false) return

    const initPlayer = () => {
      if (!ytContainerRef.current || ytPlayerRef.current || !window.YT?.Player) return
      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(38)
            if (muted) event.target.mute()
            setYtReady(true)
            if (pendingPlayRef.current) {
              pendingPlayRef.current = false
              event.target.playVideo()
              setPlaying(true)
            }
          },
          onStateChange: (event) => {
            // 1 = playing, 2 = paused, 0 = ended
            if (event.data === 1) setPlaying(true)
            else if (event.data === 2) setPlaying(false)
            else if (event.data === 0) {
              ytPlayerRef.current?.playVideo()
            }
          },
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
      return
    }

    const existingScript = document.querySelector('script[src="https://www.youtube.com/iframe_api"]')
    if (!existingScript) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      tag.async = true
      document.head.appendChild(tag)
    }

    const prevReady = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.()
      initPlayer()
    }
  }, [useLocalMp3, muted])

  // Sync mute state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted
    }
    if (ytPlayerRef.current && ytReady) {
      if (muted) ytPlayerRef.current.mute()
      else ytPlayerRef.current.unMute()
    }
  }, [muted, ytReady])

  // Auto-start cleanly on first explicit user gesture ("Descubrir mi calendario")
  useEffect(() => {
    if (autoStartSignal === 0 || userPaused || muted) return

    if (useLocalMp3 && audioRef.current) {
      audioRef.current.volume = 0.35
      void audioRef.current.play().then(() => setPlaying(true)).catch(() => {})
      return
    }

    if (ytPlayerRef.current && ytReady) {
      ytPlayerRef.current.playVideo()
      setPlaying(true)
    } else {
      pendingPlayRef.current = true
    }
  }, [autoStartSignal, useLocalMp3, ytReady, userPaused, muted])

  const handleToggle = () => {
    if (useLocalMp3 && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
        setUserPaused(true)
      } else {
        audioRef.current.volume = 0.35
        void audioRef.current.play().then(() => {
          setPlaying(true)
          setUserPaused(false)
        })
      }
      return
    }

    if (ytPlayerRef.current && ytReady) {
      if (playing) {
        ytPlayerRef.current.pauseVideo()
        setPlaying(false)
        setUserPaused(true)
      } else {
        ytPlayerRef.current.unMute()
        ytPlayerRef.current.setVolume(38)
        ytPlayerRef.current.playVideo()
        setPlaying(true)
        setUserPaused(false)
      }
    } else {
      pendingPlayRef.current = !pendingPlayRef.current
      setUserPaused(false)
    }
  }

  return (
    <>
      {useLocalMp3 && <audio ref={audioRef} src={LOCAL_AUDIO_URL} loop preload="none" />}

      {/* Off-screen tiny YouTube player container (1x1 keeps audio active cleanly without visual clutter) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 overflow-hidden opacity-0"
      >
        <div ref={ytContainerRef} />
      </div>

      {/* Tactile Editorial Music Medallion in Bottom-Left */}
      <div className="fixed right-3 bottom-3 z-30 sm:right-5 sm:bottom-5">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={
            playing
              ? 'Pausar música de fondo: Frank Sinatra - Jingle Bells'
              : 'Reproducir música de fondo: Frank Sinatra - Jingle Bells'
          }
          className="paper-artisan group inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-full border border-dorado/70 px-3.5 py-1.5 text-left shadow-[0_10px_24px_-10px_rgba(121,45,71,0.38)] transition-all hover:-translate-y-0.5 hover:border-vino/60"
        >
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dorado/60 transition-colors ${
              playing ? 'bg-vino text-dorado-light' : 'bg-rosa-suave text-vino'
            }`}
          >
            {playing ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>

          <div className="hidden pr-1 sm:block">
            <p className="flex items-center gap-1 text-[10px] font-semibold tracking-wider text-vino uppercase">
              <Music className="h-2.5 w-2.5 text-dorado-dark" aria-hidden="true" />
              <span>{playing ? 'Sonando ahora' : 'Música navideña'}</span>
            </p>
            <p className="font-letter text-xs leading-tight font-semibold text-tinta italic">
              Frank Sinatra · Jingle Bells
            </p>
          </div>

          <span className="text-[11px] font-medium text-vino sm:hidden">
            {playing ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </>
  )
}
