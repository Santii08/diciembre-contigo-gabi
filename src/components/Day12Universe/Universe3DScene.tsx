import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { DAY12_DECORATIVE_STARS, DAY12_HEART_STARS } from '../../data/day12Universe'

export type UniverseStageMode =
  | 'intro'
  | 'planets'
  | 'constellation'
  | 'shootingStar'
  | 'letter'

interface Universe3DSceneProps {
  mode: UniverseStageMode
  activePlanetId: number | null
  exploredPlanetIds: number[]
  connectedStarIndices: number[]
  errorFlashTick: number
  onSelectPlanet: (id: number) => void
  onTapTargetStar: (index: number) => void
  onTapDecorativeStar: () => void
}

function createGlowTexture(inner = 'rgba(255,248,224,1)', mid = 'rgba(182,206,255,0.55)'): THREE.CanvasTexture {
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

function createPlanetSurfaceTexture(planetId: number): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const ctx = c.getContext('2d')!

  if (planetId === 1) {
    // Solar golden swirling bands
    const grad = ctx.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#ffe394')
    grad.addColorStop(0.5, '#f4b547')
    grad.addColorStop(1, '#d98324')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,210,0.22)' : 'rgba(184,96,18,0.18)'
      ctx.fillRect(0, i * 14, 512, 7)
    }
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = 'rgba(255,252,226,0.38)'
      ctx.beginPath()
      ctx.arc((i * 89) % 512, (i * 53) % 256, 6 + (i % 4) * 4, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (planetId === 2) {
    // Deep sapphire with violet aurora streaks
    const grad = ctx.createLinearGradient(0, 0, 512, 256)
    grad.addColorStop(0, '#10245e')
    grad.addColorStop(0.5, '#2b4fa8')
    grad.addColorStop(1, '#583d9e')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 16; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(155,205,255,0.28)' : 'rgba(195,140,255,0.25)'
      ctx.lineWidth = 6 + (i % 5)
      ctx.beginPath()
      ctx.moveTo(0, (i * 19) % 256)
      ctx.bezierCurveTo(170, ((i * 31) % 240) + 10, 340, ((i * 47) % 240) + 10, 512, (i * 23) % 256)
      ctx.stroke()
    }
  } else if (planetId === 3) {
    // Ocean sky + vivid colorful whimsical continents
    ctx.fillStyle = '#336eb8'
    ctx.fillRect(0, 0, 512, 256)
    const palette = ['#6ad4a4', '#f9c76c', '#ef87a5', '#9ce67b', '#a896f9']
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = palette[i % palette.length]
      ctx.beginPath()
      ctx.ellipse(
        (i * 73 + 40) % 512,
        36 + ((i * 41) % 184),
        26 + (i % 4) * 14,
        16 + (i % 3) * 10,
        (i * 0.4) % Math.PI,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  } else if (planetId === 4) {
    // Velvet rose, coral & warm gold swirls
    const grad = ctx.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#f3a4b8')
    grad.addColorStop(0.5, '#c94c6b')
    grad.addColorStop(1, '#8c2845')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,222,173,0.24)' : 'rgba(255,180,200,0.2)'
      ctx.beginPath()
      ctx.ellipse((i * 83) % 512, (i * 37) % 256, 48, 12, 0.2, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    // Radiant champagne-gold & rose nebula planet
    const grad = ctx.createLinearGradient(0, 0, 512, 256)
    grad.addColorStop(0, '#ffe8ba')
    grad.addColorStop(0.45, '#f2a4b6')
    grad.addColorStop(1, '#ffd480')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 20; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,250,230,0.34)' : 'rgba(224,116,154,0.24)'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(0, i * 13)
      ctx.quadraticCurveTo(256, (i * 13 + 22) % 256, 512, i * 13)
      ctx.stroke()
    }
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  return tex
}

function createCloudTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, 512, 256)
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.42)'
    ctx.beginPath()
    ctx.ellipse((i * 79) % 512, 28 + ((i * 43) % 200), 34 + (i % 3) * 14, 10 + (i % 3) * 5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  return tex
}

