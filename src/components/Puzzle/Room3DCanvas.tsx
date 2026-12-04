import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Day6Song } from '../../data/day6Songs'
import type { TurntablePhase } from './VintageTurntable'

interface Room3DCanvasProps {
  songs: Day6Song[]
  mode: 'intro' | 'room' | 'finale'
  currentSongId: number | null
  heardIds: number[]
  turntablePhase: TurntablePhase
  progressPct: number
  onSelectSong?: (song: Day6Song) => void
}

function createWoodTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = streakHex
    ctx.globalAlpha = 0.08 + Math.random() * 0.12
    ctx.lineWidth = 1 + Math.random() * 3
    ctx.beginPath()
    const y = Math.random() * 256
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 14, 170, y + (Math.random() - 0.5) * 14, 256, y)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

function createVinylGrooveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const cx = 256
  const cy = 256
  ctx.fillStyle = '#0e0e11'
  ctx.fillRect(0, 0, 512, 512)

  for (let r = 88; r < 248; r += 3) {
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.strokeStyle = r % 6 === 0 ? '#24242b' : '#16161b'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }

  // Subtle lead-out & outer rim
  ctx.beginPath()
  ctx.arc(cx, cy, 248, 0, Math.PI * 2)
  ctx.strokeStyle = '#33333b'
  ctx.lineWidth = 3
  ctx.stroke()

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGoldHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(0, -0.32)
  s.bezierCurveTo(0.05, -0.25, 0.36, -0.02, 0.36, 0.19)
  s.bezierCurveTo(0.36, 0.35, 0.22, 0.44, 0.1, 0.44)
  s.bezierCurveTo(0.04, 0.44, 0, 0.38, 0, 0.33)
  s.bezierCurveTo(0, 0.38, -0.04, 0.44, -0.1, 0.44)
  s.bezierCurveTo(-0.22, 0.44, -0.36, 0.35, -0.36, 0.19)
  s.bezierCurveTo(-0.36, -0.02, -0.05, -0.25, 0, -0.32)

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  })
  geo.center()
  return geo
}

