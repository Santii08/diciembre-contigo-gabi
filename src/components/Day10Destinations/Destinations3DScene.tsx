import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Day10DestinationsProgress } from '../../hooks/useAdventProgress'

export type DestinationViewMode =
  | 'intro'
  | 'overview'
  | 'dest1'
  | 'dest2'
  | 'dest3'
  | 'dest4'
  | 'dest5'
  | 'finale'

interface Destinations3DSceneProps {
  mode: DestinationViewMode
  progress: Day10DestinationsProgress
  onSelectDestination: (id: number) => void
  onSelectChest?: () => void
}

interface AssetTracker {
  geo: <T extends THREE.BufferGeometry>(g: T) => T
  mat: <T extends THREE.Material>(m: T) => T
  tex: <T extends THREE.Texture>(t: T) => T
}

function createGlowTexture(inner = 'rgba(255,248,224,1)', mid = 'rgba(236,190,118,0.58)'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, mid)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createSkyBackdropTexture(variant: 'morning' | 'sunset' | 'night' | 'seasideWed'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 512
  const ctx = c.getContext('2d')!
  const sky = ctx.createLinearGradient(0, 0, 0, 512)

  if (variant === 'morning') {
    sky.addColorStop(0, '#2c88cc')
    sky.addColorStop(0.55, '#72c7ec')
    sky.addColorStop(0.88, '#cceeff')
    sky.addColorStop(1, '#f7f2dc')
  } else if (variant === 'sunset') {
    sky.addColorStop(0, '#311a54')
    sky.addColorStop(0.32, '#8b2f69')
    sky.addColorStop(0.62, '#e25c5d')
    sky.addColorStop(0.84, '#ff9e56')
    sky.addColorStop(1, '#ffe49e')
  } else if (variant === 'seasideWed') {
    sky.addColorStop(0, '#2b67b3')
    sky.addColorStop(0.38, '#7faed9')
    sky.addColorStop(0.7, '#f8d2ba')
    sky.addColorStop(0.9, '#ffdf9a')
    sky.addColorStop(1, '#ffe7c4')
  } else {
    sky.addColorStop(0, '#050817')
    sky.addColorStop(0.55, '#0f1b3d')
    sky.addColorStop(1, '#24345c')
  }
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1024, 512)

  // Soft painted clouds for morning / sunset / seasideWed
  if (variant !== 'night') {
    const cloudColors =
      variant === 'morning'
        ? ['rgba(255,255,255,0.75)', 'rgba(255,255,255,0.45)']
        : variant === 'sunset'
          ? ['rgba(255,190,132,0.58)', 'rgba(222,102,135,0.42)']
          : ['rgba(255,235,212,0.52)', 'rgba(255,205,180,0.34)']

    for (let i = 0; i < 22; i++) {
      const cx = (i * 113) % 1024
      const cy = 95 + ((i * 59) % 245)
      const rx = 55 + ((i * 37) % 85)
      const ry = 20 + ((i * 19) % 26)
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx)
      cg.addColorStop(0, cloudColors[i % 2])
      cg.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = cg
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    // Twinkling stars on night sky texture
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = `rgba(255,250,235,${0.35 + ((i * 17) % 60) / 100})`
      ctx.fillRect((i * 197) % 1024, (i * 89) % 390, 2, 2)
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createTicketTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 220
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#faf1df'
  ctx.fillRect(0, 0, 512, 220)
  ctx.strokeStyle = '#b98d44'
  ctx.lineWidth = 4
  ctx.strokeRect(12, 12, 488, 196)
  ctx.fillStyle = '#792d47'
  ctx.font = 'bold 20px Georgia, serif'
  ctx.fillText('BOLETO PARA DOS · MEDELLÍN', 36, 56)
  ctx.fillStyle = '#4e332c'
  ctx.font = 'italic 26px Georgia, serif'
  ctx.fillText('Gaby & Daniel', 36, 108)
  ctx.fillStyle = '#8b6830'
  ctx.font = '16px sans-serif'
  ctx.fillText('3 recuerdos empacados · Primera escapadita juntos ♡', 36, 158)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createDestinationTagTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 200
  const ctx = c.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 0, 200)
  bg.addColorStop(0, '#5a1830')
  bg.addColorStop(1, '#360c1b')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 640, 200)
  ctx.strokeStyle = '#e5bd6f'
  ctx.lineWidth = 7
  ctx.strokeRect(10, 10, 620, 180)
  ctx.strokeStyle = 'rgba(255, 232, 182, 0.4)'
  ctx.lineWidth = 2
  ctx.strokeRect(20, 20, 600, 160)
  ctx.fillStyle = '#fff5e0'
  ctx.font = 'bold italic 34px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('Siguiente destino:', 320, 86)
  ctx.fillStyle = '#ffd98e'
  ctx.font = 'bold italic 36px Georgia, serif'
  ctx.fillText('contigo, donde sea. ♡', 320, 138)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Build a gracefully curving coconut palm tree with arched fronds and coconuts */
function createCurvedPalm(
  track: AssetTracker,
  x: number,
  z: number,
  leanX: number,
  scale: number,
  darkSilhouette = false,
): THREE.Group {
  const palm = new THREE.Group()
  palm.position.set(x, 0, z)
  const trunkMat = track.mat(
    new THREE.MeshStandardMaterial({
      color: darkSilhouette ? '#2b1a18' : '#6c442d',
      roughness: 0.85,
    }),
  )
  const leafMat = track.mat(
    new THREE.MeshStandardMaterial({
      color: darkSilhouette ? '#192920' : '#256035',
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
  )

  const segments = 6
  let curX = 0
  let curY = 0
  for (let s = 0; s < segments; s++) {
    const t = s / segments
    const rBot = (0.14 - t * 0.065) * scale
    const rTop = (0.13 - t * 0.065) * scale
    const segH = 0.46 * scale
    const seg = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(rTop, rBot, segH, 9)), trunkMat)
    const tilt = leanX * (0.28 + t * 0.65)
    seg.position.set(curX + Math.sin(tilt) * segH * 0.5, curY + Math.cos(tilt) * segH * 0.5, 0)
    seg.rotation.z = -tilt
    seg.castShadow = true
    palm.add(seg)
    curX += Math.sin(tilt) * segH
    curY += Math.cos(tilt) * segH
  }

  // Crown coconuts
  const cocoMat = track.mat(new THREE.MeshStandardMaterial({ color: '#452917', roughness: 0.75 }))
  for (let c = 0; c < 3; c++) {
    const coco = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.085 * scale, 10, 10)), cocoMat)
    const ca = (c / 3) * Math.PI * 2
    coco.position.set(curX + Math.cos(ca) * 0.1 * scale, curY - 0.06 * scale, Math.sin(ca) * 0.1 * scale)
    palm.add(coco)
  }

  // Gracefully arched multi-segment feathered palm fronds
  const frondCrown = new THREE.Group()
  frondCrown.position.set(curX, curY, 0)
  for (let f = 0; f < 10; f++) {
    const ang = (f / 10) * Math.PI * 2 + (f % 2) * 0.14
    const frondPivot = new THREE.Group()
    frondPivot.rotation.y = ang
    frondPivot.rotation.x = (f % 2 === 0 ? 0.08 : -0.1)

    const leafLen = (1.28 + (f % 3) * 0.22) * scale
    let fx = 0
    let fy = 0.04 * scale
    for (let segIdx = 0; segIdx < 4; segIdx++) {
      const segT = segIdx / 4
      const segL = (leafLen / 4) * (1.05 - segT * 0.1)
      const segW = (0.34 - segT * 0.068) * scale
      const pitch = 0.26 - segT * 0.42 // curves upward then droops naturally
      const blade = new THREE.Mesh(track.geo(new THREE.BoxGeometry(segL * 1.12, 0.018 * scale, segW)), leafMat)
      blade.position.set(fx + Math.cos(pitch) * segL * 0.5, fy + Math.sin(pitch) * segL * 0.5, 0)
      blade.rotation.z = pitch
      frondPivot.add(blade)
      fx += Math.cos(pitch) * segL * 0.94
      fy += Math.sin(pitch) * segL * 0.94
    }

    const tip = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.08 * scale, 0.34 * scale, 5)), leafMat)
    tip.rotation.z = Math.PI / 2 + 1.05
    tip.scale.set(0.25, 1, 1.1)
    tip.position.set(fx + 0.1 * scale, fy - 0.12 * scale, 0)
    frondPivot.add(tip)

    frondCrown.add(frondPivot)
  }
  palm.add(frondCrown)
  palm.userData = { crown: frondCrown }
  return palm
}