export function Universe3DScene({
  mode,
  activePlanetId,
  exploredPlanetIds,
  connectedStarIndices,
  errorFlashTick,
  onSelectPlanet,
  onTapTargetStar,
  onTapDecorativeStar,
}: Universe3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({
    mode,
    activePlanetId,
    exploredPlanetIds,
    connectedStarIndices,
    errorFlashTick,
  })
  const callbacksRef = useRef({ onSelectPlanet, onTapTargetStar, onTapDecorativeStar })
  const hoveredPlanetRef = useRef<number | null>(null)
  const lastEdgeCountRef = useRef(connectedStarIndices.length)
  const edgeGrowRef = useRef(1)
  const waveTimeRef = useRef(-1)
  const errTimerRef = useRef(0)

  useEffect(() => {
    if (connectedStarIndices.length > lastEdgeCountRef.current) {
      edgeGrowRef.current = 0
      if (connectedStarIndices.length >= DAY12_HEART_STARS.length) {
        waveTimeRef.current = 0
      }
    }
    lastEdgeCountRef.current = connectedStarIndices.length
    stateRef.current = {
      mode,
      activePlanetId,
      exploredPlanetIds,
      connectedStarIndices,
      errorFlashTick,
    }
    callbacksRef.current = { onSelectPlanet, onTapTargetStar, onTapDecorativeStar }
  }, [
    mode,
    activePlanetId,
    exploredPlanetIds,
    connectedStarIndices,
    errorFlashTick,
    onSelectPlanet,
    onTapTargetStar,
    onTapDecorativeStar,
  ])

  useEffect(() => {
    if (errorFlashTick > 0) {
      errTimerRef.current = 1.0
    }
  }, [errorFlashTick])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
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
    renderer.domElement.style.touchAction = 'pan-y'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#040610')
    scene.fog = new THREE.FogExp2('#050816', 0.015)

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      90,
    )
    camera.position.set(0, 0.3, 11.2)
    const lookTarget = new THREE.Vector3(0, 0.6, 0)
    camera.lookAt(lookTarget)

    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []
    const textures: THREE.Texture[] = []
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g)
      return g
    }
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m)
      return m
    }
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t)
      return t
    }

    const glowTex = trackTex(createGlowTexture())
    const roseGlowTex = trackTex(createGlowTexture('rgba(255,220,235,1)', 'rgba(235,120,165,0.5)'))

    scene.add(new THREE.AmbientLight('#b8caff', 0.72))
    const centerLight = new THREE.PointLight('#ffe0a8', 3.4, 26, 1.1)
    centerLight.position.set(0, 1.4, 0.5)
    scene.add(centerLight)

    const rimDir = new THREE.DirectionalLight('#b2d0ff', 1.25)
    rimDir.position.set(-4.5, 5.5, 4.5)
    scene.add(rimDir)

    const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: '#cfa659', roughness: 0.25, metalness: 0.86 }))

    // === 1. ASTRONOMICAL OBSERVATORY INTERIOR & OPENING GLASS/METAL DOME ===
    const observatoryGroup = new THREE.Group()
    scene.add(observatoryGroup)

    const obsFloor = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(10.5, 48)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#101428', roughness: 0.55, metalness: 0.2 })),
    )
    obsFloor.rotation.x = -Math.PI / 2
    obsFloor.position.y = -2.1
    const obsFloorRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.8, 0.08, 10, 48)), brassMat)
    obsFloorRing.rotation.x = Math.PI / 2
    obsFloorRing.position.y = -2.06

    const domeWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(11.4, 11.4, 2.8, 48, 1, true)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#13172b', roughness: 0.72, side: THREE.BackSide })),
    )
    domeWall.position.y = -0.8
    const domeRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(11.35, 0.14, 12, 48)), brassMat)
    domeRim.rotation.x = Math.PI / 2
    domeRim.position.y = 0.6

    // Brass telescope inside observatory pointing up through dome opening
    const telescopeGroup = new THREE.Group()
    telescopeGroup.position.set(-2.35, -1.65, 2.6)
    const tripod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.45, 1.3, 12)), brassMat)
    tripod.position.y = 0.5
    const scopeTube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.26, 2.4, 18)), brassMat)
    scopeTube.position.set(0.25, 1.45, -0.35)
    scopeTube.rotation.set(-0.55, 0, -0.35)
    const glassLens = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.17, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#9ec9ff', side: THREE.DoubleSide })),
    )
    glassLens.position.set(0.7, 2.42, -1.0)
    glassLens.rotation.set(-0.55, 0, -0.35)
    telescopeGroup.add(tripod, scopeTube, glassLens)

    // Multi-section glass-and-slate dome shutters
    const shutterMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#192242',
        roughness: 0.38,
        metalness: 0.35,
        clearcoat: 0.6,
        side: THREE.DoubleSide,
      }),
    )
    const shutterL = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(10.8, 28, 18, Math.PI * 0.5, Math.PI, 0, Math.PI / 2)),
      shutterMat,
    )
    const shutterR = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(10.8, 28, 18, -Math.PI * 0.5, Math.PI, 0, Math.PI / 2)),
      shutterMat,
    )
    shutterL.position.y = 0.45
    shutterR.position.y = 0.45
    const ribL = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(10.82, 0.09, 10, 40, Math.PI)), brassMat)
    const ribR = ribL.clone()
    shutterL.add(ribL)
    shutterR.add(ribR)

    observatoryGroup.add(obsFloor, obsFloorRing, domeWall, domeRim, telescopeGroup, shutterL, shutterR)

    // === 2. DEEP SPACE STARS, SPIRAL GALAXY & NEBULAE ===
    const bgStarsCount = 620
    const bgStarsGeo = trackGeo(new THREE.BufferGeometry())
    const bgStarsPos = new Float32Array(bgStarsCount * 3)
    const bgStarsCol = new Float32Array(bgStarsCount * 3)
    const starColA = new THREE.Color('#fff4dd')
    const starColB = new THREE.Color('#9fc4ff')
    const starColC = new THREE.Color('#f7b5d4')
    for (let i = 0; i < bgStarsCount; i++) {
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      const rad = 16 + Math.random() * 20
      bgStarsPos[i * 3] = rad * Math.sin(ph) * Math.cos(th)
      bgStarsPos[i * 3 + 1] = rad * Math.cos(ph) + 1.5
      bgStarsPos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th) - 4
      const pick = i % 3 === 0 ? starColA : i % 3 === 1 ? starColB : starColC
      bgStarsCol[i * 3] = pick.r
      bgStarsCol[i * 3 + 1] = pick.g
      bgStarsCol[i * 3 + 2] = pick.b
    }
    bgStarsGeo.setAttribute('position', new THREE.BufferAttribute(bgStarsPos, 3))
    bgStarsGeo.setAttribute('color', new THREE.BufferAttribute(bgStarsCol, 3))
    const bgStarsMat = trackMat(
      new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.0 }),
    )
    const bgStars = new THREE.Points(bgStarsGeo, bgStarsMat)
    scene.add(bgStars)

    const galaxyCount = 520
    const galaxyGeo = trackGeo(new THREE.BufferGeometry())
    const galaxyPos = new Float32Array(galaxyCount * 3)
    const galaxyColors = new Float32Array(galaxyCount * 3)
    const c1 = new THREE.Color('#ffdca4')
    const c2 = new THREE.Color('#86b0ff')
    for (let i = 0; i < galaxyCount; i++) {
      const r = 1.4 + Math.random() * 14
      const arm = (i % 3) * ((Math.PI * 2) / 3)
      const spin = r * 0.46 + arm + (Math.random() - 0.5) * 0.52
      galaxyPos[i * 3] = Math.cos(spin) * r
      galaxyPos[i * 3 + 1] = (Math.random() - 0.5) * 2.0 + 3.2
      galaxyPos[i * 3 + 2] = Math.sin(spin) * r - 6
      const col = c1.clone().lerp(c2, Math.random())
      galaxyColors[i * 3] = col.r
      galaxyColors[i * 3 + 1] = col.g
      galaxyColors[i * 3 + 2] = col.b
    }
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(galaxyPos, 3))
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(galaxyColors, 3))
    const galaxyMat = trackMat(
      new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, opacity: 0.85 }),
    )
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyMat)
    scene.add(galaxyPoints)

    const nebulaSpecs: Array<[number, number, number, string, number]> = [
      [-5.2, 3.2, -9.5, '#6f7bff', 6.5],
      [5.4, 2.4, -8.8, '#e07fa8', 6.0],
      [0.2, 4.1, -11.0, '#ffcf88', 7.2],
    ]
    const nebulaSprites = nebulaSpecs.map(([nx, ny, nz, col, sc]) => {
      const neb = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: col,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      neb.position.set(nx, ny, nz)
      neb.scale.set(sc, sc, 1)
      scene.add(neb)
      return neb
    })

    // === 3. FIVE DISTINCT TEXTURED PLANETS + ORBITS + HOVER OUTLINES ===
    const planetsGroup = new THREE.Group()
    scene.add(planetsGroup)

    // Subtle concentric orbital guide rings
    ;[1.55, 2.65, 3.65].forEach((r) => {
      const orbit = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(r, 0.012, 8, 72)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#9ab4ec', transparent: true, opacity: 0.22 })),
      )
      orbit.rotation.x = Math.PI / 2.25
      orbit.position.set(0, 0.9, -0.35)
      planetsGroup.add(orbit)
    })

    const interactiveMeshes: THREE.Object3D[] = []

    interface PlanetObj {
      id: number
      group: THREE.Group
      mesh: THREE.Mesh
      outlineRing: THREE.Mesh
      atmosphere: THREE.Sprite
      extras?: THREE.Object3D
      orbitRadius: number
      orbitAngle: number
      orbitSpeed: number
      baseY: number
      pulseDotRing?: THREE.Mesh[]
    }
    const planets: PlanetObj[] = []

    const makePlanetNode = (
      id: number,
      radius: number,
      orbitRadius: number,
      orbitAngle: number,
      orbitSpeed: number,
      baseY: number,
      glowColor: string,
      mat: THREE.Material,
    ): PlanetObj => {
      const group = new THREE.Group()
      group.position.set(Math.cos(orbitAngle) * orbitRadius, baseY, Math.sin(orbitAngle) * orbitRadius * 0.65)
      const mesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(radius, 32, 32)), mat)
      mesh.userData = { planetId: id }

      const outlineRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(radius + 0.12, 0.025, 10, 40)),
        trackMat(
          new THREE.MeshBasicMaterial({
            color: '#fff2be',
            transparent: true,
            opacity: 0.0,
          }),
        ),
      )

      const atmosphere = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: id === 4 ? roseGlowTex : glowTex,
            color: glowColor,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      atmosphere.scale.set(radius * 3.5, radius * 3.5, 1)

      const hitSphere = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(radius * 1.45, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hitSphere.userData = { planetId: id }

      group.add(mesh, outlineRing, atmosphere, hitSphere)
      planetsGroup.add(group)
      interactiveMeshes.push(hitSphere)
      return { id, group, mesh, outlineRing, atmosphere, orbitRadius, orbitAngle, orbitSpeed, baseY }
    }

    // Planet 1: Tu sonrisa ☀️
    const p1Obj = makePlanetNode(
      1,
      0.52,
      3.15,
      Math.PI * 0.92,
      0.06,
      0.85,
      '#ffd780',
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createPlanetSurfaceTexture(1)),
          emissive: '#d69032',
          emissiveIntensity: 0.35,
          roughness: 0.32,
        }),
      ),
    )
    const p1Ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.7, 0.96, 40)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffe3a8', side: THREE.DoubleSide, transparent: true, opacity: 0.65 })),
    )
    p1Ring.rotation.x = Math.PI / 2.55
    p1Obj.group.add(p1Ring)
    planets.push(p1Obj)

    // Planet 2: Tus ojitos ✨
    const p2Obj = makePlanetNode(
      2,
      0.48,
      2.15,
      Math.PI * 1.28,
      0.075,
      1.68,
      '#9bc4ff',
      trackMat(
        new THREE.MeshPhysicalMaterial({
          map: trackTex(createPlanetSurfaceTexture(2)),
          emissive: '#4369c9',
          emissiveIntensity: 0.35,
          roughness: 0.18,
          clearcoat: 1.0,
        }),
      ),
    )
    const p2Moons = new THREE.Group()
    const m1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 16, 16)), trackMat(new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.4 })))
    m1.position.set(0.84, 0.14, 0)
    const m2 = m1.clone()
    m2.position.set(-0.78, -0.18, 0.25)
    p2Moons.add(m1, m2)
    p2Obj.group.add(p2Moons)
    p2Obj.extras = p2Moons
    planets.push(p2Obj)

    // Planet 3: Tu forma de ser 🌈
    const p3Obj = makePlanetNode(
      3,
      0.5,
      2.2,
      -Math.PI * 0.26,
      0.07,
      1.68,
      '#b7a6ff',
      trackMat(
        new THREE.MeshPhysicalMaterial({
          map: trackTex(createPlanetSurfaceTexture(3)),
          emissive: '#4d4185',
          emissiveIntensity: 0.28,
          roughness: 0.3,
          clearcoat: 0.65,
        }),
      ),
    )
    const p3Clouds = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.525, 24, 24)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createCloudTexture()),
          transparent: true,
          opacity: 0.85,
          roughness: 0.9,
        }),
      ),
    )
    p3Obj.group.add(p3Clouds)
    p3Obj.extras = p3Clouds
    planets.push(p3Obj)

    // Planet 4: Tu corazón ❤️
    const p4Obj = makePlanetNode(
      4,
      0.52,
      3.15,
      0.08,
      0.055,
      0.82,
      '#f29ab2',
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createPlanetSurfaceTexture(4)),
          emissive: '#b54563',
          emissiveIntensity: 0.38,
          roughness: 0.32,
        }),
      ),
    )
    const p4OrbitDots = new THREE.Group()
    const p4Dots: THREE.Mesh[] = []
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2
      const dot = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.048, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffe8bf' })),
      )
      dot.position.set(Math.cos(ang) * 0.72, Math.sin(ang * 2) * 0.24, Math.sin(ang) * 0.72)
      p4OrbitDots.add(dot)
      p4Dots.push(dot)
    }
    p4Obj.group.add(p4OrbitDots)
    p4Obj.extras = p4OrbitDots
    p4Obj.pulseDotRing = p4Dots
    planets.push(p4Obj)

    // Planet 5: Lo que eres para mí 🌌 (Central flagship gold-rose planet)
    const p5Obj = makePlanetNode(
      5,
      0.74,
      0.01,
      Math.PI / 2,
      0.01,
      0.95,
      '#ffdf9a',
      trackMat(
        new THREE.MeshStandardMaterial({
          map: trackTex(createPlanetSurfaceTexture(5)),
          emissive: '#efad66',
          emissiveIntensity: 0.55,
          roughness: 0.22,
        }),
      ),
    )
    const p5HaloRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.06, 0.025, 10, 48)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffe3a8', transparent: true, opacity: 0.75 })),
    )
    p5HaloRing.rotation.x = Math.PI / 2.65
    p5Obj.group.add(p5HaloRing)
    planets.push(p5Obj)

    // === 4. HEART CONSTELLATION WITH REAL ORDERED LINES, WAVE GLOW & BURST ===
    const constellationGroup = new THREE.Group()
    constellationGroup.visible = false
    scene.add(constellationGroup)

    const decoStars = DAY12_DECORATIVE_STARS.map(([dx, dy, dz]) => {
      const star = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.065, 0)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#b7ceff', transparent: true, opacity: 0.55 })),
      )
      star.position.set(dx, dy, dz)
      star.userData = { decorativeStar: true }
      const hitDeco = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.24, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hitDeco.position.set(dx, dy, dz)
      hitDeco.userData = { decorativeStar: true }
      constellationGroup.add(star, hitDeco)
      interactiveMeshes.push(hitDeco)
      return star
    })

    const constStars = DAY12_HEART_STARS.map((pt) => {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#fff0c8',
          emissive: '#ffbe60',
          emissiveIntensity: 0.75,
          roughness: 0.25,
        }),
      )
      const mesh = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.145, 0)), mat)
      mesh.position.set(...pt.pos)

      const guideRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.25, 0.02, 8, 28)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0 })),
      )
      guideRing.position.set(...pt.pos)

      const halo = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ffe099',
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      halo.position.set(...pt.pos)
      halo.scale.set(0.68, 0.68, 1)

      const hitStar = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.35, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hitStar.position.set(...pt.pos)
      hitStar.userData = { targetStarIndex: pt.index }

      constellationGroup.add(mesh, guideRing, halo, hitStar)
      interactiveMeshes.push(hitStar)
      return { mesh, mat, guideRing, halo }
    })

    // Individual edges (i -> (i+1)%10) so the latest edge can grow progressively 0 -> 1!
    const edgeLines = DAY12_HEART_STARS.map((pt, i) => {
      const nextPt = DAY12_HEART_STARS[(i + 1) % DAY12_HEART_STARS.length]
      const arr = new Float32Array([
        pt.pos[0], pt.pos[1], pt.pos[2],
        nextPt.pos[0], nextPt.pos[1], nextPt.pos[2],
      ])
      const geo = trackGeo(new THREE.BufferGeometry())
      geo.setAttribute('position', new THREE.BufferAttribute(arr, 3))
      const mat = trackMat(
        new THREE.LineBasicMaterial({ color: '#ffe3a3', transparent: true, opacity: 0.95 }),
      )
      const line = new THREE.Line(geo, mat)
      line.visible = false
      constellationGroup.add(line)
      return { line, geo, mat, start: new THREE.Vector3(...pt.pos), end: new THREE.Vector3(...nextPt.pos) }
    })

    // Golden completion burst particles around heart
    const burstCount = 60
    const burstGeo = trackGeo(new THREE.BufferGeometry())
    const burstPos = new Float32Array(burstCount * 3)
    const burstSeeds = Array.from({ length: burstCount }, (_, i) => {
      const p = DAY12_HEART_STARS[i % DAY12_HEART_STARS.length].pos
      return {
        ox: p[0],
        oy: p[1],
        dx: (Math.random() - 0.5) * 0.9,
        dy: (Math.random() - 0.5) * 0.9,
        ph: Math.random() * Math.PI * 2,
      }
    })
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3))
    const burstMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ffe39c',
        size: 0.16,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const burstPoints = new THREE.Points(burstGeo, burstMat)
    constellationGroup.add(burstPoints)

    // Shooting star with shimmering tail
    const meteorGroup = new THREE.Group()
    meteorGroup.visible = false
    const meteorHead = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.16, 16, 16)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#fffbe8' })),
    )
    const meteorGlow = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffe29c',
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    meteorGlow.scale.set(1.4, 1.4, 1)
    const meteorTail = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.12, 2.5, 14)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffd285', transparent: true, opacity: 0.72 })),
    )
    meteorTail.rotation.z = Math.PI / 2
    meteorTail.position.x = -1.25
    meteorGroup.add(meteorHead, meteorGlow, meteorTail)
    scene.add(meteorGroup)

    // === RAYCASTER (supports click/tap AND desktop drag-connect across stars) ===
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let isPointerDragging = false
    let lastDraggedStar: number | null = null

    const castAtEvent = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      return raycaster.intersectObjects(interactiveMeshes, false)
    }

    const handlePointerMove = (e: PointerEvent) => {
      const hits = castAtEvent(e)
      const curMode = stateRef.current.mode

      let nextHoverPlanet: number | null = null
      if (hits.length > 0 && curMode === 'planets') {
        const hitP = hits.find((h) => typeof h.object.userData?.planetId === 'number')
        if (hitP) nextHoverPlanet = hitP.object.userData.planetId as number
      }
      hoveredPlanetRef.current = nextHoverPlanet

      const validCursor =
        (curMode === 'planets' && nextHoverPlanet !== null) ||
        (curMode === 'constellation' &&
          hits.some(
            (h) =>
              typeof h.object.userData?.targetStarIndex === 'number' ||
              Boolean(h.object.userData?.decorativeStar),
          ))
      renderer.domElement.style.cursor = validCursor ? 'pointer' : 'default'

      // Desktop drag-connect across heart stars
      if (isPointerDragging && curMode === 'constellation') {
        const starHit = hits.find((h) => typeof h.object.userData?.targetStarIndex === 'number')
        if (starHit) {
          const idx = starHit.object.userData.targetStarIndex as number
          if (idx !== lastDraggedStar) {
            lastDraggedStar = idx
            callbacksRef.current.onTapTargetStar(idx)
          }
        }
      }
    }

    const handlePointerDown = (e: PointerEvent) => {
      const hits = castAtEvent(e)
      const curMode = stateRef.current.mode
      if (curMode === 'planets') {
        const planetHit = hits.find((h) => typeof h.object.userData?.planetId === 'number')
        if (planetHit) {
          callbacksRef.current.onSelectPlanet(planetHit.object.userData.planetId as number)
        }
      } else if (curMode === 'constellation') {
        isPointerDragging = true
        const targetHit = hits.find((h) => typeof h.object.userData?.targetStarIndex === 'number')
        if (targetHit) {
          const idx = targetHit.object.userData.targetStarIndex as number
          lastDraggedStar = idx
          callbacksRef.current.onTapTargetStar(idx)
        } else if (hits.some((h) => Boolean(h.object.userData?.decorativeStar))) {
          callbacksRef.current.onTapDecorativeStar()
        }
      }
    }

    const handlePointerUp = () => {
      isPointerDragging = false
      lastDraggedStar = null
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)

    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 420
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 1.05 ? 60 : 48
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)
    handleResize()

    let rafId = 0
    const clock = new THREE.Clock()
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()
      const { mode: curMode, activePlanetId: curPid, connectedStarIndices: cIndices } = stateRef.current
      const isPortrait = camera.aspect < 1.05

      // 1. Intro sequence timeline: stars fade in -> camera rises -> dome opens revealing deep space
      const starTargetOpacity = curMode === 'intro' ? Math.min(0.9, Math.max(0.05, (elapsed - 0.3) * 0.45)) : 0.92
      bgStarsMat.opacity += (starTargetOpacity - bgStarsMat.opacity) * 0.05

      const targetOpen = curMode === 'intro' ? Math.min(1, Math.max(0, (elapsed - 1.4) / 2.2)) : 1.0
      shutterL.position.x += (-targetOpen * 8.2 - shutterL.position.x) * 0.055
      shutterR.position.x += (targetOpen * 8.2 - shutterR.position.x) * 0.055
      observatoryGroup.visible = curMode === 'intro' || shutterL.position.x > -7.8

      galaxyPoints.rotation.y += dt * 0.025
      nebulaSprites.forEach((ns, idx) => {
        ns.material.opacity = 0.22 + Math.sin(elapsed * 0.5 + idx) * 0.04
      })

      // 2. Planets visibility: hidden during intro; visible in planets + distant during heart completion/letter
      const cDone = cIndices.length >= DAY12_HEART_STARS.length
      const showPlanets = curMode === 'planets' || (curMode === 'constellation' && cDone) || curMode === 'letter'
      planetsGroup.visible = showPlanets
      planetsGroup.position.set(0, 0, curMode === 'planets' ? 0 : -11.5)
      planetsGroup.scale.setScalar(curMode === 'planets' ? 1 : 0.72)

      planets.forEach((pl) => {
        const hovered = hoveredPlanetRef.current === pl.id && curMode === 'planets'
        const active = curPid === pl.id && curMode === 'planets'
        pl.mesh.rotation.y += dt * 0.38
        if (pl.extras) pl.extras.rotation.y += dt * 0.75

        const ang = pl.orbitAngle + elapsed * pl.orbitSpeed
        const targetX = Math.cos(ang) * pl.orbitRadius
        const targetZ = Math.sin(ang) * pl.orbitRadius * 0.62
        const targetY = pl.baseY + Math.sin(elapsed * 1.15 + pl.id) * 0.08 + (hovered ? 0.14 : 0)
        pl.group.position.x += (targetX - pl.group.position.x) * 0.06
        pl.group.position.y += (targetY - pl.group.position.y) * 0.08
        pl.group.position.z += ((targetZ + (hovered ? 0.35 : 0)) - pl.group.position.z) * 0.08

        const targetScale = hovered ? 1.12 : active ? 1.08 : 1.0
        pl.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12)
        ;(pl.outlineRing.material as THREE.MeshBasicMaterial).opacity +=
          ((hovered || active ? 0.85 : 0.0) - (pl.outlineRing.material as THREE.MeshBasicMaterial).opacity) * 0.15
        pl.outlineRing.lookAt(camera.position)

        if (pl.id === 4 && pl.pulseDotRing) {
          pl.atmosphere.material.opacity = 0.42 + Math.sin(elapsed * 2.4) * 0.18
        } else {
          pl.atmosphere.material.opacity += ((hovered || active ? 0.78 : 0.48) - pl.atmosphere.material.opacity) * 0.12
        }
      })

      // 3. Constellation state & progressive line growth
      const showConst = curMode === 'constellation' || curMode === 'shootingStar' || curMode === 'letter'
      constellationGroup.visible = showConst
      if (showConst) {
        if (errTimerRef.current > 0) errTimerRef.current = Math.max(0, errTimerRef.current - dt * 2.4)
        if (edgeGrowRef.current < 1) edgeGrowRef.current = Math.min(1, edgeGrowRef.current + dt * 2.6)
        if (waveTimeRef.current >= 0) waveTimeRef.current += dt * 0.9

        const activeCount = curMode === 'constellation' ? cIndices.length : DAY12_HEART_STARS.length
        const complete = activeCount >= DAY12_HEART_STARS.length
        const expectedNext = complete ? -1 : activeCount

        // Update connected edges (if N>=2, edges 0..N-2 are active; if complete (N=10), all 10 edges 0..9 active!)
        const activeEdgeCount = complete ? DAY12_HEART_STARS.length : Math.max(0, activeCount - 1)
        edgeLines.forEach((ed, idx) => {
          if (idx < activeEdgeCount) {
            ed.line.visible = true
            const isNewest = idx === activeEdgeCount - 1 && edgeGrowRef.current < 1
            const p = isNewest ? edgeGrowRef.current : 1
            const attr = ed.geo.getAttribute('position') as THREE.BufferAttribute
            attr.setXYZ(1, THREE.MathUtils.lerp(ed.start.x, ed.end.x, p), THREE.MathUtils.lerp(ed.start.y, ed.end.y, p), 0)
            attr.needsUpdate = true
            const waveHighlight =
              complete && waveTimeRef.current >= 0
                ? 0.72 + Math.max(0, Math.sin(waveTimeRef.current * 4 - idx * 0.55)) * 0.28
                : 0.92
            ed.mat.opacity = waveHighlight
          } else {
            ed.line.visible = false
          }
        })

        constStars.forEach((st, idx) => {
          const isLinked = complete || cIndices.includes(idx)
          const isNext = idx === expectedNext
          if (errTimerRef.current > 0 && !isLinked && !isNext) {
            st.mat.emissive.set('#ff6a8b')
            st.mat.emissiveIntensity = 1.4 * errTimerRef.current
          } else {
            st.mat.emissive.set('#ffbe60')
            st.mat.emissiveIntensity = isLinked ? 1.8 : isNext ? 1.2 + Math.sin(elapsed * 4) * 0.35 : 0.45
          }
          st.mesh.rotation.y = elapsed * 0.9
          st.mesh.rotation.x = Math.sin(elapsed * 0.6 + idx) * 0.2
          ;(st.guideRing.material as THREE.MeshBasicMaterial).opacity = isNext ? 0.55 + Math.sin(elapsed * 4.5) * 0.35 : 0
          st.halo.material.opacity = isLinked ? 0.85 : isNext ? 0.65 : 0.28
        })

        decoStars.forEach((ds, idx) => {
          ;(ds.material as THREE.MeshBasicMaterial).opacity = 0.32 + Math.sin(elapsed * 1.8 + idx) * 0.18
        })

        // Completion golden sparkle particles around heart
        burstMat.opacity += ((complete ? 0.85 : 0) - burstMat.opacity) * 0.06
        if (complete) {
          const bAttr = burstGeo.getAttribute('position') as THREE.BufferAttribute
          for (let i = 0; i < burstCount; i++) {
            const b = burstSeeds[i]
            const t = (elapsed * 0.6 + b.ph) % 1
            bAttr.setXYZ(i, b.ox + b.dx * t, b.oy + b.dy * t + t * 0.35, Math.sin(b.ph + elapsed) * 0.2)
          }
          bAttr.needsUpdate = true
        }
      }

      // 4. Camera & Shooting star choreography
      if (curMode === 'intro') {
        const rise = Math.min(1, elapsed / 2.6)
        desiredCamPos.set(Math.sin(elapsed * 0.25) * 0.25, -0.4 + rise * 2.1, 10.6 - rise * 2.8)
        desiredLook.set(0, 0.85 + rise * 1.15, -2.5)
      } else if (curMode === 'planets' && curPid !== null) {
        const targetPl = planets.find((x) => x.id === curPid)
        if (targetPl) {
          const pPos = targetPl.group.position
          desiredCamPos.set(pPos.x * 0.78, pPos.y + 0.28, pPos.z + (isPortrait ? 3.45 : 2.35))
          desiredLook.copy(pPos)
        }
      } else if (curMode === 'planets') {
        desiredCamPos.set(Math.sin(elapsed * 0.14) * 0.35, isPortrait ? 2.55 : 1.95, isPortrait ? 10.4 : 7.45)
        desiredLook.set(0, 1.15, 0)
      } else if (curMode === 'shootingStar') {
        const cycle = (elapsed * 0.38) % 1
        const mx = -5.6 + cycle * 11.2
        const my = 3.5 - cycle * 1.65
        meteorGroup.position.set(mx, my, -1.5)
        meteorGroup.rotation.z = -0.15
        // Camera tracks shooting star briefly mid-streak, then returns toward constellation
        const trackWeight = Math.sin(cycle * Math.PI) * 0.45
        desiredCamPos.set(mx * trackWeight * 0.35, 1.45 + trackWeight * 0.6, isPortrait ? 6.8 : 5.1)
        desiredLook.set(mx * trackWeight * 0.45, 1.42 + trackWeight * 0.5, 0)
      } else if (curMode === 'constellation') {
        const cDoneZoom = cIndices.length >= DAY12_HEART_STARS.length ? -0.75 : 0
        desiredCamPos.set(Math.sin(elapsed * 0.15) * 0.22, 1.4, (isPortrait ? 6.95 : 5.2) + cDoneZoom)
        desiredLook.set(0, 1.4, 0)
      } else {
        desiredCamPos.set(Math.sin(elapsed * 0.14) * 0.3, 1.55, isPortrait ? 7.3 : 5.45)
        desiredLook.set(0, 1.35, 0)
      }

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
      window.removeEventListener('pointerup', handlePointerUp)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#060814] text-center text-[#FFF8F0]">
        <p className="font-display text-lg">Un universo con tu nombre ✨</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Observatorio 3D con cinco planetas y constelación de corazón"
    />
  )
}