export function Room3DCanvas({
  songs,
  mode,
  currentSongId,
  heardIds,
  turntablePhase,
  progressPct,
  onSelectSong,
}: Room3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  // Live reactive refs read inside requestAnimationFrame without recreating the WebGL scene
  const modeRef = useRef(mode)
  const currentSongIdRef = useRef(currentSongId)
  const heardIdsRef = useRef(heardIds)
  const phaseRef = useRef(turntablePhase)
  const progressRef = useRef(progressPct)
  const onSelectRef = useRef(onSelectSong)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    currentSongIdRef.current = currentSongId
  }, [currentSongId])

  useEffect(() => {
    heardIdsRef.current = heardIds
  }, [heardIds])

  useEffect(() => {
    phaseRef.current = turntablePhase
  }, [turntablePhase])

  useEffect(() => {
    progressRef.current = progressPct
  }, [progressPct])

  useEffect(() => {
    onSelectRef.current = onSelectSong
  }, [onSelectSong])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch {
      setWebglFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 360)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    container.innerHTML = ''
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#19070d')
    scene.fog = new THREE.FogExp2('#1a070d', 0.048)

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 640) / (container.clientHeight || 360),
      0.1,
      45,
    )
    camera.position.set(0.1, 2.55, 6.2)
    const camLookTarget = new THREE.Vector3(0, 1.35, -0.8)
    camera.lookAt(camLookTarget)

    // === LIGHTING ===
    const ambientFill = new THREE.AmbientLight('#ffdfc0', 0.48)
    scene.add(ambientFill)

    const hemiLight = new THREE.HemisphereLight('#ffe3c4', '#2a0d14', 1.0)
    scene.add(hemiLight)

    const moonLight = new THREE.DirectionalLight('#a7c9ff', 0.45)
    moonLight.position.set(-4.5, 4.2, -1.5)
    scene.add(moonLight)

    const keyWarmSpot = new THREE.SpotLight('#ffe8c4', 4.2, 17, Math.PI / 2.8, 0.52, 1.1)
    keyWarmSpot.position.set(-0.4, 4.3, 3.4)
    keyWarmSpot.castShadow = true
    keyWarmSpot.shadow.mapSize.set(1024, 1024)
    scene.add(keyWarmSpot)

    const fireLight = new THREE.PointLight('#ff8438', 3.2, 13, 1.5)
    fireLight.position.set(0, 1.15, -2.55)
    scene.add(fireLight)

    const treeLight = new THREE.PointLight('#ffda85', 1.6, 7, 1.8)
    treeLight.position.set(2.8, 2.0, -2.0)
    scene.add(treeLight)

    // === TEXTURES ===
    const walnutTex = createWoodTexture('#402216', '#26120b')
    walnutTex.repeat.set(2, 2)
    const floorTex = createWoodTexture('#2e1611', '#180a07')
    floorTex.repeat.set(5, 5)
    const vinylTex = createVinylGrooveTexture()

    const texLoader = new THREE.TextureLoader()
    const coverTextures: THREE.Texture[] = songs.map((s) => {
      const tex = texLoader.load(s.coverImage)
      tex.colorSpace = THREE.SRGBColorSpace
      return tex
    })

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g)
      return g
    }
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m)
      return m
    }

    // === 1. ROOM ARCHITECTURE (Floor, Wine Walls, Wainscoting) ===
    const floor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(16, 12)),
      trackMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.08 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.5
    floor.receiveShadow = true
    scene.add(floor)

    const backWall = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(16, 7.5)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#330f1b', roughness: 0.88 })),
    )
    backWall.position.set(0, 3.0, -3.4)
    backWall.receiveShadow = true
    scene.add(backWall)

    const wainscot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(16, 1.45, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.65 })),
    )
    wainscot.position.set(0, 0.22, -3.35)
    scene.add(wainscot)

    // === 2. SNOWING WINTER WINDOW (Left Back Wall) ===
    const windowGroup = new THREE.Group()
    windowGroup.position.set(-2.9, 2.25, -3.28)
    scene.add(windowGroup)

    const skyBackdrop = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.75, 2.35)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#0c1a33' })),
    )
    windowGroup.add(skyBackdrop)

    const moonMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18, 20, 20)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#fff3d1' })),
    )
    moonMesh.position.set(0.42, 0.68, 0.04)
    windowGroup.add(moonMesh)

    const winFrameMat = trackMat(new THREE.MeshStandardMaterial({ color: '#462619', roughness: 0.6 }))
    const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.92, 0.12, 0.14)), winFrameMat)
    topBar.position.set(0, 1.2, 0.05)
    const botBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.96, 0.14, 0.18)), winFrameMat)
    botBar.position.set(0, -1.2, 0.06)
    const leftBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 2.45, 0.14)), winFrameMat)
    leftBar.position.set(-0.9, 0, 0.05)
    const rightBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 2.45, 0.14)), winFrameMat)
    rightBar.position.set(0.9, 0, 0.05)
    const vMullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 2.35, 0.08)), winFrameMat)
    vMullion.position.set(0, 0, 0.06)
    const hMullion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.05, 0.08)), winFrameMat)
    hMullion.position.set(0, 0.05, 0.06)
    windowGroup.add(topBar, botBar, leftBar, rightBar, vMullion, hMullion)

    // Animated 3D Snow Particles inside the window view
    const snowCount = 110
    const snowPos = new Float32Array(snowCount * 3)
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 1.65
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2
      snowPos[i * 3 + 2] = 0.02 + Math.random() * 0.02
    }
    const snowGeo = trackGeo(new THREE.BufferGeometry())
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
    const snowPoints = new THREE.Points(
      snowGeo,
      trackMat(new THREE.PointsMaterial({ color: '#ffffff', size: 0.045, transparent: true, opacity: 0.88 })),
    )
    windowGroup.add(snowPoints)

    // === 3. 3D BRICK FIREPLACE + ANIMATED FLAMES + MANTEL CANDLES ===
    const fireplaceGroup = new THREE.Group()
    fireplaceGroup.position.set(0, 0, -3.05)
    scene.add(fireplaceGroup)

    const brickMat = trackMat(new THREE.MeshStandardMaterial({ color: '#582022', roughness: 0.9 }))
    const darkStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: '#241013', roughness: 0.92 }))
    const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e5be78', metalness: 0.86, roughness: 0.24 }))

    const leftPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 2.1, 0.65)), brickMat)
    leftPillar.position.set(-0.92, 0.55, 0)
    const rightPillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 2.1, 0.65)), brickMat)
    rightPillar.position.set(0.92, 0.55, 0)
    const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.52, 0.7)), brickMat)
    lintel.position.set(0, 1.56, 0)
    const fireboxBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 1.35, 0.25)), darkStoneMat)
    fireboxBack.position.set(0, 0.35, -0.15)
    const mantel = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.68, 0.16, 0.82)),
      trackMat(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.5 })),
    )
    mantel.position.set(0, 1.88, 0.06)
    fireplaceGroup.add(leftPillar, rightPillar, lintel, fireboxBack, mantel)

    // Charred logs + Multi-cone 3D Flame Assembly
    const logGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.85, 10))
    const logMat = trackMat(new THREE.MeshStandardMaterial({ color: '#2e160d', roughness: 0.95 }))
    const log1 = new THREE.Mesh(logGeo, logMat)
    log1.rotation.z = Math.PI / 2 - 0.14
    log1.position.set(0, 0.1, 0.05)
    const log2 = new THREE.Mesh(logGeo, logMat)
    log2.rotation.z = -Math.PI / 2 + 0.16
    log2.rotation.y = 0.45
    log2.position.set(0.04, 0.14, 0.08)
    fireplaceGroup.add(log1, log2)

    const flames: THREE.Mesh[] = []
    const flameConfigs = [
      { x: 0, z: 0.06, r: 0.24, h: 0.72, color: '#ff5d22' },
      { x: -0.18, z: 0.08, r: 0.16, h: 0.52, color: '#ff9638' },
      { x: 0.19, z: 0.05, r: 0.17, h: 0.55, color: '#ff8a2e' },
      { x: 0, z: 0.1, r: 0.14, h: 0.45, color: '#ffe285' },
    ]
    flameConfigs.forEach((fc) => {
      const f = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(fc.r, fc.h, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: fc.color, transparent: true, opacity: 0.88 })),
      )
      f.position.set(fc.x, 0.14 + fc.h / 2, fc.z)
      fireplaceGroup.add(f)
      flames.push(f)
    })

    // Brass Candlesticks & Garland Fairy Lights on Mantel
    for (const cx of [-0.95, 0.95]) {
      const holder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.08, 0.12, 12)), goldMat)
      holder.position.set(cx, 2.02, 0.22)
      const wax = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.035, 0.26, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: '#fff4e3', roughness: 0.6 })),
      )
      wax.position.set(cx, 2.2, 0.22)
      const cFlame = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.025, 0.08, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffd478' })),
      )
      cFlame.position.set(cx, 2.38, 0.22)
      fireplaceGroup.add(holder, wax, cFlame)
      flames.push(cFlame)
    }

    const garlandLights: THREE.Mesh[] = []
    for (let i = 0; i < 7; i++) {
      const t = (i / 6) * 2 - 1
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.04, 10, 10)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffe5a3' })),
      )
      bulb.position.set(t * 1.05, 1.72 - (1 - t * t) * 0.14, 0.42)
      fireplaceGroup.add(bulb)
      garlandLights.push(bulb)
    }

    // === 4. 3D DECORATED CHRISTMAS TREE (Right) ===
    const treeGroup = new THREE.Group()
    treeGroup.position.set(2.85, -0.5, -2.1)
    scene.add(treeGroup)

    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.6, 12)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#4d2b1d', roughness: 0.9 })),
    )
    trunk.position.y = 0.3
    treeGroup.add(trunk)

    const pineMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1b4430', roughness: 0.82 }))
    const tierData = [
      { y: 1.05, r: 1.05, h: 1.3 },
      { y: 1.75, r: 0.82, h: 1.1 },
      { y: 2.35, r: 0.58, h: 0.9 },
      { y: 2.85, r: 0.36, h: 0.65 },
    ]
    tierData.forEach((td) => {
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(td.r, td.h, 20)), pineMat)
      cone.position.y = td.y
      cone.castShadow = true
      treeGroup.add(cone)
    })

    // 3D Star topper & ornaments
    const starMesh = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.17, 0)), goldMat)
    starMesh.position.y = 3.28
    treeGroup.add(starMesh)

    const ornamentRedMat = trackMat(new THREE.MeshStandardMaterial({ color: '#9e203e', metalness: 0.55, roughness: 0.25 }))
    const treeOrnaments = [
      [0.52, 1.0, 0.55, true],
      [-0.45, 1.15, 0.62, false],
      [0.2, 1.65, 0.58, false],
      [-0.4, 1.75, 0.42, true],
      [0.32, 2.25, 0.34, true],
      [-0.22, 2.32, 0.38, false],
    ] as const
    treeOrnaments.forEach(([ox, oy, oz, isGold]) => {
      const orn = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.075, 14, 14)),
        isGold ? goldMat : ornamentRedMat,
      )
      orn.position.set(ox, oy, oz)
      treeGroup.add(orn)
    })

    const treeBulbs: THREE.Mesh[] = []
    for (let i = 0; i < 14; i++) {
      const angle = i * 1.35
      const height = 0.85 + (i / 14) * 2.05
      const radius = 0.92 * (1 - (height - 0.85) / 2.4)
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.036, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffe59c' })),
      )
      bulb.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius)
      treeGroup.add(bulb)
      treeBulbs.push(bulb)
    }

    // === 5. BURGUNDY VELVET SOFA (Left Midground) ===
    const sofaGroup = new THREE.Group()
    sofaGroup.position.set(-2.55, 0.05, -1.6)
    sofaGroup.rotation.y = 0.42
    scene.add(sofaGroup)

    const velvetMat = trackMat(new THREE.MeshStandardMaterial({ color: '#61162c', roughness: 0.9 }))
    const sofaBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.55, 0.95)), velvetMat)
    sofaBase.position.y = 0.05
    const sofaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.9, 0.28)), velvetMat)
    sofaBack.position.set(0, 0.45, -0.35)
    const armL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.65, 0.95)), velvetMat)
    armL.position.set(-0.95, 0.25, 0)
    const armR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.65, 0.95)), velvetMat)
    armR.position.set(0.95, 0.25, 0)
    const pillow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.34, 0.14)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#f7ecda', roughness: 0.85 })),
    )
    pillow.position.set(-0.52, 0.48, -0.05)
    pillow.rotation.z = 0.22
    sofaGroup.add(sofaBase, sofaBack, armL, armR, pillow)

    // === 6. FOREGROUND WALNUT WOOD TABLE ===
    const tableY = 0.55
    const tableTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.8, 0.22, 3.0)),
      trackMat(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.44, metalness: 0.08 })),
    )
    tableTop.position.set(0.15, tableY - 0.11, 0.4)
    tableTop.receiveShadow = true
    scene.add(tableTop)

    const tableTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.82, 0.03, 0.04)), goldMat)
    tableTrim.position.set(0.15, tableY - 0.01, 1.9)
    scene.add(tableTrim)

    // Decorative candle & resting folded cream letter props on table
    const tableCandle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.07, 0.075, 0.22, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#fff3df', roughness: 0.5 })),
    )
    tableCandle.position.set(-2.3, tableY + 0.11, -0.3)
    const tcFlame = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.03, 0.09, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffd37a' })),
    )
    tcFlame.position.set(-2.3, tableY + 0.27, -0.3)
    scene.add(tableCandle, tcFlame)
    flames.push(tcFlame)

    // === 7. HERO 3D VINTAGE WOODEN TURNTABLE ===
    const turntableGroup = new THREE.Group()
    turntableGroup.position.set(-1.1, tableY, 0.52)
    turntableGroup.rotation.y = 0.14
    scene.add(turntableGroup)

    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.88, 0.18, 1.46)),
      trackMat(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.38, metalness: 0.12 })),
    )
    plinth.position.y = 0.09
    plinth.castShadow = true
    plinth.receiveShadow = true
    turntableGroup.add(plinth)

    const subDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.74, 0.03, 1.32)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#1b110f', roughness: 0.7 })),
    )
    subDeck.position.y = 0.19
    turntableGroup.add(subDeck)

    const platterCenter = new THREE.Vector3(-0.18, 0.22, 0.02)

    const platter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.58, 0.05, 64)),
      goldMat,
    )
    platter.position.copy(platterCenter)
    platter.receiveShadow = true
    turntableGroup.add(platter)

    const feltMat = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.53, 0.53, 0.055, 64)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#241116', roughness: 0.95 })),
    )
    feltMat.position.copy(platterCenter)
    turntableGroup.add(feltMat)

    const spindle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 16)),
      goldMat,
    )
    spindle.position.set(platterCenter.x, platterCenter.y + 0.05, platterCenter.z)
    turntableGroup.add(spindle)

    // Rotary brass volume knob & illuminated status LED on plinth front-right
    const volumeKnob = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.075, 0.082, 0.07, 24)),
      goldMat,
    )
    volumeKnob.position.set(0.62, 0.22, 0.46)
    turntableGroup.add(volumeKnob)

    const ledMat = trackMat(new THREE.MeshBasicMaterial({ color: '#5c4138' }))
    const statusLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 12, 12)), ledMat)
    statusLed.position.set(0.45, 0.21, 0.56)
    turntableGroup.add(statusLed)

    // Articulated 3D S-Curved Tonearm Group
    const tonearmGimbal = new THREE.Group()
    tonearmGimbal.position.set(0.62, 0.23, -0.36)
    turntableGroup.add(tonearmGimbal)

    const gimbalBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.07, 24)), goldMat)
    tonearmGimbal.add(gimbalBase)

    const armPivotGroup = new THREE.Group()
    armPivotGroup.position.set(0, 0.05, 0)
    tonearmGimbal.add(armPivotGroup)

    const counterweight = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16)),
      goldMat,
    )
    counterweight.rotation.x = Math.PI / 2
    counterweight.position.set(0, 0.02, -0.13)
    armPivotGroup.add(counterweight)

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02, -0.05),
      new THREE.Vector3(0, 0.04, 0.34),
      new THREE.Vector3(-0.08, 0.035, 0.62),
      new THREE.Vector3(-0.18, 0.025, 0.78),
    ])
    const tonearmTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(armCurve, 24, 0.014, 10, false)),
      goldMat,
    )
    armPivotGroup.add(tonearmTube)

    const headshell = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.065, 0.035, 0.11)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#792d47', roughness: 0.4, metalness: 0.4 })),
    )
    headshell.position.set(-0.2, 0.015, 0.82)
    headshell.rotation.y = 0.36
    armPivotGroup.add(headshell)

    // === 8. SIX PHYSICAL 3D VINYL RECORDS & REAL UPLOADED ALBUM COVERS ===
    const worldPlatterPos = new THREE.Vector3()
    turntableGroup.updateMatrixWorld(true)
    worldPlatterPos.copy(platterCenter).applyMatrix4(turntableGroup.matrixWorld)
    worldPlatterPos.y += 0.042

    interface VinylRecord3D {
      id: number
      song: Day6Song
      sleeveMesh: THREE.Mesh
      discGroup: THREE.Group
      homePos: THREE.Vector3
      homeRot: THREE.Euler
      homeSleeveY: number
      currentFlightT: number
      isHovered: boolean
    }

    const blackVinylMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: vinylTex,
        roughness: 0.17,
        metalness: 0.38,
      }),
    )
    const sleeveSideMat = trackMat(new THREE.MeshStandardMaterial({ color: '#241215', roughness: 0.7 }))

    // Wooden two-tier display riser on the right side of the walnut table so all 6 album covers are visible
    const riserShelf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.1, 0.24, 0.46)),
      trackMat(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.44, metalness: 0.08 })),
    )
    riserShelf.position.set(1.22, tableY + 0.12, -0.3)
    riserShelf.receiveShadow = true
    scene.add(riserShelf)

    const records3D: VinylRecord3D[] = songs.map((song, idx) => {
      const col = idx % 3
      const row = Math.floor(idx / 3)
      const sx = (row === 0 ? 0.55 : 0.72) + col * 0.68
      const sz = row === 0 ? -0.3 : 0.46
      const sy = row === 0 ? tableY + 0.52 : tableY + 0.29

      // Physical 3D Square Album Sleeve with Daniel's Real Uploaded Art
      const coverMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: coverTextures[idx],
          roughness: 0.42,
          metalness: 0.08,
        }),
      )
      const sleeveMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.56, 0.035)), [
        sleeveSideMat,
        sleeveSideMat,
        sleeveSideMat,
        sleeveSideMat,
        coverMat,
        sleeveSideMat,
      ])
      sleeveMesh.position.set(sx, sy, sz)
      sleeveMesh.rotation.set(-0.26, -0.18, 0)
      sleeveMesh.castShadow = true
      sleeveMesh.receiveShadow = true
      sleeveMesh.userData = { songId: song.id }
      scene.add(sleeveMesh)

      // Physical 3D Circular Vinyl Record + Center Album Label
      const discGroup = new THREE.Group()
      const vinylDisc = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.5, 0.5, 0.018, 56)),
        blackVinylMat,
      )
      vinylDisc.castShadow = true
      discGroup.add(vinylDisc)

      const centerLabelMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: coverTextures[idx],
          roughness: 0.5,
          metalness: 0.05,
        }),
      )
      const centerLabel = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.185, 0.185, 0.022, 36)),
        centerLabelMat,
      )
      discGroup.add(centerLabel)

      const homePos = new THREE.Vector3(sx + 0.14, sy + 0.06, sz - 0.05)
      const homeRot = new THREE.Euler(Math.PI / 2 - 0.26, -0.18, 0)
      discGroup.position.copy(homePos)
      discGroup.rotation.copy(homeRot)
      discGroup.scale.setScalar(0.5)
      discGroup.userData = { songId: song.id }
      vinylDisc.userData = { songId: song.id }
      centerLabel.userData = { songId: song.id }
      scene.add(discGroup)

      return {
        id: song.id,
        song,
        sleeveMesh,
        discGroup,
        homePos,
        homeRot,
        homeSleeveY: sy,
        currentFlightT: 0,
        isHovered: false,
      }
    })

    // === 9. FINALE GOLDEN 3D HEART & FLOATING SPARKLES ===
    const finaleHeart = new THREE.Mesh(trackGeo(createGoldHeartGeometry()), goldMat)
    finaleHeart.position.set(0, 1.55, 0.15)
    finaleHeart.visible = false
    scene.add(finaleHeart)

    // === RAYCASTER FOR INTERACTING DIRECTLY WITH THE 3D RECORDS ===
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(-99, -99)
    const clickableObjects: THREE.Object3D[] = records3D.flatMap((r) => [r.sleeveMesh, ...r.discGroup.children])

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
    }

    const handlePointerMove = (ev: PointerEvent) => {
      if (modeRef.current !== 'room') return
      updatePointer(ev)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(clickableObjects, false)
      const hitId = hits[0]?.object?.userData?.songId as number | undefined
      records3D.forEach((r) => {
        r.isHovered = r.id === hitId
      })
      renderer.domElement.style.cursor = hitId !== undefined ? 'pointer' : 'default'
    }

    const handleClick = (ev: MouseEvent) => {
      if (modeRef.current !== 'room') return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(clickableObjects, false)
      const hitId = hits[0]?.object?.userData?.songId as number | undefined
      if (hitId !== undefined) {
        const song = songs.find((s) => s.id === hitId)
        if (song) onSelectRef.current?.(song)
      }
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('click', handleClick)

    // === RESIZE HANDLING (rAF-scheduled to prevent ResizeObserver loop notices) ===
    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 360
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)

    // === ANIMATION LOOP ===
    let rafId = 0
    const clock = new THREE.Clock()
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()
    let armYaw = -0.62
    let armPitch = 0.04
    let discSpinAngle = 0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()

      const curMode = modeRef.current
      const activeId = currentSongIdRef.current
      const phase = phaseRef.current
      const pct = progressRef.current

      // 1. Dynamic Camera Framing
      if (curMode === 'intro') {
        desiredCamPos.set(Math.sin(elapsed * 0.25) * 0.22, 2.45, 6.1)
        desiredLook.set(0, 1.35, -0.9)
      } else if (curMode === 'finale') {
        desiredCamPos.set(Math.sin(elapsed * 0.3) * 0.35, 2.32, 5.75)
        desiredLook.set(0, 1.35, -0.3)
      } else if (activeId !== null && phase === 'playing') {
        desiredCamPos.set(-0.65, 2.02, 3.65)
        desiredLook.set(-0.32, 0.85, 0.35)
      } else {
        desiredCamPos.set(0.22, 2.22, 4.35)
        desiredLook.set(0.18, 0.86, 0.22)
      }
      camera.position.lerp(desiredCamPos, 0.045)
      camLookTarget.lerp(desiredLook, 0.045)
      camera.lookAt(camLookTarget)

      // 2. Flickering Fireplace Flames & Point Light
      fireLight.intensity = 2.8 + Math.sin(elapsed * 9.5) * 0.45 + Math.cos(elapsed * 14) * 0.25
      flames.forEach((f, idx) => {
        f.scale.y = 0.92 + Math.sin(elapsed * (8 + idx * 2.1)) * 0.16
        f.scale.x = 0.95 + Math.cos(elapsed * (6 + idx * 1.7)) * 0.08
      })

      // 3. Falling 3D Snow Behind Window
      const snowAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < snowCount; i++) {
        let sy = snowAttr.getY(i) - dt * 0.42
        let sx = snowAttr.getX(i) + Math.sin(elapsed * 1.4 + i) * 0.0018
        if (sy < -1.1) {
          sy = 1.1
          sx = (Math.random() - 0.5) * 1.65
        }
        snowAttr.setXY(i, sx, sy)
      }
      snowAttr.needsUpdate = true

      // 4. Twinkling Tree Bulbs & Garland
      treeBulbs.forEach((b, idx) => {
        const s = 0.8 + Math.sin(elapsed * 2.5 + idx * 0.8) * 0.3
        b.scale.setScalar(s)
      })
      garlandLights.forEach((g, idx) => {
        const s = 0.85 + Math.cos(elapsed * 2.2 + idx * 0.7) * 0.25
        g.scale.setScalar(s)
      })

      // 5. Turntable LED & Tonearm Physics
      if (phase === 'playing') {
        ledMat.color.set('#ffc966')
        discSpinAngle += dt * 3.49 // ~33⅓ RPM angular velocity
      } else if (phase === 'placing' || phase === 'lifting' || phase === 'moving' || phase === 'lowering') {
        ledMat.color.set('#f09bb0')
      } else {
        ledMat.color.set('#5c4138')
      }

      let targetYaw = -0.62
      let targetPitch = 0.04
      if (phase === 'lifting') {
        targetYaw = -0.52
        targetPitch = -0.22
      } else if (phase === 'moving') {
        targetYaw = 0.05
        targetPitch = -0.22
      } else if (phase === 'lowering') {
        targetYaw = 0.05
        targetPitch = -0.02
      } else if (phase === 'playing') {
        targetYaw = 0.06 + (pct / 100) * 0.18
        targetPitch = 0.02
      } else if (phase === 'paused') {
        targetYaw = 0.08 + (pct / 100) * 0.18
        targetPitch = -0.18
      }

      armYaw += (targetYaw - armYaw) * 0.12
      armPitch += (targetPitch - armPitch) * 0.14
      armPivotGroup.rotation.y = armYaw
      armPivotGroup.rotation.x = armPitch

      // 6. Physical 3D Vinyl Records: Shelf -> Curved Trajectory -> Turntable OR Finale Halo Crown
      if (curMode === 'finale') {
        finaleHeart.visible = true
        finaleHeart.rotation.y = elapsed * 0.75
        finaleHeart.position.y = 1.55 + Math.sin(elapsed * 1.6) * 0.06

        records3D.forEach((rec, idx) => {
          const angle = (idx / records3D.length) * Math.PI * 2 + elapsed * 0.22
          const targetPos = new THREE.Vector3(
            Math.cos(angle) * 1.45,
            1.52 + Math.sin(elapsed * 1.8 + idx) * 0.07,
            Math.sin(angle) * 0.55 - 0.1,
          )
          rec.discGroup.position.lerp(targetPos, 0.06)
          rec.discGroup.rotation.x += (Math.PI / 2 - 0.25 - rec.discGroup.rotation.x) * 0.08
          rec.discGroup.rotation.z += dt * 0.65
          rec.discGroup.scale.lerp(new THREE.Vector3(0.68, 0.68, 0.68), 0.08)
          rec.sleeveMesh.visible = true
        })
      } else {
        finaleHeart.visible = false
        records3D.forEach((rec) => {
          rec.sleeveMesh.visible = true
          const isActive = activeId === rec.id && phase !== 'idle'
          const targetFlight = isActive ? 1 : 0
          rec.currentFlightT += (targetFlight - rec.currentFlightT) * 0.075

          const t = rec.currentFlightT
          if (t > 0.01) {
            // Parabolic lift arc from sleeve onto turntable platter
            const arcY = Math.sin(t * Math.PI) * 0.58
            const px = THREE.MathUtils.lerp(rec.homePos.x, worldPlatterPos.x, t)
            const py = THREE.MathUtils.lerp(rec.homePos.y, worldPlatterPos.y, t) + arcY
            const pz = THREE.MathUtils.lerp(rec.homePos.z, worldPlatterPos.z, t)
            rec.discGroup.position.set(px, py, pz)

            const rx = THREE.MathUtils.lerp(rec.homeRot.x, 0, t)
            const ry = isActive && phase === 'playing' ? -discSpinAngle : THREE.MathUtils.lerp(rec.homeRot.y, 0.14 + t * 1.2, t)
            const rz = THREE.MathUtils.lerp(rec.homeRot.z, 0, t)
            rec.discGroup.rotation.set(rx, ry, rz)

            const sc = THREE.MathUtils.lerp(0.5, 1.0, t)
            rec.discGroup.scale.setScalar(sc)
          } else {
            const hoverLift = rec.isHovered ? 0.08 : 0
            rec.discGroup.position.set(rec.homePos.x, rec.homePos.y + hoverLift, rec.homePos.z)
            rec.discGroup.rotation.copy(rec.homeRot)
            rec.discGroup.scale.setScalar(rec.isHovered ? 0.56 : 0.5)
          }

          // Subtle lift on hovered sleeve
          rec.sleeveMesh.position.y +=
            ((rec.isHovered ? rec.homeSleeveY + 0.06 : rec.homeSleeveY) - rec.sleeveMesh.position.y) *
            0.15
        })
      }

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('click', handleClick)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      coverTextures.forEach((t) => t.dispose())
      walnutTex.dispose()
      floorTex.dispose()
      vinylTex.dispose()
      renderer.dispose()
    }
  }, [songs])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_top,#4B1826_0%,#1A060C_100%)] text-center text-crema">
        <p className="font-letter text-lg italic">Sala navideña en preparación ♡</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      aria-label="Habitación navideña en 3D con tocadiscos y seis discos de vinilo"
    />
  )
}
