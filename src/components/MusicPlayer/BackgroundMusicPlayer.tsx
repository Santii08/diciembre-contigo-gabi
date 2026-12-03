import { Music, Pause, Play } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PERSONAL_CONFIG } from '../../data/config'

interface BackgroundMusicPlayerProps {
  playTriggerSignal: number
  muted: boolean
}

interface YTPlayer {
  playVideo: () => void
  pauseVideo: () => void
  mute: () => void
  unMute: () => void
  setVolume: (vol: number) => void
  getPlayerState?: () => number
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          width?: number | string
          height?: number | string
          videoId: string
          playerVars?: Record<string, string | number>
          events?: {
            onReady?: (e: { target: YTPlayer }) => void
            onStateChange?: (e: { data: number }) => void
            onError?: () => void
          }
        },
      ) => YTPlayer
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

export function BackgroundMusicPlayer({
  playTriggerSignal,
  muted,
}: BackgroundMusicPlayerProps) {
  const { youtubeVideoId, useLocalMp3, localMp3Path, title, artist } =
    PERSONAL_CONFIG.backgroundMusic

  const [playing, setPlaying] = useState(false)
  const [ytReady, setYtReady] = useState(false)
  const [ytBlocked, setYtBlocked] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)
  const ytContainerRef = useRef<HTMLDivElement>(null)
  const ytPlayerRef = useRef<YTPlayer | null>(null)
  const userPausedRef = useRef(false)
  const wantsPlayRef = useRef(true)

  const startPlayback = useCallback(() => {
    if (userPausedRef.current || muted) return
    wantsPlayRef.current = true

    if (useLocalMp3 && audioRef.current) {
      audioRef.current.volume = 0.36
      void audioRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {})
      return
    }

    if (ytPlayerRef.current && ytReady) {
      try {
        ytPlayerRef.current.unMute()
        ytPlayerRef.current.setVolume(40)
        ytPlayerRef.current.playVideo()
      } catch {
        // Browser may require a direct user interaction
      }
    }
  }, [useLocalMp3, ytReady, muted])

  // Attempt immediate playback for local MP3 on mount
  useEffect(() => {
    if (!useLocalMp3 || muted) return
    startPlayback()
  }, [useLocalMp3, muted, startPlayback])

  // Load YouTube IFrame API immediately on mount and autoplay from the beginning
  useEffect(() => {
    if (useLocalMp3) return

    const initPlayer = () => {
      if (!ytContainerRef.current || ytPlayerRef.current || !window.YT?.Player) return
      ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
        width: 200,
        height: 200,
        videoId: youtubeVideoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: youtubeVideoId,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            event.target.setVolume(40)
            if (muted) {
              event.target.mute()
              setYtReady(true)
              return
            }
            setYtReady(true)
            if (wantsPlayRef.current && !userPausedRef.current) {
              event.target.unMute()
              event.target.playVideo()
            }
          },
          onStateChange: (event) => {
            // 1 = playing, 2 = paused, 0 = ended
            if (event.data === 1) {
              setPlaying(true)
            } else if (event.data === 2) {
              setPlaying(false)
            } else if (event.data === 0) {
              ytPlayerRef.current?.playVideo()
            }
          },
          onError: () => {
            setYtBlocked(true)
            setPlaying(false)
          },
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
      return
    }

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    )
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
  }, [useLocalMp3, youtubeVideoId, muted])

  // Sync mute state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted
    }
    if (ytPlayerRef.current && ytReady) {
      if (muted) {
        ytPlayerRef.current.mute()
        setPlaying(false)
      } else {
        ytPlayerRef.current.unMute()
      }
    }
  }, [muted, ytReady])

  // Auto-start on first user interaction anywhere if browser blocked unmuted autoplay on load
  useEffect(() => {
    const handleFirstGesture = (e: Event) => {
      const target = e.target as HTMLElement | null
      if (target?.closest?.('[data-music-toggle="true"]')) return
      if (!userPausedRef.current && !playing && !muted) {
        startPlayback()
      }
    }
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, capture: true })
    window.addEventListener('touchstart', handleFirstGesture, { passive: true, capture: true })
    window.addEventListener('click', handleFirstGesture, { passive: true, capture: true })
    window.addEventListener('keydown', handleFirstGesture, { passive: true, capture: true })
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true })
      window.removeEventListener('touchstart', handleFirstGesture, { capture: true })
      window.removeEventListener('click', handleFirstGesture, { capture: true })
      window.removeEventListener('keydown', handleFirstGesture, { capture: true })
    }
  }, [startPlayback, playing, muted])

  // Explicit signal from synchronous cover CTA click
  useEffect(() => {
    if (playTriggerSignal > 0) {
      userPausedRef.current = false
      startPlayback()
    }
  }, [playTriggerSignal, startPlayback])

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (ytBlocked && !useLocalMp3) {
      window.open(`https://www.youtube.com/watch?v=${youtubeVideoId}`, '_blank', 'noopener,noreferrer')
      return
    }

    if (useLocalMp3 && audioRef.current) {
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
        userPausedRef.current = true
        wantsPlayRef.current = false
      } else {
        userPausedRef.current = false
        wantsPlayRef.current = true
        audioRef.current.volume = 0.36
        void audioRef.current.play().then(() => setPlaying(true))
      }
      return
    }

    if (ytPlayerRef.current && ytReady) {
      if (playing) {
        ytPlayerRef.current.pauseVideo()
        setPlaying(false)
        userPausedRef.current = true
        wantsPlayRef.current = false
      } else {
        userPausedRef.current = false
        wantsPlayRef.current = true
        ytPlayerRef.current.unMute()
        ytPlayerRef.current.setVolume(40)
        ytPlayerRef.current.playVideo()
      }
    } else {
      userPausedRef.current = false
      wantsPlayRef.current = true
    }
  }

  return (
    <>
      {useLocalMp3 && <audio ref={audioRef} src={localMp3Path} loop preload="auto" />}

      {/* 200x200 in-viewport practically-invisible player so YouTube permits playback cleanly */}
      {!useLocalMp3 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed right-0 bottom-0 z-0 h-[200px] w-[200px] overflow-hidden opacity-[0.001]"
        >
          <div ref={ytContainerRef} />
        </div>
      )}

      {/* Editorial Music Medallion */}
      <div className="fixed right-3 bottom-3 z-30 sm:right-5 sm:bottom-5">
        <button
          type="button"
          data-music-toggle="true"
          onClick={handleToggle}
          aria-label={
            playing
              ? `Pausar música de fondo: ${artist} - ${title}`
              : `Escuchar música de fondo: ${artist} - ${title}`
          }
          className="paper-artisan group inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-full border border-dorado/75 px-3.5 py-1.5 text-left shadow-[0_10px_24px_-10px_rgba(121,45,71,0.38)] transition-all hover:-translate-y-0.5 hover:border-vino/60"
        >
          <span
            className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dorado/60 transition-colors ${
              playing ? 'bg-vino text-dorado-light' : 'bg-rosa-suave text-vino'
            }`}
          >
            {!playing && !ytBlocked && (
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-full bg-dorado/40"
              />
            )}
            {playing ? (
              <Pause className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="relative z-10 ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>

          <div className="pr-1">
            <p className="flex items-center gap-1 text-[9.5px] font-semibold tracking-wider text-vino uppercase sm:text-[10px]">
              <Music className="h-2.5 w-2.5 text-dorado-dark" aria-hidden="true" />
              <span>
                {ytBlocked
                  ? 'Abrir canción'
                  : playing
                    ? 'Sonando ahora'
                    : 'Toca para escuchar'}
              </span>
            </p>
            <p className="font-letter text-xs leading-tight font-semibold text-tinta italic">
              {artist} · {title}
            </p>
          </div>
        </button>
      </div>
    </>
  )
}
