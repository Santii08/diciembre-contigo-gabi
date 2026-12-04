export interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  stopVideo?: () => void
  loadVideoById?: (videoId: string) => void
  cueVideoById?: (videoId: string) => void
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void
  mute: () => void
  unMute: () => void
  isMuted?: () => boolean
  setVolume: (vol: number) => void
  getCurrentTime?: () => number
  getDuration?: () => number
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
            onReady?: (e: { target: YTPlayerInstance }) => void
            onStateChange?: (e: { data: number }) => void
            onError?: (e?: { data?: number }) => void
          }
        },
      ) => YTPlayerInstance
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

const readyCallbacks: Array<() => void> = []
let apiInitializedHooked = false

export function onYouTubeApiReady(callback: () => void) {
  if (typeof window === 'undefined') return
  if (window.YT?.Player) {
    callback()
    return
  }

  readyCallbacks.push(callback)

  if (!apiInitializedHooked) {
    apiInitializedHooked = true
    const existingPrev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      existingPrev?.()
      while (readyCallbacks.length > 0) {
        const fn = readyCallbacks.shift()
        fn?.()
      }
    }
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
}
