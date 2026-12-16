import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  DAY_15_LETTERS,
  type Day15IllustrationId,
  type Day15LetterItem,
} from '../../data/day15Letters'

export type LettersScenePhase =
  | 'INTRO'
  | 'HABITACION'
  | 'BUZON_ABIERTO'
  | 'OPENING_LETTER'
  | 'READING_LETTER'
  | 'SEIS_CARTAS_DESCUBIERTAS'

interface Letters3DSceneProps {
  phase: LettersScenePhase
  discoveredIds: number[]
  openingLetterId: number | null
  activeLetterId: number | null
  prefersReduced?: boolean
  onSelectLetter: (letterId: number) => void
  onOpenAnimationComplete: (letterId: number) => void
  onIntroSettled?: () => void
}

function createWoodTexture(baseHex = '#6c4534', stripeHex = '#523224'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = stripeHex
  for (let i = 0; i < 42; i++) {
    ctx.globalAlpha = 0.14 + (i % 4) * 0.05
    ctx.lineWidth = 1.5 + (i % 3)
    const y = (i * 6.3) % 256
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(85, y + ((i % 2 === 0 ? 1 : -1) * 4), 170, y - ((i % 3) * 2), 256, y)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createRugTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124)
  grad.addColorStop(0, '#f4e4dc')
  grad.addColorStop(0.55, '#e8c4ca')
  grad.addColorStop(0.85, '#d59ea8')
  grad.addColorStop(1, '#c89e72')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  ctx.strokeStyle = 'rgba(130, 58, 76, 0.22)'
  ctx.lineWidth = 3
  for (const r of [42, 74, 102, 118]) {
    ctx.beginPath()
    ctx.arc(128, 128, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createEnvelopeTexture(tint: string, accent: string, discovered: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 176
  const ctx = c.getContext('2d')!
  ctx.fillStyle = tint
  ctx.fillRect(0, 0, 256, 176)

  // Subtle cotton paper speckles
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(140,95,82,0.045)' : 'rgba(255,255,255,0.22)'
    ctx.fillRect((i * 53) % 256, (i * 37) % 176, 2, 2)
  }

  // Thin gold/rose frame
  ctx.strokeStyle = discovered ? '#c99b4b' : accent
  ctx.globalAlpha = discovered ? 0.85 : 0.45
  ctx.lineWidth = 3
  ctx.strokeRect(10, 10, 236, 156)
  ctx.globalAlpha = 1

  // Faint calligraphic address lines
  ctx.strokeStyle = 'rgba(92, 46, 62, 0.28)'
  ctx.lineWidth = 2
  for (const [x1, x2, y] of [
    [32, 110, 124],
    [32, 134, 136],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x1, y)
    ctx.lineTo(x2, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createLetterSheetTexture(letter: Day15LetterItem): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 320
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff9f0'
  ctx.fillRect(0, 0, 256, 320)
  ctx.strokeStyle = '#d9b578'
  ctx.lineWidth = 3
  ctx.strokeRect(12, 12, 232, 296)

  ctx.fillStyle = '#792d47'
  ctx.font = 'italic 600 18px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(`Carta ${letter.id}`, 128, 52)

  ctx.strokeStyle = 'rgba(121, 45, 71, 0.28)'
  ctx.lineWidth = 2
  for (let y = 84; y < 270; y += 22) {
    ctx.beginPath()
    ctx.moveTo(32, y)
    ctx.lineTo(y > 235 ? 160 : 224, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function drawIllustrationOnBadge(
  ctx: CanvasRenderingContext2D,
  kind: Day15IllustrationId,
  waxColor: string,
) {
  ctx.fillStyle = waxColor
  ctx.beginPath()
  ctx.arc(64, 64, 58, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#f2d699'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(64, 64, 49, 0, Math.PI * 2)
  ctx.stroke()

  ctx.save()
  ctx.translate(64, 64)
  ctx.strokeStyle = '#fff6e4'
  ctx.fillStyle = '#fff6e4'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  switch (kind) {
    case 'cloud-heart': {
      // Cloud + gentle drops + glowing heart
      ctx.beginPath()
      ctx.arc(-12, -8, 12, 0, Math.PI * 2)
      ctx.arc(2, -13, 14, 0, Math.PI * 2)
      ctx.arc(16, -7, 10, 0, Math.PI * 2)
      ctx.fillRect(-14, -6, 32, 11)
      ctx.fill()
      ctx.fillStyle = '#ffd1dc'
      ctx.beginPath()
      ctx.moveTo(0, 22)
      ctx.bezierCurveTo(-14, 12, -14, 1, -6, 1)
      ctx.bezierCurveTo(-2, 1, 0, 5, 0, 7)
      ctx.bezierCurveTo(0, 5, 2, 1, 6, 1)
      ctx.bezierCurveTo(14, 1, 14, 12, 0, 22)
      ctx.fill()
      break
    }
    case 'golden-sun': {
      ctx.fillStyle = '#ffe59c'
      ctx.beginPath()
      ctx.arc(0, 0, 16, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#ffe59c'
      ctx.lineWidth = 3.5
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(Math.cos(a) * 21, Math.sin(a) * 21)
        ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30)
        ctx.stroke()
      }
      break
    }
    case 'star-mirror': {
      ctx.strokeStyle = '#fbe8c4'
      ctx.lineWidth = 3.5
      ctx.beginPath()
      ctx.ellipse(0, -5, 16, 20, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, 15)
      ctx.lineTo(0, 31)
      ctx.stroke()
      ctx.fillStyle = '#fff5d6'
      for (const [sx, sy] of [
        [-22, -18],
        [23, -12],
        [18, 18],
      ]) {
        ctx.beginPath()
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'twin-stars': {
      ctx.strokeStyle = 'rgba(255, 240, 198, 0.85)'
      ctx.lineWidth = 2.5
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(-18, 10)
      ctx.lineTo(18, -10)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = '#fff4ce'
      for (const [sx, sy] of [
        [-18, 10],
        [18, -10],
      ]) {
        ctx.beginPath()
        ctx.arc(sx, sy, 7, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'crescent-moon': {
      ctx.fillStyle = '#fff1c9'
      ctx.beginPath()
      ctx.arc(-2, 0, 20, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = waxColor
      ctx.beginPath()
      ctx.arc(7, -4, 17, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff7e0'
      ctx.beginPath()
      ctx.arc(17, -14, 3, 0, Math.PI * 2)
      ctx.arc(20, 10, 2.4, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'golden-heart-bow': {
      ctx.fillStyle = '#ffd989'
      ctx.beginPath()
      ctx.moveTo(0, 18)
      ctx.bezierCurveTo(-24, 3, -24, -15, -10, -15)
      ctx.bezierCurveTo(-3, -15, 0, -9, 0, -6)
      ctx.bezierCurveTo(0, -9, 3, -15, 10, -15)
      ctx.bezierCurveTo(24, -15, 24, 3, 0, 18)
      ctx.fill()
      ctx.strokeStyle = '#fff6df'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.ellipse(-8, 18, 8, 4.5, -0.3, 0, Math.PI * 2)
      ctx.ellipse(8, 18, 8, 4.5, 0.3, 0, Math.PI * 2)
      ctx.stroke()
      break
    }
  }
  ctx.restore()
}

function createSealTexture(letter: Day15LetterItem): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  drawIllustrationOnBadge(ctx, letter.illustration, letter.waxColor)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createPhotoArtTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 192
  c.height = 240
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 240)
  g.addColorStop(0, '#f4d3c8')
  g.addColorStop(0.65, '#dfa4ac')
  g.addColorStop(1, '#8c4c5d')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 192, 240)

  ctx.fillStyle = 'rgba(255, 247, 232, 0.6)'
  ctx.beginPath()
  ctx.arc(96, 86, 36, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#472130'
  ctx.beginPath()
  ctx.arc(78, 128, 14, 0, Math.PI * 2)
  ctx.arc(114, 134, 13, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.roundRect(62, 142, 32, 62, 14)
  ctx.roundRect(96, 146, 32, 58, 14)
  ctx.fill()

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, 'rgba(255, 244, 210, 1)')
  g.addColorStop(0.35, 'rgba(235, 190, 120, 0.45)')
  g.addColorStop(1, 'rgba(235, 190, 120, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

interface EnvelopeRig {
  letter: Day15LetterItem
  group: THREE.Group
  flapPivot: THREE.Group
  sealMesh: THREE.Mesh
  letterSheet: THREE.Mesh
  haloSprite: THREE.Sprite
  hitMesh: THREE.Mesh
  basePos: THREE.Vector3
  baseRot: THREE.Euler
  emergeDelay: number
  isHovered: boolean
}

export function Letters3DScene({
  phase,
  discoveredIds,
  openingLetterId,
  activeLetterId,
  prefersReduced = false,
  onSelectLetter,
  onOpenAnimationComplete,
  onIntroSettled,
}: Letters3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const [fadeOpacity, setFadeOpacity] = useState(phase === 'INTRO' ? 1 : 0)

  const stateRef = useRef({
    phase,
    discoveredIds,
    openingLetterId,
    activeLetterId,
    prefersReduced,
  })
  const callbacksRef = useRef({
    onSelectLetter,
    onOpenAnimationComplete,
    onIntroSettled,
  })

  useEffect(() => {
    stateRef.current = {
      phase,
      discoveredIds,
      openingLetterId,
      activeLetterId,
      prefersReduced,
    }
  }, [phase, discoveredIds, openingLetterId, activeLetterId, prefersReduced])

  useEffect(() => {
    callbacksRef.current = {
      onSelectLetter,
      onOpenAnimationComplete,
      onIntroSettled,
    }
  }, [onSelectLetter, onOpenAnimationComplete, onIntroSettled])

  // Gentle screen fade-in from darkness on Movement 1
  useEffect(() => {
    if (phase !== 'INTRO') {
      setFadeOpacity(0)
      return
    }
    setFadeOpacity(1)
    const t = window.setTimeout(() => setFadeOpacity(0), 180)
    return () => window.clearTimeout(t)
  }, [phase])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 720, container.clientHeight || 440)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.06
    } catch {
      setWebglFailed(true)
      return
    }

    container.innerHTML = ''
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'manipulation'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#271c28')
    scene.fog = new THREE.FogExp2('#271c28', 0.042)

    const initialW = container.clientWidth || 720
    const initialH = container.clientHeight || 440
    const camera = new THREE.PerspectiveCamera(48, initialW / initialH, 0.1, 50)
    camera.position.set(-1.7, 2.35, 3.85)
    const lookTarget = new THREE.Vector3(-1.3, 1.9, -2.5)
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    // Track disposable textures & geometries cleanly
    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    const woodTex = track(createWoodTexture('#6b4434', '#4d2f22'))
    woodTex.repeat.set(3, 3)
    const tableWoodTex = track(createWoodTexture('#7b4f3a', '#593727'))
    const rugTex = track(createRugTexture())
    const photoTex = track(createPhotoArtTexture())
    const glowTex = track(createGlowTexture())

    // Lighting
    const hemiLight = new THREE.HemisphereLight('#ffdcc9', '#3b2434', 0.55)
    scene.add(hemiLight)

    const moonlightDir = new THREE.DirectionalLight('#8ea4d8', 0.72)
    moonlightDir.position.set(-4.5, 4.2, -3.5)
    scene.add(moonlightDir)

    const roomFill = new THREE.PointLight('#f5c9a8', 0.65, 12, 1.5)
    roomFill.position.set(2.2, 3.4, 3.2)
    scene.add(roomFill)

    // Table lamp main warm point light (swells during Movement 5)
    const lampLight = new THREE.PointLight('#ffca88', 2.4, 9, 1.4)
    lampLight.position.set(1.48, 2.02, -0.45)
    lampLight.castShadow = true
    lampLight.shadow.mapSize.set(1024, 1024)
    lampLight.shadow.bias = -0.0005
    scene.add(lampLight)

    // Warm golden light inside the mailbox door
    const mailboxInnerLight = new THREE.PointLight('#ffd27a', 0, 4, 1.8)
    mailboxInnerLight.position.set(0.18, 1.38, -0.25)
    scene.add(mailboxInnerLight)

    // --- ROOM ARCHITECTURE ---
    // Hardwood floor
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.48,
        metalness: 0.08,
      }),
    )
    const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 12)), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Cozy dusty-rose circular rug
    const rug = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.35, 2.4, 0.025, 48)),
      track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 })),
    )
    rug.position.set(0.1, 0.014, 0.35)
    rug.receiveShadow = true
    scene.add(rug)

    // Dusty-rose upper wall + Cream wainscot back wall (with left window cutout framing)
    const creamMat = track(new THREE.MeshStandardMaterial({ color: '#f3e5d6', roughness: 0.82 }))
    const roseWallMat = track(new THREE.MeshStandardMaterial({ color: '#cfa3ad', roughness: 0.86 }))
    const walnutMat = track(
      new THREE.MeshStandardMaterial({ map: tableWoodTex, roughness: 0.45, metalness: 0.06 }),
    )
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: '#d7b06b', roughness: 0.28, metalness: 0.82 }),
    )

    // Back wall segments around the large window (window centered at x = -1.65, y = 2.05, width 2.5, height 2.35)
    const addWallPanel = (w: number, h: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 0.16)), mat)
      m.position.set(x, y, z)
      m.receiveShadow = true
      scene.add(m)
      return m
    }
    // Right solid wall portion
    addWallPanel(6.2, 4.6, 2.7, 2.3, -2.55, roseWallMat)
    addWallPanel(6.2, 1.05, 2.7, 0.52, -2.49, creamMat)
    // Below window sill & above window lintel & left pillar
    addWallPanel(3.4, 0.96, -2.1, 0.48, -2.52, creamMat)
    addWallPanel(3.4, 1.25, -2.1, 3.98, -2.55, roseWallMat)
    addWallPanel(1.3, 4.6, -3.55, 2.3, -2.55, roseWallMat)
    // Left side wall
    const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 4.6, 10)), roseWallMat)
    leftWall.position.set(-4.15, 2.3, 0.8)
    leftWall.receiveShadow = true
    scene.add(leftWall)

    // --- WINDOW WITH RAINY NIGHT & BOKEH ---
    const windowGroup = new THREE.Group()
    windowGroup.position.set(-1.65, 2.15, -2.52)
    scene.add(windowGroup)

    // Night sky backdrop outside window
    const nightSkyMat = track(
      new THREE.MeshBasicMaterial({ color: '#141a2e' }),
    )
    const nightBackdrop = new THREE.Mesh(track(new THREE.PlaneGeometry(4.6, 3.8)), nightSkyMat)
    nightBackdrop.position.set(0, 0.1, -1.6)
    windowGroup.add(nightBackdrop)

    // Distant warm bokeh city lights outside
    const bokehColors = ['#ffcf88', '#f2a6b6', '#9fb9f0', '#ffe3a8', '#e6b89c']
    const bokehMeshes: Array<{ mesh: THREE.Mesh; baseX: number; phase: number }> = []
    for (let i = 0; i < 18; i++) {
      const col = bokehColors[i % bokehColors.length]
      const bMat = track(
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.25 + (i % 4) * 0.12,
        }),
      )
      const radius = 0.09 + (i % 4) * 0.055
      const bMesh = new THREE.Mesh(track(new THREE.CircleGeometry(radius, 18)), bMat)
      const bx = -1.35 + ((i * 0.43) % 2.7)
      const by = -0.8 + ((i * 0.37) % 1.8)
      bMesh.position.set(bx, by, -1.1 - (i % 3) * 0.15)
      windowGroup.add(bMesh)
      bokehMeshes.push({ mesh: bMesh, baseX: bx, phase: i * 0.8 })
    }

    // Distant falling rain streaks outside window
    const rainDropSprites: Array<{ mesh: THREE.Mesh; speed: number; x: number; y: number }> = []
    const dropMat = track(
      new THREE.MeshBasicMaterial({
        color: '#b7ceff',
        transparent: true,
        opacity: 0.48,
      }),
    )
    const dropGeo = track(new THREE.BoxGeometry(0.011, 0.068, 0.008))
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(dropGeo, dropMat)
      const rx = -1.15 + ((i * 0.29) % 2.3)
      const ry = -1.0 + ((i * 0.41) % 2.1)
      m.position.set(rx, ry, 0.025)
      windowGroup.add(m)
      rainDropSprites.push({ mesh: m, speed: 0.38 + (i % 5) * 0.14, x: rx, y: ry })
    }

    // Window wooden mullions & frame
    const winFrameMat = walnutMat
    const frameBars: Array<[number, number, number, number, number, number]> = [
      [2.62, 0.1, 0.18, 0, 1.22, 0], // top
      [2.68, 0.12, 0.24, 0, -1.2, 0.03], // sill
      [0.1, 2.5, 0.18, -1.26, 0, 0], // left
      [0.1, 2.5, 0.18, 1.26, 0, 0], // right
      [0.055, 2.4, 0.1, 0, 0, 0], // center vertical mullion
      [2.48, 0.055, 0.1, 0, 0.12, 0], // horizontal mullion
    ]
    for (const [w, h, d, x, y, z] of frameBars) {
      const bar = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), winFrameMat)
      bar.position.set(x, y, z)
      windowGroup.add(bar)
    }

    // Translucent glass pane
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: '#b7c7df',
        transparent: true,
        opacity: 0.16,
        roughness: 0.1,
        metalness: 0.05,
        clearcoat: 1,
      }),
    )
    const glassPane = new THREE.Mesh(track(new THREE.PlaneGeometry(2.44, 2.34)), glassMat)
    glassPane.position.set(0, 0, 0)
    windowGroup.add(glassPane)

    // Soft flowing curtains flanking the window
    const curtainMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f4e6de',
        roughness: 0.85,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      }),
    )
    const curtainGeos: Array<{ geo: THREE.PlaneGeometry; basePos: Float32Array; side: number }> = []
    for (const [cx, side] of [
      [-1.18, -1],
      [1.18, 1],
    ] as Array<[number, number]>) {
      const geo = track(new THREE.PlaneGeometry(0.68, 2.85, 8, 18))
      const mesh = new THREE.Mesh(geo, curtainMat)
      mesh.position.set(cx, -0.05, 0.16)
      windowGroup.add(mesh)
      curtainGeos.push({
        geo,
        basePos: new Float32Array(geo.attributes.position.array),
        side,
      })
    }

    // --- COZY ARMCHAIR WITH BLANKET & PILLOWS (back-left-mid corner) ---
    const chairGroup = new THREE.Group()
    chairGroup.position.set(-2.35, 0, 0.35)
    chairGroup.rotation.y = 0.65
    scene.add(chairGroup)

    const velvetRoseMat = track(new THREE.MeshStandardMaterial({ color: '#b76c7d', roughness: 0.88 }))
    const knitCreamMat = track(new THREE.MeshStandardMaterial({ color: '#f5e8dc', roughness: 0.95 }))
    const chairSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.42, 1.05)), velvetRoseMat)
    chairSeat.position.set(0, 0.32, 0)
    chairSeat.castShadow = true
    chairSeat.receiveShadow = true
    chairGroup.add(chairSeat)

    const chairBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.95, 0.28)), velvetRoseMat)
    chairBack.position.set(0, 0.78, -0.4)
    chairBack.castShadow = true
    chairGroup.add(chairBack)

    for (const sx of [-0.52, 0.52]) {
      const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.58, 0.98)), velvetRoseMat)
      arm.position.set(sx, 0.48, 0.02)
      arm.castShadow = true
      chairGroup.add(arm)
    }

    // Draped knit blanket + cushion
    const blanket = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.08, 0.92)), knitCreamMat)
    blanket.position.set(0.28, 0.57, 0.16)
    blanket.rotation.z = -0.14
    chairGroup.add(blanket)

    const pillow = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.36, 0.16)),
      track(new THREE.MeshStandardMaterial({ color: '#e8c4c9', roughness: 0.85 })),
    )
    pillow.position.set(-0.22, 0.7, -0.16)
    pillow.rotation.set(-0.2, 0.25, 0.08)
    chairGroup.add(pillow)

    // --- WARM WALNUT TABLE ---
    const tableGroup = new THREE.Group()
    tableGroup.position.set(0.28, 0, -0.25)
    scene.add(tableGroup)

    const tableTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.25, 0.12, 1.65)), walnutMat)
    tableTop.position.set(0, 1.05, 0)
    tableTop.castShadow = true
    tableTop.receiveShadow = true
    tableGroup.add(tableTop)

    for (const [lx, lz] of [
      [-1.42, -0.66],
      [1.42, -0.66],
      [-1.42, 0.66],
      [1.42, 0.66],
    ]) {
      const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.048, 1.04, 14)), walnutMat)
      leg.position.set(lx, 0.52, lz)
      leg.castShadow = true
      tableGroup.add(leg)
    }

    // Table Lamp (right back of table)
    const lampGroup = new THREE.Group()
    lampGroup.position.set(1.18, 1.11, -0.35)
    tableGroup.add(lampGroup)

    const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 24)), brassMat)
    lampBase.position.y = 0.04
    lampGroup.add(lampBase)

    const lampStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.09, 0.48, 20)),
      track(new THREE.MeshStandardMaterial({ color: '#e6cfc2', roughness: 0.38 })),
    )
    lampStem.position.y = 0.31
    lampGroup.add(lampStem)

    const shadeMat = track(
      new THREE.MeshStandardMaterial({
        color: '#fff1de',
        emissive: '#ffb868',
        emissiveIntensity: 0.72,
        roughness: 0.78,
        side: THREE.DoubleSide,
      }),
    )
    const lampShade = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.19, 0.32, 0.36, 28, 1, true)),
      shadeMat,
    )
    lampShade.position.y = 0.7
    lampGroup.add(lampShade)

    // Small decorative books + photo frame + porcelain vase on left back of table
    const bookColors = ['#7c3147', '#d8b780', '#965d6c']
    bookColors.forEach((col, i) => {
      const bk = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.42 - i * 0.03, 0.065, 0.3)),
        track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })),
      )
      bk.position.set(-1.14, 1.142 + i * 0.065, -0.36)
      bk.rotation.y = (i - 1) * 0.14
      bk.castShadow = true
      tableGroup.add(bk)
    })

    const photoFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.4, 0.04)), brassMat)
    photoFrame.position.set(-0.75, 1.31, -0.48)
    photoFrame.rotation.set(-0.18, 0.32, 0)
    photoFrame.castShadow = true
    tableGroup.add(photoFrame)

    const photoArt = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.25, 0.33)),
      track(new THREE.MeshBasicMaterial({ map: photoTex })),
    )
    photoArt.position.set(0, 0, 0.022)
    photoFrame.add(photoArt)

    // Small ceramic vase with blush flower buds
    const vase = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.06, 0.095, 0.22, 18)),
      track(new THREE.MeshStandardMaterial({ color: '#f6ebe2', roughness: 0.35 })),
    )
    vase.position.set(0.82, 1.22, -0.44)
    tableGroup.add(vase)
    for (let f = 0; f < 4; f++) {
      const stem = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.006, 0.008, 0.22, 6)),
        track(new THREE.MeshStandardMaterial({ color: '#58785a', roughness: 0.8 })),
      )
      stem.position.set(0.82 + (f - 1.5) * 0.025, 1.38, -0.44 + (f % 2) * 0.02)
      stem.rotation.z = (f - 1.5) * 0.14
      tableGroup.add(stem)
      const bud = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.032, 12, 10)),
        track(new THREE.MeshStandardMaterial({ color: f % 2 === 0 ? '#eaadc0' : '#f7d8df', roughness: 0.7 })),
      )
      bud.position.set(stem.position.x - Math.sin(stem.rotation.z) * 0.11, 1.49, stem.position.z)
      tableGroup.add(bud)
    }

    // --- ORNATE VINTAGE MAILBOX (central hero object) ---
    const mailboxGroup = new THREE.Group()
    mailboxGroup.position.set(-0.08, 1.11, -0.18)
    tableGroup.add(mailboxGroup)

    const mailboxBodyMat = track(
      new THREE.MeshStandardMaterial({
        color: '#6e2d41',
        roughness: 0.38,
        metalness: 0.24,
      }),
    )
    const mailboxPlinth = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.08, 0.56)), walnutMat)
    mailboxPlinth.position.y = 0.04
    mailboxPlinth.castShadow = true
    mailboxGroup.add(mailboxPlinth)

    // Lower body + arched roof
    const boxLower = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.34, 0.44)), mailboxBodyMat)
    boxLower.position.y = 0.25
    boxLower.castShadow = true
    mailboxGroup.add(boxLower)

    const boxArch = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 24, 1, false, 0, Math.PI)),
      mailboxBodyMat,
    )
    boxArch.rotation.z = Math.PI / 2
    boxArch.rotation.y = Math.PI / 2
    boxArch.position.y = 0.42
    boxArch.castShadow = true
    mailboxGroup.add(boxArch)

    // Warm interior glow cavity (visible when door opens)
    const innerGlowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.46, 0.4)),
      track(
        new THREE.MeshBasicMaterial({
          color: '#ffd78e',
          transparent: true,
          opacity: 0.72,
        }),
      ),
    )
    innerGlowPlane.position.set(0, 0.31, 0.222)
    mailboxGroup.add(innerGlowPlane)

    // Hinged Front Mailbox Door
    const mailboxDoorPivot = new THREE.Group()
    mailboxDoorPivot.position.set(0, 0.09, 0.226)
    mailboxGroup.add(mailboxDoorPivot)

    const doorPanel = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.36, 0.035)), mailboxBodyMat)
    doorPanel.position.set(0, 0.18, 0)
    doorPanel.castShadow = true
    mailboxDoorPivot.add(doorPanel)

    const doorArch = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.26, 0.26, 0.035, 22, 1, false, 0, Math.PI)),
      mailboxBodyMat,
    )
    doorArch.rotation.x = Math.PI / 2
    doorArch.rotation.z = Math.PI / 2
    doorArch.position.set(0, 0.36, 0)
    mailboxDoorPivot.add(doorArch)

    // Brass mailbox plaque & knob on door
    const doorTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.14, 0.015)), brassMat)
    doorTrim.position.set(0, 0.24, 0.022)
    mailboxDoorPivot.add(doorTrim)

    const doorKnob = new THREE.Mesh(track(new THREE.SphereGeometry(0.035, 14, 12)), brassMat)
    doorKnob.position.set(0, 0.44, 0.035)
    mailboxDoorPivot.add(doorKnob)

    // Side brass flag on mailbox
    const flagArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.28, 0.025)), brassMat)
    flagArm.position.set(0.3, 0.42, 0.05)
    mailboxGroup.add(flagArm)
    const flagHeart = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.1, 0.12)), brassMat)
    flagHeart.position.set(0.3, 0.56, 0.09)
    mailboxGroup.add(flagHeart)

    // --- 6 PHYSICAL INTERACTIVE 3D ENVELOPES ---
    const envelopeRigs: EnvelopeRig[] = []
    const hitTargets: THREE.Mesh[] = []

    const flapShape = new THREE.Shape()
    flapShape.moveTo(-0.22, 0)
    flapShape.lineTo(0.22, 0)
    flapShape.lineTo(0, -0.15)
    flapShape.closePath()
    const flapGeo = track(new THREE.ShapeGeometry(flapShape))

    // Organized semi-circle layout on table around the mailbox (relative to tableGroup)
    const restPositions: Array<[number, number, number, number, number]> = [
      [-1.08, 1.14, 0.26, -1.24, 0.28],
      [-0.64, 1.14, 0.46, -1.24, 0.15],
      [-0.18, 1.14, 0.54, -1.24, 0.04],
      [0.28, 1.14, 0.54, -1.24, -0.05],
      [0.74, 1.14, 0.44, -1.24, -0.17],
      [1.16, 1.14, 0.22, -1.24, -0.32],
    ]

    DAY_15_LETTERS.forEach((letter, idx) => {
      const envGroup = new THREE.Group()
      const envTex = track(createEnvelopeTexture(letter.envelopeTint, letter.ribbonAccent, false))
      const envMat = track(
        new THREE.MeshStandardMaterial({
          map: envTex,
          roughness: 0.65,
          metalness: 0.03,
        }),
      )

      // Envelope pocket body
      const bodyMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.44, 0.3, 0.026)), envMat)
      bodyMesh.castShadow = true
      bodyMesh.receiveShadow = true
      envGroup.add(bodyMesh)

      // Letter sheet tucked inside (slides out when opening!)
      const sheetTex = track(createLetterSheetTexture(letter))
      const sheetMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.38, 0.27, 0.012)),
        track(new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.72 })),
      )
      sheetMesh.position.set(0, 0.01, 0.008)
      sheetMesh.visible = false
      envGroup.add(sheetMesh)

      // Hinged triangular flap on top front edge
      const flapPivot = new THREE.Group()
      flapPivot.position.set(0, 0.148, 0.015)
      const flapMesh = new THREE.Mesh(
        flapGeo,
        track(
          new THREE.MeshStandardMaterial({
            color: letter.envelopeTint,
            roughness: 0.68,
            side: THREE.DoubleSide,
          }),
        ),
      )
      flapPivot.add(flapMesh)
      envGroup.add(flapPivot)

      // Unique wax seal disc + painted illustration badge
      const sealTex = track(createSealTexture(letter))
      const sealMesh = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.068, 0.072, 0.018, 24)),
        track(
          new THREE.MeshStandardMaterial({
            map: sealTex,
            roughness: 0.42,
            metalness: 0.14,
          }),
        ),
      )
      sealMesh.rotation.x = Math.PI / 2
      sealMesh.position.set(0, -0.01, 0.022)
      envGroup.add(sealMesh)

      // Golden glow halo sprite
      const haloSprite = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ffd289',
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      haloSprite.scale.set(0.66, 0.56, 1)
      haloSprite.position.set(0, 0, -0.02)
      envGroup.add(haloSprite)

      // Invisible enlarged hit proxy for crisp mobile tapping
      const hitMesh = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.49, 0.36, 0.12)),
        track(new THREE.MeshBasicMaterial({ visible: false })),
      )
      hitMesh.userData.letterId = letter.id
      envGroup.add(hitMesh)
      hitTargets.push(hitMesh)

      const [rx, ry, rz, rRotX, rRotZ] = restPositions[idx]
      const basePos = new THREE.Vector3(rx, ry, rz)
      const baseRot = new THREE.Euler(rRotX, 0, rRotZ)

      // Start hidden inside mailbox until mailbox opens
      envGroup.position.set(-0.08, 1.38, -0.18)
      envGroup.scale.setScalar(0.001)
      tableGroup.add(envGroup)

      envelopeRigs.push({
        letter,
        group: envGroup,
        flapPivot,
        sealMesh,
        letterSheet: sheetMesh,
        haloSprite,
        hitMesh,
        basePos,
        baseRot,
        emergeDelay: idx * 0.14,
        isHovered: false,
      })
    })

    // --- FLOATING WARM LIGHT PARTICLES IN ROOM ---
    const dustCount = 72
    const dustPositions = new Float32Array(dustCount * 3)
    const dustBase = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      const dx = (Math.random() - 0.5) * 4.5
      const dy = 0.6 + Math.random() * 2.4
      const dz = -1.8 + Math.random() * 2.8
      dustPositions[i * 3] = dx
      dustPositions[i * 3 + 1] = dy
      dustPositions[i * 3 + 2] = dz
      dustBase[i * 3] = dx
      dustBase[i * 3 + 1] = dy
      dustBase[i * 3 + 2] = dz
    }
    const dustGeo = track(new THREE.BufferGeometry())
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    const dustPoints = new THREE.Points(
      dustGeo,
      track(
        new THREE.PointsMaterial({
          map: glowTex,
          color: '#ffe3b3',
          size: 0.085,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    scene.add(dustPoints)

    // --- POINTER & RAYCAST INTERACTION ---
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(-99, -99)
    let pointerDownPos: { x: number; y: number } | null = null

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY)
      const { phase: p, openingLetterId: openId } = stateRef.current
      if (
        openId !== null ||
        (p !== 'BUZON_ABIERTO' && p !== 'SEIS_CARTAS_DESCUBIERTAS')
      ) {
        envelopeRigs.forEach((rig) => {
          rig.isHovered = false
        })
        renderer.domElement.style.cursor = 'default'
        return
      }
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitTargets, false)
      const hitId = hits[0]?.object?.userData?.letterId as number | undefined
      envelopeRigs.forEach((rig) => {
        rig.isHovered = rig.letter.id === hitId
      })
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'default'
    }

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY }
      updatePointer(e.clientX, e.clientY)
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return
      const dx = e.clientX - pointerDownPos.x
      const dy = e.clientY - pointerDownPos.y
      pointerDownPos = null
      if (Math.hypot(dx, dy) > 18) return

      const { phase: p, openingLetterId: openId } = stateRef.current
      if (
        openId !== null ||
        (p !== 'BUZON_ABIERTO' && p !== 'SEIS_CARTAS_DESCUBIERTAS')
      ) {
        return
      }
      updatePointer(e.clientX, e.clientY)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitTargets, false)
      const hitId = hits[0]?.object?.userData?.letterId as number | undefined
      if (hitId) {
        callbacksRef.current.onSelectLetter(hitId)
      }
    }

    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 720
      const h = container.clientHeight || 440
      camera.aspect = w / h
      camera.fov = w < h ? 58 : 46
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    onResize()
    const resizeObs = new ResizeObserver(onResize)
    resizeObs.observe(container)

    // --- ANIMATION LOOP ---
    let animId = 0
    const clock = new THREE.Clock()
    let introElapsed = stateRef.current.phase === 'INTRO' ? 0 : 10
    let introNotified = false
    let mailboxOpenProg =
      stateRef.current.phase !== 'INTRO' && stateRef.current.phase !== 'HABITACION' ? 1 : 0
    let emergeClock = mailboxOpenProg > 0 ? 5 : 0
    let activeOpenId: number | null = null
    let openAnimClock = 0
    let completedSentForId: number | null = null
    const tmpVec = new THREE.Vector3()
    const mailboxWorldAnchor = new THREE.Vector3()

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      const {
        phase: curPhase,
        discoveredIds: curDiscovered,
        openingLetterId: curOpeningId,
        prefersReduced: reduced,
      } = stateRef.current

      // Rain drops sliding down glass pane
      for (const drop of rainDropSprites) {
        drop.y -= drop.speed * dt
        if (drop.y < -1.1) {
          drop.y = 1.1
        }
        drop.mesh.position.y = drop.y
      }

      // Distant outdoor bokeh gentle shimmer
      for (const b of bokehMeshes) {
        b.mesh.position.x = b.baseX + Math.sin(elapsed * 0.4 + b.phase) * 0.03
      }

      // Curtains swaying softly in evening breeze
      for (const cg of curtainGeos) {
        const posAttr = cg.geo.attributes.position as THREE.BufferAttribute
        const arr = posAttr.array as Float32Array
        for (let i = 0; i < posAttr.count; i++) {
          const bx = cg.basePos[i * 3]
          const by = cg.basePos[i * 3 + 1]
          const factor = Math.max(0, (1.4 - by) * 0.35)
          arr[i * 3 + 2] =
            cg.basePos[i * 3 + 2] +
            Math.sin(elapsed * 1.15 + by * 2.1 + cg.side) * 0.038 * factor
          arr[i * 3] = bx + Math.sin(elapsed * 0.8 + by) * 0.015 * factor
        }
        posAttr.needsUpdate = true
      }

      // Dust motes floating warmly
      const dustArr = (dustGeo.attributes.position as THREE.BufferAttribute).array as Float32Array
      for (let i = 0; i < dustCount; i++) {
        dustArr[i * 3] = dustBase[i * 3] + Math.sin(elapsed * 0.4 + i) * 0.08
        dustArr[i * 3 + 1] = dustBase[i * 3 + 1] + Math.cos(elapsed * 0.55 + i * 1.3) * 0.09
      }
      dustGeo.attributes.position.needsUpdate = true

      // Track intro cinematic choreography
      if (curPhase === 'INTRO') {
        introElapsed += dt * (reduced ? 2.4 : 1)
        const introDuration = 3.9
        const p = Math.min(1, introElapsed / introDuration)

        // Lamp swells gently in Movement 5
        const lampRamp = THREE.MathUtils.smoothstep(p, 0.45, 0.85)
        lampLight.intensity = 1.1 + lampRamp * 1.65
        shadeMat.emissiveIntensity = 0.35 + lampRamp * 0.45

        if (p < 0.36) {
          // Movement 3: focus on rainy window
          desiredCamPos.set(-1.55, 2.25, 1.05)
          desiredLook.set(-1.62, 2.08, -2.5)
        } else if (p < 0.72) {
          // Movement 4: pan across cozy interior
          const sub = THREE.MathUtils.smoothstep(p, 0.36, 0.72)
          desiredCamPos.lerpVectors(
            tmpVec.set(-1.55, 2.25, 1.05),
            new THREE.Vector3(0.15, 2.35, 2.35),
            sub,
          )
          desiredLook.lerpVectors(
            new THREE.Vector3(-1.62, 2.08, -2.5),
            new THREE.Vector3(0.28, 1.55, -0.35),
            sub,
          )
        } else {
          // Movement 6: settle framing the vintage mailbox
          const isPortrait = camera.aspect < 1
          desiredCamPos.set(0.22, isPortrait ? 2.65 : 2.35, isPortrait ? 3.45 : 2.55)
          desiredLook.set(0.2, 1.4, -0.22)
        }

        if (p >= 0.98 && !introNotified) {
          introNotified = true
          callbacksRef.current.onIntroSettled?.()
        }
      } else {
        lampLight.intensity = 2.65 + Math.sin(elapsed * 2.1) * 0.1
        shadeMat.emissiveIntensity = 0.78 + Math.sin(elapsed * 2.1) * 0.04
      }

      // Mailbox opening animation
      const mailboxShouldOpen = curPhase !== 'INTRO' && curPhase !== 'HABITACION'
      mailboxOpenProg = THREE.MathUtils.lerp(
        mailboxOpenProg,
        mailboxShouldOpen ? 1 : 0,
        1 - Math.exp(-3.4 * dt),
      )
      mailboxDoorPivot.rotation.x = mailboxOpenProg * 1.48
      mailboxInnerLight.intensity = mailboxOpenProg * (1.85 + Math.sin(elapsed * 2.4) * 0.2)

      if (mailboxShouldOpen) {
        emergeClock += dt
      } else {
        emergeClock = 0
      }

      // Handle physical envelope opening tracking
      if (curOpeningId !== activeOpenId) {
        activeOpenId = curOpeningId
        openAnimClock = 0
        completedSentForId = null
      }
      if (activeOpenId !== null) {
        openAnimClock += dt * (reduced ? 3.5 : 1)
      }

      // Camera positioning for post-intro states
      const isPortrait = camera.aspect < 1
      if (curPhase === 'HABITACION') {
        desiredCamPos.set(0.22, isPortrait ? 2.65 : 2.35, isPortrait ? 3.45 : 2.55)
        desiredLook.set(0.2, 1.4, -0.22)
      } else if (curPhase === 'BUZON_ABIERTO') {
        desiredCamPos.set(0.28, isPortrait ? 2.58 : 2.18, isPortrait ? 3.05 : 2.2)
        desiredLook.set(0.26, 1.24, 0.08)
      } else if (curPhase === 'SEIS_CARTAS_DESCUBIERTAS') {
        desiredCamPos.set(0.26, isPortrait ? 2.65 : 2.25, isPortrait ? 3.25 : 2.42)
        desiredLook.set(0.24, 1.42, -0.04)
      } else if (curPhase === 'OPENING_LETTER' || curPhase === 'READING_LETTER') {
        desiredCamPos.set(0.28, isPortrait ? 2.15 : 1.98, isPortrait ? 2.5 : 1.98)
        desiredLook.set(0.28, 1.48, 0.15)
      }

      // Apply camera subtle breathing + smooth lerp
      if (curPhase !== 'INTRO') {
        desiredCamPos.x += Math.sin(elapsed * 0.45) * 0.025
        desiredCamPos.y += Math.cos(elapsed * 0.38) * 0.015
      }
      camera.position.lerp(desiredCamPos, 1 - Math.exp(-3.6 * dt))
      lookTarget.lerp(desiredLook, 1 - Math.exp(-4.2 * dt))
      camera.lookAt(lookTarget)

      // Update each of the 6 physical 3D envelopes
      const allSixGlow = curPhase === 'SEIS_CARTAS_DESCUBIERTAS'
      envelopeRigs.forEach((rig, idx) => {
        const isOpeningThis = activeOpenId === rig.letter.id
        const isDiscovered = curDiscovered.includes(rig.letter.id)

        if (!mailboxShouldOpen) {
          rig.group.position.set(-0.08, 1.38, -0.18)
          rig.group.scale.setScalar(0.001)
          return
        }

        const localEmerge = THREE.MathUtils.clamp((emergeClock - rig.emergeDelay) / 0.85, 0, 1)
        const easedEmerge = 1 - Math.pow(1 - localEmerge, 3)

        if (isOpeningThis) {
          // Physical multi-step opening sequence over ~1.45s
          const tOpen = Math.min(1, openAnimClock / 1.45)
          const lift = THREE.MathUtils.smoothstep(tOpen, 0, 0.35)
          const sealBreak = THREE.MathUtils.smoothstep(tOpen, 0.35, 0.6)
          const flapOpen = THREE.MathUtils.smoothstep(tOpen, 0.45, 0.72)
          const sheetOut = THREE.MathUtils.smoothstep(tOpen, 0.65, 0.96)

          tableGroup.worldToLocal(mailboxWorldAnchor.copy(camera.position).lerp(new THREE.Vector3(0.28, 1.48, 0.42), 0.78))
          const targetOpenPos = new THREE.Vector3(0, 1.54, 0.56)
          rig.group.position.lerpVectors(rig.basePos, targetOpenPos, lift)
          rig.group.rotation.x = THREE.MathUtils.lerp(rig.baseRot.x, -0.22, lift)
          rig.group.rotation.y = THREE.MathUtils.lerp(0, Math.sin(lift * Math.PI) * 0.35, lift)
          rig.group.rotation.z = THREE.MathUtils.lerp(rig.baseRot.z, 0, lift)
          rig.group.scale.setScalar(THREE.MathUtils.lerp(1, 1.42, lift))

          // Seal detaches & fades cleanly
          rig.sealMesh.position.y = -0.01 + sealBreak * 0.14
          rig.sealMesh.position.z = 0.022 + sealBreak * 0.12
          rig.sealMesh.scale.setScalar(Math.max(0.01, 1 - sealBreak * 0.85))
          rig.sealMesh.visible = sealBreak < 0.95

          // Envelope flap opens upward
          rig.flapPivot.rotation.x = -flapOpen * 2.55

          // Letter paper rises out and expands gently
          rig.letterSheet.visible = sheetOut > 0.03
          rig.letterSheet.position.y = 0.01 + sheetOut * 0.28
          rig.letterSheet.position.z = 0.01 + sheetOut * 0.04
          rig.letterSheet.scale.setScalar(0.95 + sheetOut * 0.25)

          const haloMat = rig.haloSprite.material as THREE.SpriteMaterial
          haloMat.opacity = 0.75

          if (tOpen >= 1 && completedSentForId !== rig.letter.id) {
            completedSentForId = rig.letter.id
            callbacksRef.current.onOpenAnimationComplete(rig.letter.id)
          }
          return
        }

        // Rest or floating finale pose
        rig.flapPivot.rotation.x = 0
        rig.sealMesh.position.set(0, -0.01, 0.022)
        rig.sealMesh.scale.setScalar(1)
        rig.sealMesh.visible = true
        rig.letterSheet.visible = false

        const emergeArcY = Math.sin(easedEmerge * Math.PI) * 0.42
        const crownFloatY = allSixGlow ? 0.26 + Math.sin(elapsed * 2 + idx * 0.95) * 0.065 : 0
        const hoverY = rig.isHovered ? 0.11 : 0

        const startPos = tmpVec.set(-0.08, 1.38, -0.18)
        rig.group.position.lerpVectors(startPos, rig.basePos, easedEmerge)
        rig.group.position.y += emergeArcY + crownFloatY + hoverY

        const targetRotX = allSixGlow ? -0.45 : rig.isHovered ? -0.78 : rig.baseRot.x
        const targetRotZ = rig.isHovered ? rig.baseRot.z * 0.5 : rig.baseRot.z
        rig.group.rotation.x = THREE.MathUtils.lerp(rig.group.rotation.x, targetRotX, 1 - Math.exp(-8 * dt))
        rig.group.rotation.y = THREE.MathUtils.lerp(
          rig.group.rotation.y,
          allSixGlow ? Math.sin(elapsed * 1.1 + idx) * 0.16 : 0,
          1 - Math.exp(-6 * dt),
        )
        rig.group.rotation.z = THREE.MathUtils.lerp(rig.group.rotation.z, targetRotZ, 1 - Math.exp(-8 * dt))

        const targetScale = easedEmerge * (rig.isHovered ? 1.12 : allSixGlow ? 1.08 : 1)
        rig.group.scale.setScalar(Math.max(0.001, targetScale))

        const haloMat = rig.haloSprite.material as THREE.SpriteMaterial
        const targetHalo = allSixGlow
          ? 0.72 + Math.sin(elapsed * 3 + idx) * 0.18
          : rig.isHovered
            ? 0.65
            : isDiscovered
              ? 0.34
              : 0.1
        haloMat.opacity = THREE.MathUtils.lerp(haloMat.opacity, targetHalo, 1 - Math.exp(-7 * dt))
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      resizeObs.disconnect()
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      disposables.forEach((d) => d.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-2xl border border-dorado/60 bg-gradient-to-b from-[#2f202c] via-[#4a2b38] to-[#74454f] p-6 text-center text-crema sm:h-[380px]">
        <div className="max-w-md space-y-2">
          <p className="font-display text-xl text-dorado-light">
            Refugio de las seis cartitas 💌
          </p>
          <p className="text-sm text-rosa-suave/90">
            Tu navegador no permitió activar la escena 3D en este dispositivo, pero puedes abrir y leer
            los seis sobres directamente aquí abajo.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-dorado/55 bg-[#231926] shadow-inner sm:h-[395px]">
      <div ref={containerRef} className="h-full w-full" aria-label="Habitación 3D con buzón y seis sobres interactivos" />
      <div
        className="pointer-events-none absolute inset-0 bg-[#0d0910] transition-opacity duration-[1300ms]"
        style={{ opacity: fadeOpacity }}
      />
    </div>
  )
}
