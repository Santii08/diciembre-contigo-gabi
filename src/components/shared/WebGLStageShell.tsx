import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export interface ThreeSceneSetupContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  track: <T extends { dispose: () => void }>(item: T) => T
  isPortrait: () => boolean
}

export type ThreeFrameCallback = (dt: number, elapsed: number) => void
export type ThreeCleanupCallback = () => void

/**
 * Generates a warm studio/salon reflection environment texture so glass, mirror,
 * brass, crystal, and marble surfaces have realistic specular highlights instead
 * of looking flat or plastic.
 */
export function createWarmSalonEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#fff4df')
  grad.addColorStop(0.38, '#f0d4ca')
  grad.addColorStop(0.62, '#a7767f')
  grad.addColorStop(1, '#3b242a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 256)

  // Warm soft lamp & window reflection patches
  for (const [x, y, r, col] of [
    [110, 82, 58, 'rgba(255,244,210,0.88)'],
    [280, 96, 48, 'rgba(255,228,176,0.75)'],
    [410, 74, 65, 'rgba(232,240,255,0.65)'],
    [195, 160, 42, 'rgba(255,212,182,0.45)'],
  ] as Array<[number, number, number, string]>) {
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r)
    rg.addColorStop(0, col)
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = rg
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const equirect = new THREE.CanvasTexture(c)
  equirect.mapping = THREE.EquirectangularReflectionMapping
  equirect.colorSpace = THREE.SRGBColorSpace
  const rt = pmrem.fromEquirectangular(equirect)
  equirect.dispose()
  pmrem.dispose()
  return rt.texture
}

export function createRadialGlowTexture(
  innerColor = 'rgba(255, 246, 218, 1)',
  midColor = 'rgba(242, 198, 130, 0.45)',
): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, innerColor)
  g.addColorStop(0.38, midColor)
  g.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createWoodGrainTexture(baseHex = '#6c4434', grainHex = '#4f2f22'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = grainHex
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.14 + (i % 4) * 0.05
    ctx.lineWidth = 1.2 + (i % 3) * 0.9
    const y = (i * 5.6) % 256
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(85, y + (i % 2 === 0 ? 4 : -4), 170, y - (i % 3) * 2.5, 256, y)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createMarbleTexture(baseHex = '#fbf5ee', veinHex = '#d5c1b8'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = veinHex
  for (let i = 0; i < 16; i++) {
    ctx.globalAlpha = 0.16 + (i % 3) * 0.09
    ctx.lineWidth = 0.9 + (i % 3) * 0.8
    ctx.beginPath()
    const sy = (i * 19) % 256
    ctx.moveTo(0, sy)
    ctx.bezierCurveTo(75, sy + 28, 165, sy - 24, 256, (sy + 40) % 256)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createVelvetTexture(baseHex = '#7c2f48'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 192
  c.height = 192
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 192, 192)
  g.addColorStop(0, baseHex)
  g.addColorStop(0.5, baseHex)
  g.addColorStop(1, '#581e31')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 192, 192)
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(25,8,14,0.06)'
    ctx.fillRect((i * 47) % 192, (i * 71) % 192, 2, 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createStarShape(outerR = 0.14, innerR = 0.06, points = 5): THREE.Shape {
  const s = new THREE.Shape()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const x = Math.cos(a) * r
    const y = Math.sin(a) * r
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  return s
}

export function createHeartShape2D(scale = 0.45): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(0, -0.58 * scale)
  s.bezierCurveTo(-0.55 * scale, -0.18 * scale, -0.78 * scale, 0.26 * scale, -0.36 * scale, 0.52 * scale)
  s.bezierCurveTo(-0.14 * scale, 0.65 * scale, 0, 0.45 * scale, 0, 0.34 * scale)
  s.bezierCurveTo(0, 0.45 * scale, 0.14 * scale, 0.65 * scale, 0.36 * scale, 0.52 * scale)
  s.bezierCurveTo(0.78 * scale, 0.26 * scale, 0.55 * scale, -0.18 * scale, 0, -0.58 * scale)
  return s
}

/**
 * Builds a realistic multi-petal flower (cupped petals + sculpted leaves + curved stem)
 * without geometric cone placeholders.
 */
export function buildBotanicalFlower(
  kind: 'tulipan' | 'dalia' | 'lavanda' | 'girasol' | 'rosa' | 'lirio',
  petalHex: string,
  secondaryHex: string,
  track: <T extends { dispose: () => void }>(d: T) => T,
): THREE.Group {
  const g = new THREE.Group()
  const petalMat = track(
    new THREE.MeshStandardMaterial({
      color: petalHex,
      roughness: 0.42,
      side: THREE.DoubleSide,
    }),
  )
  const secMat = track(
    new THREE.MeshStandardMaterial({
      color: secondaryHex,
      roughness: 0.48,
      side: THREE.DoubleSide,
    }),
  )

  const petalShape = new THREE.Shape()
  petalShape.moveTo(0, 0)
  petalShape.bezierCurveTo(-0.055, 0.04, -0.065, 0.12, 0, 0.16)
  petalShape.bezierCurveTo(0.065, 0.12, 0.055, 0.04, 0, 0)
  const petalGeo = track(
    new THREE.ExtrudeGeometry(petalShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 2,
    }),
  )

  if (kind === 'tulipan') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2
      const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? petalMat : secMat)
      p.position.set(Math.cos(a) * 0.032, 0.0, Math.sin(a) * 0.032)
      p.rotation.y = -a + Math.PI / 2
      p.rotation.x = 0.24
      g.add(p)
    }
  } else if (kind === 'girasol') {
    const disc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.065, 0.028, 18)), secMat)
    disc.rotation.x = 0.55
    disc.position.y = 0.03
    g.add(disc)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      const p = new THREE.Mesh(petalGeo, petalMat)
      p.scale.set(0.62, 0.72, 1)
      p.position.set(Math.cos(a) * 0.05, 0.03, Math.sin(a) * 0.05)
      p.rotation.y = -a + Math.PI / 2
      p.rotation.x = 1.18
      g.add(p)
    }
  } else if (kind === 'lavanda') {
    for (let i = 0; i < 12; i++) {
      const a = i * 1.1
      const bud = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 8, 8)), i % 2 === 0 ? petalMat : secMat)
      bud.scale.set(0.85, 1.35, 0.85)
      bud.position.set(Math.cos(a) * 0.024, -0.06 + i * 0.022, Math.sin(a) * 0.024)
      g.add(bud)
    }
  } else {
    const layers = kind === 'dalia' ? [10, 7] : [7, 5]
    layers.forEach((count, lIdx) => {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + lIdx * 0.35
        const p = new THREE.Mesh(petalGeo, lIdx === 0 ? petalMat : secMat)
        p.scale.set(0.9 - lIdx * 0.22, 0.9 - lIdx * 0.22, 1)
        p.position.set(Math.cos(a) * (0.038 - lIdx * 0.015), lIdx * 0.015, Math.sin(a) * (0.038 - lIdx * 0.015))
        p.rotation.y = -a + Math.PI / 2
        p.rotation.x = 0.85 - lIdx * 0.38
        g.add(p)
      }
    })
  }
  return g
}