export function Destinations3DScene({
  mode,
  progress,
  onSelectDestination,
  onSelectChest,
}: Destinations3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({ mode, progress })
  const onSelectRef = useRef(onSelectDestination)
  const onChestRef = useRef(onSelectChest)

  useEffect(() => {
    stateRef.current = { mode, progress }
    onSelectRef.current = onSelectDestination
    onChestRef.current = onSelectChest
  }, [mode, progress, onSelectDestination, onSelectChest])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
    } catch {
      setWebglFailed(true)
      return
    }

    container.innerHTML = ''
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const bgColor = new THREE.Color('#090c1e')
    scene.background = bgColor
    const fog = new THREE.FogExp2('#090c1e', 0.016)
    scene.fog = fog

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      80,
    )
    camera.position.set(0, 3.2, 7.2)
    const lookTarget = new THREE.Vector3(0, 0.8, 0)
    camera.lookAt(lookTarget)

    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []
    const textures: THREE.Texture[] = []
    const track: AssetTracker = {
      geo: (g) => {
        geometries.push(g)
        return g
      },
      mat: (m) => {
        materials.push(m)
        return m
      },
      tex: (t) => {
        textures.push(t)
        return t
      },
    }

    const glowTex = track.tex(createGlowTexture())
    const cyanGlowTex = track.tex(createGlowTexture('rgba(165,248,255,1)', 'rgba(34,205,235,0.52)'))
    const roseNebTex = track.tex(createGlowTexture('rgba(235,145,205,0.75)', 'rgba(130,62,155,0.28)'))
    const ticketTex = track.tex(createTicketTexture())
    const tagTex = track.tex(createDestinationTagTexture())

    const skyMorningTex = track.tex(createSkyBackdropTexture('morning'))
    const skySunsetTex = track.tex(createSkyBackdropTexture('sunset'))
    const skyNightTex = track.tex(createSkyBackdropTexture('night'))
    const skyWedTex = track.tex(createSkyBackdropTexture('seasideWed'))

    const ambientLight = new THREE.AmbientLight('#ffe8cf', 0.95)
    const hemiLight = new THREE.HemisphereLight('#ffe7c7', '#26243b', 0.95)
    const sunLight = new THREE.DirectionalLight('#ffdfb0', 1.65)
    sunLight.position.set(4, 6, 4)
    sunLight.castShadow = true
    scene.add(ambientLight, hemiLight, sunLight)

    const woodMat = track.mat(new THREE.MeshStandardMaterial({ color: '#5c3724', roughness: 0.6 }))
    const darkWoodMat = track.mat(new THREE.MeshStandardMaterial({ color: '#3b2117', roughness: 0.55 }))
    const goldMat = track.mat(new THREE.MeshStandardMaterial({ color: '#dfba6e', roughness: 0.24, metalness: 0.86 }))
    const creamMat = track.mat(new THREE.MeshStandardMaterial({ color: '#f7efe1', roughness: 0.65 }))
    const leatherMat = track.mat(new THREE.MeshStandardMaterial({ color: '#6b3329', roughness: 0.52 }))
    const pineLeafMat = track.mat(new THREE.MeshStandardMaterial({ color: '#1b3d2b', roughness: 0.85 }))

    // Shared multi-color deep space starfield
    const starCount = 720
    const starsPos = new Float32Array(starCount * 3)
    const starsCol = new Float32Array(starCount * 3)
    const paletteCols = [
      new THREE.Color('#fff9ea'),
      new THREE.Color('#b6d8ff'),
      new THREE.Color('#ffd3a6'),
      new THREE.Color('#f7b2d9'),
    ]
    for (let i = 0; i < starCount; i++) {
      const r = 10 + Math.random() * 24
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.72
      starsPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r
      starsPos[i * 3 + 1] = Math.cos(phi) * r * 0.75 + 0.8
      starsPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r - 3
      const c = paletteCols[i % paletteCols.length]
      starsCol[i * 3] = c.r
      starsCol[i * 3 + 1] = c.g
      starsCol[i * 3 + 2] = c.b
    }
    const starGeo = track.geo(new THREE.BufferGeometry())
    starGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3))
    starGeo.setAttribute('color', new THREE.BufferAttribute(starsCol, 3))
    const starMat = track.mat(
      new THREE.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0.9 }),
    )
    const starField = new THREE.Points(starGeo, starMat)
    scene.add(starField)

    // =========================================================================
    // WORLD A: COSMIC UNIVERSE HUB WITH ORNATE CENTRAL CHEST & 5 DIORAMAS
    // =========================================================================
    const hubGroup = new THREE.Group()
    scene.add(hubGroup)

    // Deep cosmic nebula backdrop sprites
    ;[
      [-5.5, 3.2, -9, roseNebTex, 9.5, 0.55],
      [5.8, 2.5, -10, cyanGlowTex, 10.5, 0.45],
      [0, 4.8, -11, glowTex, 8.5, 0.35],
    ].forEach(([nx, ny, nz, tx, sc, op]) => {
      const sp = new THREE.Sprite(
        track.mat(
          new THREE.SpriteMaterial({
            map: tx as THREE.Texture,
            transparent: true,
            opacity: op as number,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      sp.position.set(nx as number, ny as number, nz as number)
      sp.scale.set(sc as number, (sc as number) * 0.65, 1)
      hubGroup.add(sp)
    })

    // Spiral cosmic dust disc around the universe hub
    const galaxyDustCount = 460
    const gDustGeo = track.geo(new THREE.BufferGeometry())
    const gDustPos = new Float32Array(galaxyDustCount * 3)
    const gDustCol = new Float32Array(galaxyDustCount * 3)
    for (let i = 0; i < galaxyDustCount; i++) {
      const r = 1.6 + Math.random() * 6.5
      const arm = (i % 2) * Math.PI
      const ang = r * 0.55 + arm + (Math.random() - 0.5) * 0.6
      gDustPos[i * 3] = Math.cos(ang) * r
      gDustPos[i * 3 + 1] = (Math.random() - 0.5) * 0.45 - 0.2
      gDustPos[i * 3 + 2] = Math.sin(ang) * r
      const col = new THREE.Color('#ffd99a').lerp(new THREE.Color('#74b9ff'), Math.random())
      gDustCol[i * 3] = col.r
      gDustCol[i * 3 + 1] = col.g
      gDustCol[i * 3 + 2] = col.b
    }
    gDustGeo.setAttribute('position', new THREE.BufferAttribute(gDustPos, 3))
    gDustGeo.setAttribute('color', new THREE.BufferAttribute(gDustCol, 3))
    const spiralGalaxy = new THREE.Points(
      gDustGeo,
      track.mat(new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, opacity: 0.78 })),
    )
    hubGroup.add(spiralGalaxy)

    // Interlocking golden cosmic astrolabe rings
    const astroRing1 = new THREE.Mesh(track.geo(new THREE.TorusGeometry(4.35, 0.028, 12, 80)), goldMat)
    astroRing1.rotation.x = Math.PI / 2
    const astroRing2 = new THREE.Mesh(
      track.geo(new THREE.TorusGeometry(5.1, 0.02, 10, 80)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#9ed8ff', transparent: true, opacity: 0.42 })),
    )
    astroRing2.rotation.set(Math.PI / 2.25, 0.25, 0)
    const astroRing3 = new THREE.Mesh(
      track.geo(new THREE.TorusGeometry(2.1, 0.025, 10, 64)),
      goldMat,
    )
    astroRing3.rotation.x = Math.PI / 2
    hubGroup.add(astroRing1, astroRing2, astroRing3)

    // ORNATE CENTRAL CHEST OF DREAMS ("en el medio esté el cofre")
    const hubChest = new THREE.Group()
    const chestPlinth = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(1.18, 1.38, 0.22, 32)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#21223a', roughness: 0.35, metalness: 0.45 })),
    )
    chestPlinth.position.y = -0.1
    const chestPlinthTrim = new THREE.Mesh(track.geo(new THREE.TorusGeometry(1.18, 0.035, 10, 48)), goldMat)
    chestPlinthTrim.rotation.x = Math.PI / 2

    const chestBase = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.32, 0.62, 0.88)), darkWoodMat)
    chestBase.position.y = 0.34
    chestBase.castShadow = true
    const chestBandL = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.11, 0.65, 0.92)), goldMat)
    chestBandL.position.set(-0.42, 0.34, 0)
    const chestBandR = chestBandL.clone()
    chestBandR.position.x = 0.42
    const chestHeartLock = new THREE.Mesh(track.geo(new THREE.OctahedronGeometry(0.11, 1)), goldMat)
    chestHeartLock.position.set(0, 0.56, 0.46)

    // Vaulted arched lid pivot at rear edge
    const chestLidPivot = new THREE.Group()
    chestLidPivot.position.set(0, 0.65, -0.44)
    const lidCyl = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.44, 0.44, 1.32, 20, 1, false, 0, Math.PI)),
      darkWoodMat,
    )
    lidCyl.rotation.z = Math.PI / 2
    lidCyl.position.set(0, 0, 0.44)
    const lidTrimL = new THREE.Mesh(
      track.geo(new THREE.TorusGeometry(0.45, 0.032, 8, 20, Math.PI)),
      goldMat,
    )
    lidTrimL.rotation.y = Math.PI / 2
    lidTrimL.position.set(-0.42, 0, 0.44)
    const lidTrimR = lidTrimL.clone()
    lidTrimR.position.x = 0.42
    chestLidPivot.add(lidCyl, lidTrimL, lidTrimR)

    const chestInnerLight = new THREE.PointLight('#ffcf78', 2.4, 5.5, 1.4)
    chestInnerLight.position.set(0, 0.72, 0)
    const chestGlowSprite = new THREE.Sprite(
      track.mat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffd98c',
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    chestGlowSprite.position.set(0, 0.8, 0)
    chestGlowSprite.scale.set(2.1, 1.6, 1)

    const interactiveMeshes: THREE.Object3D[] = []
    ;[chestBase, lidCyl, chestHeartLock, chestPlinth].forEach((m) => {
      m.userData = { isChest: true }
      interactiveMeshes.push(m)
    })

    const finaleTagMesh = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(2.75, 0.92)),
      track.mat(new THREE.MeshBasicMaterial({ map: tagTex })),
    )
    finaleTagMesh.position.set(0, 1.78, 0.35)
    finaleTagMesh.visible = false

    hubChest.add(
      chestPlinth,
      chestPlinthTrim,
      chestBase,
      chestBandL,
      chestBandR,
      chestHeartLock,
      chestLidPivot,
      chestInnerLight,
      chestGlowSprite,
      finaleTagMesh,
    )
    hubGroup.add(hubChest)

    // 5 Orbiting Mini Diorama Worlds + Constellations linking to chest
    interface HubBeacon {
      id: number
      group: THREE.Group
      ringMat: THREE.MeshStandardMaterial
      haloLight: THREE.PointLight
      basePos: THREE.Vector3
    }
    const hubBeacons: HubBeacon[] = []
    const emblemColors = ['#d98e54', '#72c99e', '#32d7f0', '#ffb969', '#f7dce6']

    for (let i = 0; i < 5; i++) {
      // Offset angle so no pedestal sits directly behind the central chest along z-
      const ang = (i / 5) * Math.PI * 2 - Math.PI / 2 + Math.PI / 5
      const bx = Math.cos(ang) * 3.35
      const bz = Math.sin(ang) * 2.65
      const bg = new THREE.Group()
      const basePos = new THREE.Vector3(bx, 0.45, bz)
      bg.position.copy(basePos)

      const pedestal = new THREE.Mesh(
        track.geo(new THREE.CylinderGeometry(0.56, 0.36, 0.16, 28)),
        track.mat(new THREE.MeshStandardMaterial({ color: '#242540', roughness: 0.42 })),
      )
      const ringMat = track.mat(
        new THREE.MeshStandardMaterial({
          color: emblemColors[i],
          emissive: emblemColors[i],
          emissiveIntensity: 0.75,
          roughness: 0.25,
        }),
      )
      const rim = new THREE.Mesh(track.geo(new THREE.TorusGeometry(0.57, 0.025, 10, 32)), ringMat)
      rim.rotation.x = Math.PI / 2
      rim.position.y = 0.08
      const haloLight = new THREE.PointLight(emblemColors[i], 0.8, 2.4)
      haloLight.position.y = 0.45

      // Distinct miniature icon per destination
      const miniGroup = new THREE.Group()
      miniGroup.position.y = 0.24
      if (i === 0) {
        // Mini suitcase + plane wing
        const ms = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.42, 0.28, 0.26)), leatherMat)
        const mStr = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.06, 0.3, 0.28)), goldMat)
        miniGroup.add(ms, mStr)
      } else if (i === 1) {
        // Mini glowing geodesic glass dome
        const md = new THREE.Mesh(
          track.geo(new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
          track.mat(new THREE.MeshStandardMaterial({ color: '#ffe0a3', emissive: '#ff9d3b', emissiveIntensity: 0.65, transparent: true, opacity: 0.75 })),
        )
        const mw = new THREE.Mesh(
          track.geo(new THREE.IcosahedronGeometry(0.33, 1)),
          track.mat(new THREE.MeshBasicMaterial({ color: '#d4b472', wireframe: true })),
        )
        miniGroup.add(md, mw)
      } else if (i === 2) {
        // Mini glowing cyan jacuzzi rim
        const mt = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.34, 0.32, 0.16, 20)), darkWoodMat)
        const mw = new THREE.Mesh(
          track.geo(new THREE.CircleGeometry(0.28, 20)),
          track.mat(new THREE.MeshBasicMaterial({ color: '#2fe6ff' })),
        )
        mw.rotation.x = -Math.PI / 2
        mw.position.y = 0.09
        miniGroup.add(mt, mw)
      } else if (i === 3) {
        // Mini sandy cove + palm & sun
        const msand = new THREE.Mesh(
          track.geo(new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
          track.mat(new THREE.MeshStandardMaterial({ color: '#e6ca98', roughness: 0.85 })),
        )
        const msun = new THREE.Mesh(
          track.geo(new THREE.SphereGeometry(0.12, 14, 14)),
          track.mat(new THREE.MeshBasicMaterial({ color: '#ffb05e' })),
        )
        msun.position.set(0.18, 0.34, -0.1)
        miniGroup.add(msand, msun)
      } else {
        // Mini floral wedding arch
        const ma = new THREE.Mesh(track.geo(new THREE.TorusGeometry(0.24, 0.04, 10, 24, Math.PI)), creamMat)
        ma.position.y = 0.15
        const mr = new THREE.Mesh(track.geo(new THREE.TorusGeometry(0.1, 0.02, 8, 20)), goldMat)
        mr.position.y = 0.15
        miniGroup.add(ma, mr)
      }

      // Generous hit sphere for reliable touch tapping on mobile screens
      const hitDome = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(0.82, 12, 12)),
        track.mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hitDome.position.y = 0.28
      hitDome.userData = { destId: i + 1 }
      pedestal.userData = { destId: i + 1 }

      // Golden thread connecting chest to destination
      const linkLine = new THREE.Line(
        track.geo(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0.35, 0),
            new THREE.Vector3(bx * 0.5, 0.15, bz * 0.5),
            new THREE.Vector3(bx, 0.45, bz),
          ]),
        ),
        track.mat(new THREE.LineBasicMaterial({ color: '#d7b26b', transparent: true, opacity: 0.32 })),
      )
      hubGroup.add(linkLine)

      bg.add(pedestal, rim, haloLight, miniGroup, hitDome)
      hubGroup.add(bg)
      interactiveMeshes.push(hitDome, pedestal)
      hubBeacons.push({ id: i + 1, group: bg, ringMat, haloLight, basePos })
    }

    // =========================================================================
    // WORLD B: DESTINO 1 — MEDELLÍN TERRACE, VALLEY SKYLINE & LEATHER SUITCASE
    // =========================================================================
    const dest1Group = new THREE.Group()
    dest1Group.visible = false
    scene.add(dest1Group)

    const d1Table = new THREE.Mesh(track.geo(new THREE.BoxGeometry(5.0, 0.2, 3.2)), woodMat)
    d1Table.position.y = -0.1
    d1Table.receiveShadow = true
    dest1Group.add(d1Table)

    // Distant Aburrá Valley mountains & warm Medellín night bokeh lights
    const mtnMat = track.mat(new THREE.MeshStandardMaterial({ color: '#1b1d30', roughness: 0.9 }))
    ;[
      [-4.8, 1.1, -6.5, 3.2, 2.4],
      [0.2, 1.3, -7.2, 4.4, 2.8],
      [4.8, 1.0, -6.2, 3.4, 2.2],
    ].forEach(([mx, my, mz, mr, mh]) => {
      const mtn = new THREE.Mesh(track.geo(new THREE.ConeGeometry(mr, mh, 6)), mtnMat)
      mtn.position.set(mx, my, mz)
      dest1Group.add(mtn)
    })
    const cityPos = new Float32Array(90 * 3)
    for (let i = 0; i < 90; i++) {
      cityPos[i * 3] = (Math.random() - 0.5) * 11
      cityPos[i * 3 + 1] = 0.25 + Math.random() * 0.9
      cityPos[i * 3 + 2] = -4.2 - Math.random() * 2.2
    }
    const cityGeo = track.geo(new THREE.BufferGeometry())
    cityGeo.setAttribute('position', new THREE.BufferAttribute(cityPos, 3))
    const cityPoints = new THREE.Points(
      cityGeo,
      track.mat(new THREE.PointsMaterial({ map: glowTex, color: '#ffc978', size: 0.16, transparent: true, opacity: 0.85, depthWrite: false })),
    )
    dest1Group.add(cityPoints)

    // Crafted suitcase
    const d1Base = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.85, 0.38, 1.22)), leatherMat)
    d1Base.position.set(0, 0.19, 0)
    const d1StrapA = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.11, 0.4, 1.25)), goldMat)
    d1StrapA.position.set(-0.55, 0.19, 0)
    const d1StrapB = d1StrapA.clone()
    d1StrapB.position.x = 0.55
    const d1Interior = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.72, 0.04, 1.08)), creamMat)
    d1Interior.position.set(0, 0.37, 0)

    const d1LidPivot = new THREE.Group()
    d1LidPivot.position.set(0, 0.38, -0.61)
    const d1LidMesh = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.85, 0.18, 1.22)), leatherMat)
    d1LidMesh.position.set(0, 0.09, 0.61)
    const d1LidTrim = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.88, 0.05, 1.25)), goldMat)
    d1LidTrim.position.set(0, 0.02, 0.61)
    const d1Handle = new THREE.Mesh(track.geo(new THREE.TorusGeometry(0.16, 0.025, 10, 20, Math.PI)), goldMat)
    d1Handle.position.set(0, 0.19, 0.61)
    d1LidPivot.add(d1LidMesh, d1LidTrim, d1Handle)
    d1LidPivot.rotation.x = -1.35

    const ticketPlane = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(1.65, 0.7)),
      track.mat(new THREE.MeshBasicMaterial({ map: ticketTex, side: THREE.DoubleSide })),
    )
    ticketPlane.position.set(0, 1.02, 0.12)
    ticketPlane.visible = false

    // Miniature white plane circling when suitcase packed
    const miniPlane = new THREE.Group()
    const planeBody = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.05, 0.35, 6, 12)), creamMat)
    planeBody.rotation.z = Math.PI / 2
    const planeWing = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.12, 0.02, 0.52)), creamMat)
    const planeTail = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.08, 0.12, 0.03)), goldMat)
    planeTail.position.set(-0.18, 0.06, 0)
    miniPlane.add(planeBody, planeWing, planeTail)
    miniPlane.visible = false
    dest1Group.add(d1Base, d1StrapA, d1StrapB, d1Interior, d1LidPivot, ticketPlane, miniPlane)

    // 5 Recognizable 3D Packable Objects
    const createPackObj = (id: string) => {
      const g = new THREE.Group()
      if (id === 'camara') {
        const body = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.32, 0.2, 0.16)), track.mat(new THREE.MeshStandardMaterial({ color: '#24262e', roughness: 0.4 })))
        const lens = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.075, 0.08, 0.12, 16)), goldMat)
        lens.rotation.x = Math.PI / 2
        lens.position.z = 0.11
        g.add(body, lens)
      } else if (id === 'ropa') {
        const f1 = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.34, 0.09, 0.28)), track.mat(new THREE.MeshStandardMaterial({ color: '#e6ccb8', roughness: 0.85 })))
        const f2 = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.32, 0.08, 0.26)), track.mat(new THREE.MeshStandardMaterial({ color: '#9c435a', roughness: 0.85 })))
        f2.position.y = 0.08
        g.add(f1, f2)
      } else if (id === 'gafas') {
        const lensMat = track.mat(new THREE.MeshStandardMaterial({ color: '#15171d', roughness: 0.15, metalness: 0.5 }))
        const l1 = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16)), lensMat)
        l1.rotation.x = Math.PI / 2
        l1.position.x = -0.1
        const l2 = l1.clone()
        l2.position.x = 0.1
        const bridge = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.24, 0.025, 0.03)), goldMat)
        g.add(l1, l2, bridge)
      } else if (id === 'perfume') {
        const bottle = new THREE.Mesh(
          track.geo(new THREE.BoxGeometry(0.18, 0.24, 0.14)),
          track.mat(new THREE.MeshPhysicalMaterial({ color: '#f5c77e', roughness: 0.12, transparent: true, opacity: 0.82 })),
        )
        const cap = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 12)), goldMat)
        cap.position.y = 0.15
        g.add(bottle, cap)
      } else {
        const pass = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.24, 0.05, 0.3)), track.mat(new THREE.MeshStandardMaterial({ color: '#792d47', roughness: 0.5 })))
        const emblem = new THREE.Mesh(track.geo(new THREE.TorusGeometry(0.05, 0.01, 8, 16)), goldMat)
        emblem.rotation.x = Math.PI / 2
        emblem.position.y = 0.03
        g.add(pass, emblem)
      }
      return g
    }

    const packItemSpecs = [
      { id: 'camara', home: new THREE.Vector3(-1.42, 0.14, 0.45), packed: new THREE.Vector3(-0.48, 0.42, 0.05) },
      { id: 'ropa', home: new THREE.Vector3(-1.32, 0.12, -0.45), packed: new THREE.Vector3(0.0, 0.41, 0.18) },
      { id: 'gafas', home: new THREE.Vector3(1.36, 0.12, 0.48), packed: new THREE.Vector3(0.48, 0.43, -0.15) },
      { id: 'perfume', home: new THREE.Vector3(1.42, 0.16, -0.35), packed: new THREE.Vector3(-0.36, 0.42, -0.22) },
      { id: 'accesorio', home: new THREE.Vector3(0.0, 0.1, 1.05), packed: new THREE.Vector3(0.32, 0.42, 0.22) },
    ]
    const packItemMeshes = packItemSpecs.map((spec) => {
      const m = createPackObj(spec.id)
      m.position.copy(spec.home)
      dest1Group.add(m)
      return { ...spec, mesh: m }
    })

    // =========================================================================
    // WORLD C: DESTINO 2 — COZY GEODESIC GLAMPING DOME (BED, STOVE, RATTAN LAMP)
    // =========================================================================
    const dest2Group = new THREE.Group()
    dest2Group.visible = false
    scene.add(dest2Group)

    const grassGround = new THREE.Mesh(
      track.geo(new THREE.CircleGeometry(9, 48)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#14261d', roughness: 0.95 })),
    )
    grassGround.rotation.x = -Math.PI / 2
    dest2Group.add(grassGround)

    // Raised wooden dome terrace & interior cozy elements
    const domeDeck = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(1.75, 1.85, 0.14, 36)), woodMat)
    domeDeck.position.set(-0.15, 0.07, -0.15)

    // Cozy bed with cream comforter, pillows & olive throw blanket (matches glamping_dome.jpg)
    const domeBed = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.05, 0.24, 1.32)), creamMat)
    domeBed.position.set(0.15, 0.26, -0.25)
    const oliveThrow = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(1.08, 0.07, 0.42)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#394f35', roughness: 0.9 })),
    )
    oliveThrow.position.set(0.15, 0.38, 0.18)
    const pillow1 = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.42, 0.12, 0.26)), creamMat)
    pillow1.position.set(-0.08, 0.42, -0.72)
    const pillow2 = pillow1.clone()
    pillow2.position.x = 0.38

    // Black wood stove + chimney pipe + glowing ember door on left inside dome
    const stoveBody = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(0.36, 0.42, 0.32)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#171920', roughness: 0.55 })),
    )
    stoveBody.position.set(-0.92, 0.35, -0.2)
    const stovePipe = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.055, 0.055, 1.25, 12)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#1c1e26', roughness: 0.5 })),
    )
    stovePipe.position.set(-0.92, 1.1, -0.2)
    const stoveGlow = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(0.16, 0.14)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#ff852b' })),
    )
    stoveGlow.position.set(-0.74, 0.35, -0.2)
    stoveGlow.rotation.y = Math.PI / 2

    // Woven rattan hanging pendant lamp at dome center
    const lampCord = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.01, 0.01, 0.52, 6)),
      darkWoodMat,
    )
    lampCord.position.set(-0.15, 1.5, -0.15)
    const lampShadeMat = track.mat(
      new THREE.MeshStandardMaterial({
        color: '#c98e4b',
        emissive: '#ffaa44',
        emissiveIntensity: 0.25,
        roughness: 0.72,
        side: THREE.DoubleSide,
      }),
    )
    const lampShade = new THREE.Mesh(
      track.geo(new THREE.ConeGeometry(0.26, 0.28, 12, 1, true)),
      lampShadeMat,
    )
    lampShade.position.set(-0.15, 1.2, -0.15)

    // Geodesic dome shell + framing struts
    const domeGlass = new THREE.Mesh(
      track.geo(new THREE.SphereGeometry(1.72, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2)),
      track.mat(
        new THREE.MeshPhysicalMaterial({
          color: '#d9ecff',
          roughness: 0.14,
          transparent: true,
          opacity: 0.2,
          side: THREE.DoubleSide,
        }),
      ),
    )
    domeGlass.position.set(-0.15, 0.14, -0.15)
    const domeStruts = new THREE.Mesh(
      track.geo(new THREE.IcosahedronGeometry(1.73, 1)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#b5935a', wireframe: true, transparent: true, opacity: 0.48 })),
    )
    domeStruts.position.set(-0.15, 0.14, -0.15)
    const domeLight = new THREE.PointLight('#ffbe6b', 0, 8, 1.3)
    domeLight.position.set(-0.15, 1.15, -0.15)

    dest2Group.add(
      domeDeck,
      domeBed,
      oliveThrow,
      pillow1,
      pillow2,
      stoveBody,
      stovePipe,
      stoveGlow,
      lampCord,
      lampShade,
      domeGlass,
      domeStruts,
      domeLight,
    )

    // Layered pine trees around forest clearing
    ;[
      [-3.1, -2.0, 1.55],
      [-2.3, -2.9, 1.85],
      [-0.4, -3.4, 2.0],
      [2.1, -2.7, 1.75],
      [3.1, -1.5, 1.35],
    ].forEach(([tx, tz, sc]) => {
      const trunk = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.09, 0.12, 0.7, 8)), darkWoodMat)
      trunk.position.set(tx, 0.35, tz)
      const c1 = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.62 * sc, 1.45 * sc, 10)), pineLeafMat)
      c1.position.set(tx, 0.7 + 0.65 * sc, tz)
      const c2 = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.45 * sc, 1.2 * sc, 10)), pineLeafMat)
      c2.position.set(tx, 0.7 + 1.25 * sc, tz)
      dest2Group.add(trunk, c1, c2)
    })

    // Warm string lights along wooden posts in front of forest
    for (let s = 0; s < 9; s++) {
      const sx = -2.6 + s * 0.65
      const sy = 1.9 - Math.sin((s / 8) * Math.PI) * 0.35
      const bulb = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(0.045, 8, 8)),
        track.mat(new THREE.MeshBasicMaterial({ color: '#ffd98a' })),
      )
      bulb.position.set(sx, sy, -2.1)
      dest2Group.add(bulb)
    }

    // Outdoor campfire in foreground right
    const campfirePos = new THREE.Vector3(1.55, 0.08, 1.05)
    const fireLogs = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 12)), darkWoodMat)
    fireLogs.position.copy(campfirePos)
    const fireFlame = new THREE.Mesh(
      track.geo(new THREE.ConeGeometry(0.16, 0.42, 12)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#ff963c', transparent: true, opacity: 0.92 })),
    )
    fireFlame.position.set(campfirePos.x, 0.3, campfirePos.z)
    const fireLight = new THREE.PointLight('#ff8f3a', 2.4, 6, 1.5)
    fireLight.position.set(campfirePos.x, 0.48, campfirePos.z)
    dest2Group.add(fireLogs, fireFlame, fireLight)

    // Constellation stars & line overhead (changes shape cleanly by constellation ID)
    const constPoints = [
      new THREE.Vector3(-1.3, 3.05, -3.5),
      new THREE.Vector3(-0.6, 3.4, -3.5),
      new THREE.Vector3(0.0, 2.95, -3.5),
      new THREE.Vector3(0.65, 3.4, -3.5),
      new THREE.Vector3(1.3, 3.05, -3.5),
      new THREE.Vector3(0.0, 2.25, -3.5),
      new THREE.Vector3(-1.3, 3.05, -3.5),
    ]
    const constLine = new THREE.Line(
      track.geo(new THREE.BufferGeometry().setFromPoints(constPoints)),
      track.mat(new THREE.LineBasicMaterial({ color: '#ffe29e', transparent: true, opacity: 0 })),
    )
    dest2Group.add(constLine)

    // =========================================================================
    // WORLD D: DESTINO 3 — LUXURY GLASS CABIN JACUZZI TERRACE (NO MORE SOUP!)
    // =========================================================================
    const dest3Group = new THREE.Group()
    dest3Group.visible = false
    scene.add(dest3Group)

    // Terrace lawn & warm stone/teak deck
    const terraceGrass = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(16, 12)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#1b2b1e', roughness: 0.95 })),
    )
    terraceGrass.rotation.x = -Math.PI / 2
    terraceGrass.position.y = -0.02
    const deckFloor = new THREE.Mesh(track.geo(new THREE.BoxGeometry(5.6, 0.14, 3.8)), darkWoodMat)
    deckFloor.position.set(0.6, 0.05, -0.4)
    deckFloor.receiveShadow = true
    dest3Group.add(terraceGrass, deckFloor)

    // Layered distant mountain ridges & warm hillside villa bokeh (matches jacuzzi_night.jpg)
    ;[
      { x: -3.2, z: -7.6, r: 4.8, h: 2.8, c: '#111626' },
      { x: -0.6, z: -8.6, r: 5.4, h: 3.3, c: '#171b2d' },
      { x: 2.6, z: -7.8, r: 4.4, h: 2.35, c: '#121728' },
    ].forEach((m) => {
      const mtn = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(m.r, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        track.mat(new THREE.MeshStandardMaterial({ color: m.c, roughness: 0.96 })),
      )
      mtn.scale.set(1.25, m.h / m.r, 0.72)
      mtn.position.set(m.x, 0, m.z)
      dest3Group.add(mtn)
    })
    // Distant twinkling hillside villa lights
    ;[
      [-3.5, 0.9, -4.8, '#ff784f'],
      [-2.1, 1.15, -5.2, '#ffd894'],
      [-1.1, 0.95, -4.9, '#ffb46e'],
      [-0.3, 1.32, -5.4, '#ff6f59'],
      [-4.2, 0.75, -4.4, '#ffe1a8'],
    ].forEach(([lx, ly, lz, lc]) => {
      const vl = new THREE.Sprite(
        track.mat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: lc as string,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      vl.position.set(lx as number, ly as number, lz as number)
      vl.scale.set(0.32, 0.32, 1)
      dest3Group.add(vl)
    })

    // Modern dark-framed glass cabin pavilion on back right with glowing sheer curtains & interior bed
    const cabinGroup = new THREE.Group()
    cabinGroup.position.set(2.15, 0.12, -1.6)
    const cabinRoom = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(2.7, 2.28, 2.15)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#2b1e1a', roughness: 0.75, side: THREE.BackSide })),
    )
    cabinRoom.position.y = 1.14
    const cabinBed = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.4, 0.34, 1.1)), creamMat)
    cabinBed.position.set(0, 0.2, 0.1)
    const cabinLight = new THREE.PointLight('#ffd296', 2.9, 6.8, 1.3)
    cabinLight.position.set(0, 1.45, 0.35)
    const cabinRoof = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(3.2, 0.14, 2.85)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#1b1c22', roughness: 0.6 })),
    )
    cabinRoof.position.set(-0.1, 2.3, 0.15)
    // Pergola rafters extending forward
    for (let p = -1; p <= 1; p++) {
      const beam = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.08, 0.08, 2.8)), darkWoodMat)
      beam.position.set(p * 1.15, 2.24, 0.35)
      cabinGroup.add(beam)
    }
    const cabinGlass = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(2.55, 2.12)),
      track.mat(new THREE.MeshPhysicalMaterial({ color: '#dff2ff', transparent: true, opacity: 0.16, roughness: 0.08 })),
    )
    cabinGlass.position.set(0, 1.12, 1.08)
    // Mullion frames
    ;[-1.26, 0, 1.26].forEach((mx) => {
      const mullion = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.06, 2.2, 0.06)), darkWoodMat)
      mullion.position.set(mx, 1.12, 1.08)
      cabinGroup.add(mullion)
    })
    // Sheer lit ivory curtains + warm glow halo
    const curtainMat = track.mat(
      new THREE.MeshStandardMaterial({ color: '#f9e8ca', emissive: '#e5b06e', emissiveIntensity: 0.42, roughness: 0.82 }),
    )
    const curtainL = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.18, 0.25, 2.02, 12)), curtainMat)
    curtainL.position.set(-0.78, 1.08, 0.92)
    const curtainR = curtainL.clone()
    curtainR.position.x = 0.78
    const cabinOrb = new THREE.Sprite(
      track.mat(new THREE.SpriteMaterial({ map: glowTex, color: '#fff1cc', transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    cabinOrb.position.set(-0.7, 2.48, 1.2)
    cabinOrb.scale.set(1.25, 1.25, 1)
    cabinGroup.add(cabinRoom, cabinBed, cabinLight, cabinRoof, cabinGlass, curtainL, curtainR, cabinOrb)
    dest3Group.add(cabinGroup)

    // Natural stone-rimmed glowing crystal cyan jacuzzi pool
    const jacCenter = new THREE.Vector3(0.48, 0.12, 0.35)
    const poolBasin = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(1.48, 1.42, 0.42, 32)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#0e3c4c', roughness: 0.35 })),
    )
    poolBasin.position.set(jacCenter.x, 0.21, jacCenter.z)

    // Rounded organic river boulders framing the spa rim (matches jacuzzi_night.jpg)
    const stoneTones = ['#5d616a', '#4f535d', '#686b73']
    const stoneMats = stoneTones.map((st) => track.mat(new THREE.MeshStandardMaterial({ color: st, roughness: 0.82 })))
    for (let r = 0; r < 18; r++) {
      const ang = (r / 18) * Math.PI * 2
      const rock = new THREE.Mesh(
        track.geo(new THREE.IcosahedronGeometry(0.22 + (r % 3) * 0.05, 1)),
        stoneMats[r % stoneMats.length],
      )
      rock.scale.set(1.32, 0.62, 1.04)
      rock.position.set(
        jacCenter.x + Math.cos(ang) * 1.5,
        0.33 + (r % 2) * 0.03,
        jacCenter.z + Math.sin(ang) * 1.38,
      )
      rock.rotation.set((r % 3) * 0.12, ang, 0.08)
      dest3Group.add(rock)
    }

    // Slatted wooden spa lounger at foreground right (matches jacuzzi_night.jpg)
    const loungerGroup = new THREE.Group()
    loungerGroup.position.set(2.1, 0.12, 1.45)
    loungerGroup.rotation.y = -0.58
    const loungerBase = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.68, 0.08, 1.1)), woodMat)
    loungerBase.position.y = 0.28
    const loungerBack = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.68, 0.58, 0.08)), woodMat)
    loungerBack.position.set(0, 0.52, -0.46)
    loungerBack.rotation.x = -0.35
    loungerGroup.add(loungerBase, loungerBack)
    dest3Group.add(loungerGroup)

    // Animated crystal cyan-blue water mesh with real vertex ripples
    const jacWaterGeo = track.geo(new THREE.CircleGeometry(1.4, 36, 0, Math.PI * 2))
    const jacWaterBasePos = Float32Array.from((jacWaterGeo.getAttribute('position') as THREE.BufferAttribute).array)
    const jacWater = new THREE.Mesh(
      jacWaterGeo,
      track.mat(
        new THREE.MeshPhysicalMaterial({
          color: '#2be4f7',
          emissive: '#0ea3c4',
          emissiveIntensity: 0.68,
          roughness: 0.08,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.9,
        }),
      ),
    )
    jacWater.rotation.x = -Math.PI / 2
    jacWater.position.set(jacCenter.x, 0.38, jacCenter.z)

    const jacPoolLight = new THREE.PointLight('#2ae5ff', 3.4, 5.2, 1.3)
    jacPoolLight.position.set(jacCenter.x, 0.55, jacCenter.z)
    dest3Group.add(poolBasin, jacWater, jacPoolLight)

    // Effervescent rising 3D spa bubbles
    const bubbleCount = 26
    const bubbles = Array.from({ length: bubbleCount }, (_, i) => {
      const b = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(0.032 + (i % 3) * 0.012, 8, 8)),
        track.mat(new THREE.MeshBasicMaterial({ color: '#d8fbff', transparent: true, opacity: 0.72 })),
      )
      dest3Group.add(b)
      return {
        mesh: b,
        ang: (i / bubbleCount) * Math.PI * 2,
        rad: 0.25 + ((i * 37) % 100) / 100,
        phase: (i / bubbleCount) * Math.PI * 2,
      }
    })

    // Live-edge wooden table on left foreground with metallic ice bucket & 2 crystal wine glasses
    const tableGroup = new THREE.Group()
    tableGroup.position.set(-1.38, 0.0, 0.85)
    const tableSlab = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.62, 0.58, 0.09, 9)), woodMat)
    tableSlab.position.y = 0.54
    tableSlab.scale.set(1.25, 1, 0.92)
    for (let l = 0; l < 3; l++) {
      const la = (l / 3) * Math.PI * 2
      const leg = new THREE.Mesh(
        track.geo(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 6)),
        track.mat(new THREE.MeshStandardMaterial({ color: '#1b1c22', metalness: 0.8 })),
      )
      leg.position.set(Math.cos(la) * 0.36, 0.27, Math.sin(la) * 0.28)
      tableGroup.add(leg)
    }
    // Ice bucket + bottle
    const iceBucket = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.14, 0.11, 0.22, 16)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#e6c9ba', roughness: 0.2, metalness: 0.88 })),
    )
    iceBucket.position.set(-0.18, 0.69, -0.05)
    const wineBottle = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.035, 0.045, 0.26, 12)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#243c24', roughness: 0.2 })),
    )
    wineBottle.position.set(-0.14, 0.78, -0.05)
    wineBottle.rotation.z = -0.35
    tableGroup.add(tableSlab, iceBucket, wineBottle)

    // Two crystal wine glasses
    const glassMat = track.mat(
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.55 }),
    )
    ;[
      [0.14, 0.12],
      [0.34, -0.08],
    ].forEach(([gx, gz]) => {
      const stem = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.01, 0.035, 0.11, 10)), glassMat)
      stem.position.set(gx, 0.64, gz)
      const bowl = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.055, 0.02, 0.1, 12)), glassMat)
      bowl.position.set(gx, 0.74, gz)
      tableGroup.add(stem, bowl)
    })
    dest3Group.add(tableGroup)

    // Soft warm steam wisps above pool
    const steamCount = 34
    const steamGeo = track.geo(new THREE.BufferGeometry())
    const steamPos = new Float32Array(steamCount * 3)
    const steamSeeds = Array.from({ length: steamCount }, (_, i) => ({
      ang: Math.random() * Math.PI * 2,
      rad: Math.random() * 1.15,
      age: (i / steamCount) * 2.2,
    }))
    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3))
    const steamPoints = new THREE.Points(
      steamGeo,
      track.mat(new THREE.PointsMaterial({ map: glowTex, color: '#e6f9ff', size: 0.28, transparent: true, opacity: 0.24, depthWrite: false })),
    )
    dest3Group.add(steamPoints)

    // =========================================================================
    // WORLD E: DESTINO 4 — TROPICAL COVE BEACH (MORNING / SUNSET / NIGHT)
    // =========================================================================
    const dest4Group = new THREE.Group()
    dest4Group.visible = false
    scene.add(dest4Group)

    const beachSkyBackdrop = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(60, 26)),
      track.mat(new THREE.MeshBasicMaterial({ map: skySunsetTex })),
    )
    beachSkyBackdrop.position.set(0, 7.5, -14.5)
    dest4Group.add(beachSkyBackdrop)

    // Gently sloped golden sandy beach bay (clamped 0..1 -> zero NaN, zero ocean z-fighting!)
    const sandGeo = track.geo(new THREE.PlaneGeometry(54, 9.5, 42, 16))
    const sPos = sandGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < sPos.count; i++) {
      const sx = sPos.getX(i)
      const sy = sPos.getY(i) // maps along -z after rotation -PI/2
      const curve = Math.sin(sx * 0.22) * 0.3 + Math.min(2.2, sx * sx * 0.008)
      const shoreT = Math.min(1, Math.max(0, (sy + 4.75 + curve) / 9.5))
      const elev = Math.pow(1 - shoreT, 1.35) * 0.52 - 0.14
      sPos.setZ(i, elev)
    }
    sandGeo.computeVertexNormals()
    const sandMesh = new THREE.Mesh(
      sandGeo,
      track.mat(new THREE.MeshStandardMaterial({ color: '#e6c592', roughness: 0.88 })),
    )
    sandMesh.rotation.x = -Math.PI / 2
    sandMesh.position.set(0, 0.05, 3.6)

    // Distant tropical volcanic island silhouette on horizon (matches beach_sunset.jpg)
    const islandMat = track.mat(new THREE.MeshStandardMaterial({ color: '#2b2436', roughness: 0.95 }))
    ;[
      { x: 3.4, z: -12.6, rx: 4.5, ry: 0.65 },
      { x: 6.2, z: -12.8, rx: 3.6, ry: 0.45 },
    ].forEach((isl) => {
      const islMesh = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
        islandMat,
      )
      islMesh.scale.set(isl.rx, isl.ry, 0.6)
      islMesh.position.set(isl.x, -0.02, isl.z)
      dest4Group.add(islMesh)
    })

    // Animated wave ocean mesh kept behind & below shoreline slope
    const oceanGeo = track.geo(new THREE.PlaneGeometry(58, 16, 44, 22))
    const oceanBasePos = Float32Array.from((oceanGeo.getAttribute('position') as THREE.BufferAttribute).array)
    const oceanMat = track.mat(
      new THREE.MeshPhysicalMaterial({
        color: '#1b819e',
        roughness: 0.12,
        metalness: 0.28,
        clearcoat: 1.0,
      }),
    )
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat)
    oceanMesh.rotation.x = -Math.PI / 2
    oceanMesh.position.set(0, 0.01, -6.5)

    // Lapping sea foam ribbon hugging shoreline
    const foamMesh = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(52, 0.36)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#fff9ed', transparent: true, opacity: 0.62 })),
    )
    foamMesh.rotation.x = -Math.PI / 2
    foamMesh.position.set(0, 0.07, 0.3)

    const beachOrb = new THREE.Mesh(
      track.geo(new THREE.SphereGeometry(1.25, 28, 28)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#ffcb6b' })),
    )
    beachOrb.position.set(0, 2.35, -13.3)

    // Shimmering golden reflection path on water
    const sunSparkleSprite = new THREE.Sprite(
      track.mat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffd285',
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    sunSparkleSprite.position.set(0, 0.36, -6.5)
    sunSparkleSprite.scale.set(3.8, 1.8, 1)

    // Woven picnic beach blanket + basket + warm sand lantern on left sand
    const blanket = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(1.45, 0.04, 1.0)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#f7ece0', roughness: 0.9 })),
    )
    blanket.position.set(-1.15, 0.24, 2.25)
    blanket.rotation.set(-0.04, 0.24, 0.02)
    const beachBasket = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.18, 0.15, 0.22, 12)), leatherMat)
    beachBasket.position.set(-1.45, 0.36, 2.15)
    const beachLantern = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.08, 0.09, 0.22, 12)),
      track.mat(new THREE.MeshBasicMaterial({ color: '#ffe09b' })),
    )
    beachLantern.position.set(-0.48, 0.35, 2.05)
    dest4Group.add(sandMesh, oceanMesh, foamMesh, beachOrb, sunSparkleSprite, blanket, beachBasket, beachLantern)

    // 4 curved leaning coconut palms seated naturally along left & right sandy shore
    const palms = [
      createCurvedPalm(track, -2.55, 1.35, 0.5, 1.18),
      createCurvedPalm(track, -3.45, 0.45, 0.36, 0.95),
      createCurvedPalm(track, 2.55, 1.2, -0.46, 1.12),
      createCurvedPalm(track, 3.35, 0.3, -0.32, 0.88),
    ]
    palms.forEach((p) => {
      p.position.y = 0.12
      dest4Group.add(p)
    })

    // =========================================================================
    // WORLD F: DESTINO 5 — WARM CHAPEL + SEASIDE SUNSET PROMISE (COUPLE)
    // =========================================================================
    const dest5Church = new THREE.Group()
    dest5Church.visible = false
    scene.add(dest5Church)

    const churchFloor = new THREE.Mesh(track.geo(new THREE.PlaneGeometry(18, 16)), creamMat)
    churchFloor.rotation.x = -Math.PI / 2
    const churchCarpet = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(1.45, 8.2)),
      track.mat(new THREE.MeshStandardMaterial({ color: '#6b1d33', roughness: 0.88 })),
    )
    churchCarpet.rotation.x = -Math.PI / 2
    churchCarpet.position.set(0, 0.015, 0.8)

    const chapelWallMat = track.mat(new THREE.MeshStandardMaterial({ color: '#efe3d0', roughness: 0.85 }))
    const churchBack = new THREE.Mesh(track.geo(new THREE.BoxGeometry(16, 7.6, 0.3)), chapelWallMat)
    churchBack.position.set(0, 3.6, -3.1)
    const churchLeft = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.3, 7.6, 12)), chapelWallMat)
    churchLeft.position.set(-5.8, 3.6, 2.2)
    const churchRight = churchLeft.clone()
    churchRight.position.x = 5.8
    dest5Church.add(churchLeft, churchRight)
    // Warm timber arch ribs framing sanctuary wall
    ;[-3.4, 3.4].forEach((px) => {
      const col = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.18, 0.2, 5.8, 12)), woodMat)
      col.position.set(px, 2.9, -2.85)
      dest5Church.add(col)
    })

    // Three arched stained-glass sanctuary windows with gold filigree frame
    ;[-1.75, 0, 1.75].forEach((wx, idx) => {
      const winH = idx === 1 ? 2.15 : 1.65
      const winR = idx === 1 ? 0.56 : 0.4
      const winMat = track.mat(
        new THREE.MeshBasicMaterial({ color: idx === 1 ? '#ffe8ad' : '#ffd8a2' }),
      )
      const pane = new THREE.Mesh(track.geo(new THREE.BoxGeometry(winR * 2, winH, 0.08)), winMat)
      pane.position.set(wx, 2.35, -2.92)
      const cap = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(winR, winR, 0.08, 20)), winMat)
      cap.rotation.x = Math.PI / 2
      cap.position.set(wx, 2.35 + winH * 0.5, -2.92)
      const mullV = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.05, winH + winR * 0.7, 0.11)), goldMat)
      mullV.position.set(wx, 2.45, -2.9)
      const mullH = new THREE.Mesh(track.geo(new THREE.BoxGeometry(winR * 2, 0.05, 0.11)), goldMat)
      mullH.position.set(wx, 2.45, -2.9)
      dest5Church.add(pane, cap, mullV, mullH)
    })

    // Golden sanctuary cross centered cleanly below main arch
    const crossV = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.12, 0.96, 0.08)), goldMat)
    crossV.position.set(0, 2.15, -2.55)
    const crossH = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.56, 0.11, 0.08)), goldMat)
    crossH.position.set(0, 2.34, -2.55)
    dest5Church.add(churchCarpet, crossV, crossH)

    // Profiled wooden chapel pews (seat + angled backrest + side ends)
    for (let r = 0; r < 2; r++) {
      ;[-1.85, 1.85].forEach((px) => {
        const pewGrp = new THREE.Group()
        pewGrp.position.set(px, 0, 0.15 + r * 1.15)
        const seat = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.5, 0.1, 0.48)), woodMat)
        seat.position.y = 0.36
        const back = new THREE.Mesh(track.geo(new THREE.BoxGeometry(1.5, 0.52, 0.09)), woodMat)
        back.position.set(0, 0.62, 0.2)
        back.rotation.x = 0.12
        const sideL = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.09, 0.85, 0.54)), darkWoodMat)
        sideL.position.set(-0.75, 0.42, 0.03)
        const sideR = sideL.clone()
        sideR.position.x = 0.75
        pewGrp.add(seat, back, sideL, sideR)
        dest5Church.add(pewGrp)
      })
    }

    // Carved altar + linen cloth + golden chalice + brass pillar candles + floral cluster + clasping hands
    const altar = new THREE.Mesh(track.geo(new THREE.BoxGeometry(2.4, 0.92, 0.95)), woodMat)
    altar.position.set(0, 0.46, -1.25)
    const altarCloth = new THREE.Mesh(track.geo(new THREE.BoxGeometry(2.46, 0.14, 0.98)), creamMat)
    altarCloth.position.set(0, 0.9, -1.25)
    ;[-0.92, 0.92].forEach((cx) => {
      const brass = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.09, 0.12, 0.08, 14)), goldMat)
      brass.position.set(cx, 1.0, -1.25)
      const candle = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.045, 0.055, 0.36, 12)), creamMat)
      candle.position.set(cx, 1.18, -1.25)
      const flame = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(0.04, 10, 10)),
        track.mat(new THREE.MeshBasicMaterial({ color: '#ffc259' })),
      )
      flame.scale.set(0.75, 1.4, 0.75)
      flame.position.set(cx, 1.4, -1.25)
      const glow = new THREE.Sprite(
        track.mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffd98c', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })),
      )
      glow.position.set(cx, 1.42, -1.25)
      glow.scale.set(0.65, 0.65, 1)
      dest5Church.add(brass, candle, flame, glow)
    })

    // Sculpted praying / held hands centered cleanly above altar with soft halo
    const skinMat = track.mat(new THREE.MeshStandardMaterial({ color: '#d7a88a', roughness: 0.48 }))
    const handsGroup = new THREE.Group()
    handsGroup.position.set(0, 1.48, -0.5)
    const forearmL = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.085, 0.38, 10, 14)), skinMat)
    forearmL.position.set(-0.24, -0.05, 0)
    forearmL.rotation.z = -0.82
    const forearmR = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.085, 0.38, 10, 14)), skinMat)
    forearmR.position.set(0.24, -0.05, 0)
    forearmR.rotation.z = 0.82
    const clasp = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.14, 14, 14)), skinMat)
    clasp.scale.set(1.25, 0.9, 0.9)
    clasp.position.set(0, 0.14, 0)
    const handsHalo = new THREE.Sprite(
      track.mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe3a8', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    handsHalo.position.set(0, 0.16, -0.05)
    handsHalo.scale.set(1.5, 1.5, 1)
    handsGroup.add(forearmL, forearmR, clasp, handsHalo)
    dest5Church.add(churchFloor, churchBack, altar, altarCloth, handsGroup)

    // Scene 2: Seaside Promise & Wedding Ceremony (matches seaside_promise.jpg)
    const dest5Wedding = new THREE.Group()
    dest5Wedding.visible = false
    scene.add(dest5Wedding)

    const wedSky = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(60, 26)),
      track.mat(new THREE.MeshBasicMaterial({ map: skyWedTex })),
    )
    wedSky.position.set(0, 7.5, -14.5)

    const wedSandGeo = track.geo(new THREE.PlaneGeometry(54, 9.5, 24, 12))
    const wsPos = wedSandGeo.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < wsPos.count; i++) {
      const sy = wsPos.getY(i)
      const t = Math.min(1, Math.max(0, (sy + 4.75) / 9.5))
      wsPos.setZ(i, (1 - t) * 0.25)
    }
    wedSandGeo.computeVertexNormals()
    const wedSand = new THREE.Mesh(
      wedSandGeo,
      track.mat(new THREE.MeshStandardMaterial({ color: '#eedbc0', roughness: 0.84 })),
    )
    wedSand.rotation.x = -Math.PI / 2
    wedSand.position.set(0, 0.04, 2.4)

    const wedSea = new THREE.Mesh(
      track.geo(new THREE.PlaneGeometry(58, 16, 24, 14)),
      track.mat(new THREE.MeshPhysicalMaterial({ color: '#3385a6', roughness: 0.14, metalness: 0.25, clearcoat: 1.0 })),
    )
    wedSea.rotation.x = -Math.PI / 2
    wedSea.position.set(0, -0.03, -6.5)

    // Shimmering sunset light on ocean waves
    const wedGlow = new THREE.Sprite(
      track.mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffdfa0', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    wedGlow.position.set(0, 0.35, -7.2)
    wedGlow.scale.set(4.5, 1.5, 1)

    const aisleRunner = new THREE.Mesh(track.geo(new THREE.PlaneGeometry(1.18, 4.6)), creamMat)
    aisleRunner.rotation.x = -Math.PI / 2
    aisleRunner.position.set(0, 0.14, 0.5)
    aisleRunner.rotation.y = 0

    // Ornate champagne-gold arch draped with chiffon + blush/ivory roses garland
    const archLeft = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.055, 0.065, 2.2, 12)), goldMat)
    archLeft.position.set(-1.18, 1.15, -1.65)
    const archRight = archLeft.clone()
    archRight.position.x = 1.18
    const archTop = new THREE.Mesh(track.geo(new THREE.TorusGeometry(1.18, 0.065, 12, 32, Math.PI)), goldMat)
    archTop.position.set(0, 2.25, -1.65)
    const archDrapeMat = track.mat(new THREE.MeshStandardMaterial({ color: '#fffbf4', roughness: 0.78, transparent: true, opacity: 0.9 }))
    const drapeL = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.24, 1.85, 10)), archDrapeMat)
    drapeL.position.set(-1.08, 1.32, -1.62)
    const drapeR = drapeL.clone()
    drapeR.position.x = 1.08

    // Floral clusters on arch crown & pillars
    const blushBloomMat = track.mat(new THREE.MeshStandardMaterial({ color: '#f3b7c6', roughness: 0.72 }))
    const ivoryBloomMat = track.mat(new THREE.MeshStandardMaterial({ color: '#fff4ec', roughness: 0.7 }))
    const foliageMat = track.mat(new THREE.MeshStandardMaterial({ color: '#4d7a5b', roughness: 0.8 }))
    for (let f = 0; f < 13; f++) {
      const a = 0.18 + (f / 12) * (Math.PI - 0.36)
      const fx = Math.cos(a) * 1.18
      const fy = 2.25 + Math.sin(a) * 1.18
      const leaf = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.14, 8, 8)), foliageMat)
      leaf.scale.set(1.2, 0.85, 0.85)
      leaf.position.set(fx, fy, -1.65)
      const rose = new THREE.Mesh(
        track.geo(new THREE.SphereGeometry(0.11 + (f % 2) * 0.03, 10, 10)),
        f % 2 === 0 ? blushBloomMat : ivoryBloomMat,
      )
      rose.position.set(fx * 0.96, fy + 0.02, -1.56)
      dest5Wedding.add(leaf, rose)
    }

    // Graceful groom & bride silhouette holding hands gazing toward the sunset ocean (matches seaside_promise.jpg)
    const groomMat = track.mat(new THREE.MeshStandardMaterial({ color: '#3b4554', roughness: 0.65 }))
    const shirtMat = track.mat(new THREE.MeshStandardMaterial({ color: '#f7f8fa', roughness: 0.7 }))
    const brideMat = track.mat(new THREE.MeshStandardMaterial({ color: '#fff8f2', roughness: 0.62 }))
    const darkHairMat = track.mat(new THREE.MeshStandardMaterial({ color: '#21181c', roughness: 0.78 }))
    const coupleGroup = new THREE.Group()
    coupleGroup.position.set(0, 0.14, -0.95)
    // Groom (left)
    const gLegs = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.11, 0.1, 0.56, 12)), groomMat)
    gLegs.position.set(-0.22, 0.28, 0)
    const gTorso = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.135, 0.34, 8, 14)), shirtMat)
    gTorso.position.set(-0.22, 0.74, 0)
    const gJacket = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.15, 0.14, 0.42, 12)), groomMat)
    gJacket.position.set(-0.22, 0.74, 0)
    const gHead = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.105, 14, 14)), darkHairMat)
    gHead.position.set(-0.22, 1.12, 0)
    // Bride (right, flowing mermaid/A-line dress + long hair silhouette)
    const bSkirt = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.28, 0.74, 18)), brideMat)
    bSkirt.position.set(0.22, 0.37, 0)
    const bBodice = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.105, 0.24, 8, 14)), brideMat)
    bBodice.position.set(0.22, 0.78, 0)
    const bHead = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.098, 14, 14)), darkHairMat)
    bHead.position.set(0.22, 1.05, 0)
    const bHairTrail = new THREE.Mesh(track.geo(new THREE.ConeGeometry(0.1, 0.28, 10)), darkHairMat)
    bHairTrail.position.set(0.24, 0.94, -0.05)
    // Joined hands between them
    const armL = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.036, 0.2, 6, 10)), skinMat)
    armL.rotation.z = -1.05
    armL.position.set(-0.08, 0.68, 0.05)
    const armR = new THREE.Mesh(track.geo(new THREE.CapsuleGeometry(0.032, 0.2, 6, 10)), skinMat)
    armR.rotation.z = 1.05
    armR.position.set(0.08, 0.68, 0.05)
    coupleGroup.add(gLegs, gTorso, gJacket, gHead, bSkirt, bBodice, bHead, bHairTrail, armL, armR)

    dest5Wedding.add(wedSky, wedSand, wedSea, wedGlow, aisleRunner, archLeft, archRight, archTop, drapeL, drapeR, coupleGroup)

    // Blush & white ceremony flower bowls alongside aisle
    for (let r = 0; r < 3; r++) {
      ;[-1.08, 1.08].forEach((cx) => {
        const bowl = new THREE.Mesh(track.geo(new THREE.CylinderGeometry(0.15, 0.11, 0.2, 10)), creamMat)
        bowl.position.set(cx, 0.22, -0.55 + r * 0.95)
        const bloom = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.18, 10, 10)), blushBloomMat)
        bloom.position.set(cx, 0.37, -0.55 + r * 0.95)
        dest5Wedding.add(bowl, bloom)
      })
    }

    // === RAYCASTER ===
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerMove = (e: PointerEvent) => {
      if (stateRef.current.mode !== 'overview' && stateRef.current.mode !== 'finale') {
        renderer.domElement.style.cursor = 'default'
        return
      }
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (stateRef.current.mode !== 'overview' && stateRef.current.mode !== 'finale') return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      if (hits.length > 0) {
        const ud = hits[0].object.userData
        if (typeof ud?.destId === 'number') {
          onSelectRef.current(ud.destId)
        } else if (ud?.isChest && onChestRef.current) {
          onChestRef.current()
        }
      }
    }

    renderer.domElement.style.touchAction = 'pan-y'
    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)

    // Responsive ResizeObserver
    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 420
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 1.05 ? 60 : 46
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)
    handleResize()

    // Animation loop
    let rafId = 0
    const clock = new THREE.Clock()
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()
    const targetBg = new THREE.Color()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()
      const { mode: curMode, progress: p } = stateRef.current
      const isPortrait = camera.aspect < 1.05

      const showHub = curMode === 'intro' || curMode === 'overview' || curMode === 'finale'
      hubGroup.visible = showHub
      dest1Group.visible = curMode === 'dest1'
      dest2Group.visible = curMode === 'dest2'
      dest3Group.visible = curMode === 'dest3'
      dest4Group.visible = curMode === 'dest4'
      dest5Church.visible = curMode === 'dest5' && !p.churchWeddingStage
      dest5Wedding.visible = curMode === 'dest5' && p.churchWeddingStage

      if (showHub) {
        targetBg.set('#070a1c')
        fog.density = 0.012
        starMat.opacity = 0.95
        ambientLight.intensity = 0.9
        sunLight.color.set('#ffe4ba')
        sunLight.intensity = 1.65

        spiralGalaxy.rotation.y += dt * 0.055
        astroRing2.rotation.z += dt * 0.09
        starField.rotation.y += dt * 0.012

        // Chest opens progressively with explored worlds and opens wide in finale
        const openRatio = curMode === 'finale' ? 1 : Math.min(0.45, p.exploredIds.length * 0.08)
        const targetChestLid = -openRatio * 1.1
        chestLidPivot.rotation.x += (targetChestLid - chestLidPivot.rotation.x) * 0.07
        chestInnerLight.intensity = 1.6 + openRatio * 3.2 + Math.sin(elapsed * 3) * 0.3
        chestGlowSprite.material.opacity = 0.35 + openRatio * 0.55

        finaleTagMesh.visible = curMode === 'finale'
        hubChest.rotation.y = Math.sin(elapsed * 0.35) * 0.14

        hubBeacons.forEach((b) => {
          const explored = p.exploredIds.includes(b.id)
          b.group.position.y = b.basePos.y + Math.sin(elapsed * 1.4 + b.id) * 0.09
          b.ringMat.emissiveIntensity = explored || curMode === 'finale' ? 1.3 : 0.45
          b.haloLight.intensity = explored ? 1.35 : 0.55
        })
        desiredCamPos.set(
          Math.sin(elapsed * 0.18) * (isPortrait ? 0.25 : 0.45),
          isPortrait ? 5.15 : 3.78,
          isPortrait ? 11.4 : 7.45,
        )
        desiredLook.set(0, isPortrait ? 0.55 : 0.7, 0)
      } else if (curMode === 'dest1') {
        targetBg.set('#1a1526')
        fog.density = 0.018
        starMat.opacity = 0.45
        ambientLight.intensity = 1.05
        const packedCount = p.medellinItems.length
        const isClosed = packedCount >= 3
        d1LidPivot.rotation.x += ((isClosed ? 0.0 : -1.35) - d1LidPivot.rotation.x) * 0.08
        ticketPlane.visible = isClosed
        ticketPlane.position.y = 1.02 + Math.sin(elapsed * 2) * 0.03

        miniPlane.visible = isClosed
        if (isClosed) {
          const pa = elapsed * 0.9
          miniPlane.position.set(Math.cos(pa) * 2.1, 1.55 + Math.sin(elapsed * 2) * 0.08, Math.sin(pa) * 1.4 - 0.5)
          miniPlane.rotation.y = -pa + Math.PI / 2
        }

        packItemMeshes.forEach((item) => {
          const isPacked = p.medellinItems.includes(item.id)
          const target = isPacked ? item.packed : item.home
          item.mesh.position.lerp(target, 0.12)
          item.mesh.visible = !isClosed || !isPacked
        })

        desiredCamPos.set(
          Math.sin(elapsed * 0.2) * (isPortrait ? 0.18 : 0.3),
          isPortrait ? 2.65 : 2.25,
          isPortrait ? 5.45 : 3.8,
        )
        desiredLook.set(0, isPortrait ? 0.48 : 0.52, -0.2)
      } else if (curMode === 'dest2') {
        targetBg.set('#080d1d')
        fog.density = 0.014
        starMat.opacity = 0.95
        domeLight.intensity = p.glampingLightsOn ? 4.2 : 0.55
        lampShadeMat.emissiveIntensity = p.glampingLightsOn ? 1.15 : 0.25
        ambientLight.intensity = p.glampingLightsOn ? 0.95 : 0.52
        fireFlame.scale.setScalar(0.92 + Math.sin(elapsed * 12) * 0.12)
        fireLight.intensity = 2.4 + Math.cos(elapsed * 11) * 0.35
        const lineMat = constLine.material as THREE.LineBasicMaterial
        lineMat.opacity += ((p.glampingConstellation ? 0.94 : 0.0) - lineMat.opacity) * 0.08

        desiredCamPos.set(
          Math.sin(elapsed * 0.16) * (isPortrait ? 0.22 : 0.45),
          isPortrait ? 2.45 : 1.95,
          isPortrait ? 7.45 : 5.15,
        )
        desiredLook.set(0, 1.05, -0.45)
      } else if (curMode === 'dest3') {
        fog.density = 0.015
        if (p.jacuzziMood === 'sunset') {
          targetBg.set('#4c263b')
          starMat.opacity = 0.3
          sunLight.color.set('#ff9d6e')
          sunLight.intensity = 1.65
        } else if (p.jacuzziMood === 'night') {
          targetBg.set('#0e1326')
          starMat.opacity = 0.78
          sunLight.color.set('#a8bfff')
          sunLight.intensity = 0.92
        } else {
          targetBg.set('#060917')
          starMat.opacity = 1.0
          sunLight.color.set('#f5d694')
          sunLight.intensity = 0.85
        }
        // Rippling crystal cyan jacuzzi surface
        const jPosAttr = jacWaterGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < jPosAttr.count; i++) {
          const bx = jacWaterBasePos[i * 3]
          const by = jacWaterBasePos[i * 3 + 1]
          const r = Math.hypot(bx, by)
          jPosAttr.setZ(i, Math.sin(r * 6 - elapsed * 3.4) * 0.014)
        }
        jPosAttr.needsUpdate = true
        jacWaterGeo.computeVertexNormals()

        bubbles.forEach((b) => {
          const yCycle = ((elapsed * 0.55 + b.phase) % 1)
          b.mesh.position.set(
            jacCenter.x + Math.cos(b.ang + elapsed * 0.4) * b.rad,
            0.22 + yCycle * 0.22,
            jacCenter.z + Math.sin(b.ang + elapsed * 0.4) * b.rad,
          )
        })

        const sAttr = steamGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < steamCount; i++) {
          const st = steamSeeds[i]
          st.age = (st.age + dt * 0.6) % 2.2
          const norm = st.age / 2.2
          sAttr.setXYZ(
            i,
            jacCenter.x + Math.cos(st.ang + elapsed * 0.4) * st.rad,
            0.48 + norm * 1.1,
            jacCenter.z + Math.sin(st.ang + elapsed * 0.4) * st.rad,
          )
        }
        sAttr.needsUpdate = true
        desiredCamPos.set(
          Math.sin(elapsed * 0.16) * (isPortrait ? 0.2 : 0.35) - (isPortrait ? 0.1 : 0.15),
          isPortrait ? 2.75 : 2.25,
          isPortrait ? 7.5 : 4.7,
        )
        desiredLook.set(isPortrait ? 0.1 : 0.25, 0.72, -0.3)
      } else if (curMode === 'dest4') {
        fog.density = 0.008
        const skyMat = beachSkyBackdrop.material as THREE.MeshBasicMaterial
        if (p.beachTime === 'morning') {
          targetBg.set('#68bce3')
          if (skyMat.map !== skyMorningTex) {
            skyMat.map = skyMorningTex
            skyMat.needsUpdate = true
          }
          starMat.opacity = 0.0
          beachOrb.position.set(2.2, 4.2, -13.2)
          ;(beachOrb.material as THREE.MeshBasicMaterial).color.set('#fff6cc')
          sunSparkleSprite.material.opacity = 0.45
          sunLight.color.set('#fff8e3')
          sunLight.intensity = 2.05
        } else if (p.beachTime === 'sunset') {
          targetBg.set('#7a324e')
          if (skyMat.map !== skySunsetTex) {
            skyMat.map = skySunsetTex
            skyMat.needsUpdate = true
          }
          starMat.opacity = 0.22
          beachOrb.position.set(0, 1.55, -13.2)
          ;(beachOrb.material as THREE.MeshBasicMaterial).color.set('#ffba66')
          sunSparkleSprite.material.opacity = 0.75
          sunLight.color.set('#ffaa6e')
          sunLight.intensity = 1.6
        } else {
          targetBg.set('#080d22')
          if (skyMat.map !== skyNightTex) {
            skyMat.map = skyNightTex
            skyMat.needsUpdate = true
          }
          starMat.opacity = 0.95
          beachOrb.position.set(-1.8, 3.6, -13.2)
          ;(beachOrb.material as THREE.MeshBasicMaterial).color.set('#f4f7ff')
          sunSparkleSprite.material.opacity = 0.22
          sunLight.color.set('#8fb0eb')
          sunLight.intensity = 0.85
        }

        // Animated ocean wave geometry & gentle swaying palm crowns
        const oAttr = oceanGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < oAttr.count; i++) {
          const bx = oceanBasePos[i * 3]
          const by = oceanBasePos[i * 3 + 1]
          oAttr.setZ(i, Math.sin(bx * 0.7 + elapsed * 1.8) * 0.055 + Math.cos(by * 1.1 + elapsed * 1.4) * 0.045)
        }
        oAttr.needsUpdate = true
        oceanGeo.computeVertexNormals()
        foamMesh.position.z = 0.3 + Math.sin(elapsed * 1.6) * 0.2

        palms.forEach((pl, idx) => {
          const crown = pl.userData.crown as THREE.Group | undefined
          if (crown) crown.rotation.z = Math.sin(elapsed * 1.1 + idx) * 0.045
        })

        desiredCamPos.set(
          Math.sin(elapsed * 0.14) * (isPortrait ? 0.2 : 0.35),
          isPortrait ? 2.75 : 2.35,
          isPortrait ? 9.4 : 6.25,
        )
        desiredLook.set(0, isPortrait ? 1.55 : 1.45, -3.5)
      } else {
        fog.density = 0.01
        if (!p.churchWeddingStage) {
          targetBg.set('#281e1a')
          starMat.opacity = 0.0
          ambientLight.intensity = 1.15
          sunLight.color.set('#ffe4b4')
          sunLight.intensity = 1.65
          desiredCamPos.set(
            Math.sin(elapsed * 0.15) * (isPortrait ? 0.16 : 0.25),
            isPortrait ? 2.5 : 2.15,
            isPortrait ? 8.35 : 5.85,
          )
          desiredLook.set(0, 1.75, -1.2)
        } else {
          targetBg.set('#6e4858')
          starMat.opacity = 0.28
          ambientLight.intensity = 1.12
          sunLight.color.set('#ffcf96')
          sunLight.intensity = 1.78
          coupleGroup.position.y = 0.14 + Math.sin(elapsed * 1.8) * 0.008
          desiredCamPos.set(
            Math.sin(elapsed * 0.12) * (isPortrait ? 0.16 : 0.25),
            isPortrait ? 2.35 : 1.95,
            isPortrait ? 8.55 : 5.95,
          )
          desiredLook.set(0, 1.55, -2.2)
        }
      }

      bgColor.lerp(targetBg, 0.06)
      scene.background = bgColor
      fog.color.copy(bgColor)

      camera.position.lerp(desiredCamPos, 0.055)
      lookTarget.lerp(desiredLook, 0.06)
      camera.lookAt(lookTarget)

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#090C1E] text-center text-[#FFF8F0]">
        <p className="font-display text-lg">Los lugares donde quiero perderme contigo ❤️</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Universo 3D con cofre central y cinco destinos soñados"
    />
  )
}