interface WebGLStageShellProps {
  ariaLabel: string
  fallbackTitle: string
  fallbackBody: string
  bgClass?: string
  setupScene: (ctx: ThreeSceneSetupContext) => {
    onFrame: ThreeFrameCallback
    onCleanup?: ThreeCleanupCallback
  }
}

export function WebGLStageShell({
  ariaLabel,
  fallbackTitle,
  fallbackBody,
  bgClass = 'bg-[#2a1a24]',
  setupScene,
}: WebGLStageShellProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const setupRef = useRef(setupScene)
  setupRef.current = setupScene

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 720, container.clientHeight || 400)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.04
    } catch {
      setWebglFailed(true)
      return
    }

    container.innerHTML = ''
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const envMap = track(createWarmSalonEnvMap(renderer))
    scene.environment = envMap

    const w0 = container.clientWidth || 720
    const h0 = container.clientHeight || 400
    const camera = new THREE.PerspectiveCamera(w0 < h0 ? 58 : 45, w0 / h0, 0.1, 90)

    const hooks = setupRef.current({
      scene,
      camera,
      renderer,
      track,
      isPortrait: () => camera.aspect < 1,
    })

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 720
      const h = container.clientHeight || 400
      camera.aspect = w / h
      camera.fov = w < h ? 58 : 45
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    onResize()
    const resizeObs = new ResizeObserver(onResize)
    resizeObs.observe(container)

    const clock = new THREE.Clock()
    let animId = 0
    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      hooks.onFrame(dt, clock.elapsedTime)
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      resizeObs.disconnect()
      hooks.onCleanup?.()
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className={`flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 p-6 text-center sm:h-[420px] ${bgClass}`}>
        <div className="max-w-md space-y-2 rounded-2xl bg-blanco/90 p-5 shadow-xs">
          <p className="font-display text-xl font-semibold text-vino">{fallbackTitle}</p>
          <p className="text-sm text-tinta-suave">{fallbackBody}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative h-[320px] w-full overflow-hidden rounded-2xl border border-dorado/60 shadow-inner sm:h-[420px] ${bgClass}`}>
      <div ref={containerRef} className="h-full w-full" aria-label={ariaLabel} />
    </div>
  )
}
