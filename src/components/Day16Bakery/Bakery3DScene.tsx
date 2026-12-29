import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  DAY16_DESSERTS,
  DAY_16_MASTER_TEXT,
  LEMON_BATTER_INGREDIENTS,
  LEMON_FROSTING_INGREDIENTS,
  SMORES_INGREDIENTS,
  TIRAMISU_CREAM_INGREDIENTS,
  type Day16DessertId,
  type Day16FSMState,
  type LemonDecorKind,
  type PlacedLemonDecor,
} from '../../data/day16Bakery'
import type { Day16BakeryProgress } from '../../hooks/useAdventProgress'

export interface Bakery3DSceneProps {
  progress: Day16BakeryProgress
  hoveredDessert: Day16DessertId | null
  activeMixing: boolean
  activeToasting: boolean
  dippingProgress: number
  isOverSoaked?: boolean
  siftingCocoa: boolean
  pouringIntoMold?: boolean
  pouringGlaze?: boolean
  showcaseSpin?: boolean
  activeDecorKind?: LemonDecorKind
  prefersReduced?: boolean
  onHoverDessert?: (id: Day16DessertId | null) => void
  onSelectDessert3D?: (id: Day16DessertId) => void
  onDropIngredient3D?: (ingredientId: string) => void
  onPlaceLemonDecor3D?: (x: number, z: number) => void
  onIntroFinished?: () => void
}

function createSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 512, 128)
  g.addColorStop(0, '#fff9f1')
  g.addColorStop(1, '#f8e2e8')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 128)
  ctx.strokeStyle = '#d4a65e'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 492, 108)
  ctx.fillStyle = '#792d47'
  ctx.font = 'bold 26px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(DAY_16_MASTER_TEXT.signTitle, 256, 66)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createCheckeredFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  const sq = 64
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#fcf2e7' : '#f1d8de'
      ctx.fillRect(x * sq, y * sq, sq, sq)
      ctx.strokeStyle = 'rgba(170,120,110,0.14)'
      ctx.strokeRect(x * sq, y * sq, sq, sq)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 7)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, 'rgba(255, 247, 222, 1)')
  g.addColorStop(0.38, 'rgba(246, 200, 128, 0.48)')
  g.addColorStop(1, 'rgba(246, 200, 128, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function buildDetailedSmoresModel(toastLevel = 70, assembled = true): THREE.Group {
  const g = new THREE.Group()
  const crackerMat = new THREE.MeshStandardMaterial({ color: '#d6a063', roughness: 0.72 })
  const chocMat = new THREE.MeshStandardMaterial({ color: '#522b1e', roughness: 0.28 })

  const botCracker = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), crackerMat)
  botCracker.position.y = 0.025
  botCracker.castShadow = true
  g.add(botCracker)

  const choc = new THREE.Mesh(
    new THREE.BoxGeometry(assembled ? 0.4 : 0.36, assembled ? 0.045 : 0.055, assembled ? 0.4 : 0.36),
    chocMat,
  )
  choc.position.y = 0.072
  choc.castShadow = true
  g.add(choc)

  // Toasted marshmallow
  const tNorm = THREE.MathUtils.clamp(toastLevel / 100, 0, 1)
  const mColor = new THREE.Color('#fff9f1')
  if (tNorm > 0.2) {
    mColor.lerp(new THREE.Color('#e8b26a'), Math.min(1, (tNorm - 0.2) * 1.1))
  }
  if (tNorm > 0.85) {
    mColor.lerp(new THREE.Color('#4b2b1d'), (tNorm - 0.85) * 4.5)
  }
  const mallowMat = new THREE.MeshStandardMaterial({ color: mColor, roughness: 0.45 })
  const mallow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, assembled ? 0.12 : 0.17, 20),
    mallowMat,
  )
  mallow.position.y = assembled ? 0.145 : 0.17
  mallow.castShadow = true
  g.add(mallow)

  if (assembled) {
    const topCracker = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), crackerMat)
    topCracker.position.y = 0.23
    topCracker.rotation.set(0.03, 0.06, -0.02)
    topCracker.castShadow = true
    g.add(topCracker)
  }
  return g
}

function buildDetailedTiramisuModel(layersCount = 4, cocoaPct = 100): THREE.Group {
  const g = new THREE.Group()
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
  })
  const cup = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.46), glassMat)
  cup.position.y = 0.17
  g.add(cup)

  const biscuitMat = new THREE.MeshStandardMaterial({ color: '#7a4d34', roughness: 0.78 })
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff7ea', roughness: 0.36 })

  if (layersCount >= 1) {
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.065, 0.41), biscuitMat)
    l1.position.y = 0.05
    g.add(l1)
  }
  if (layersCount >= 2) {
    const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.068, 0.41), creamMat)
    l2.position.y = 0.12
    g.add(l2)
  }
  if (layersCount >= 3) {
    const l3 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.065, 0.41), biscuitMat)
    l3.position.y = 0.19
    g.add(l3)
  }
  if (layersCount >= 4) {
    const l4 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.07, 0.41), creamMat)
    l4.position.y = 0.26
    g.add(l4)
  }

  if (cocoaPct > 5) {
    const cNorm = THREE.MathUtils.clamp(cocoaPct / 100, 0, 1)
    const cocoaColor = new THREE.Color('#fff5e6').lerp(new THREE.Color('#5a3021'), cNorm)
    const dust = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.014, 0.4),
      new THREE.MeshStandardMaterial({ color: cocoaColor, roughness: 0.92 }),
    )
    dust.position.y = 0.305
    g.add(dust)
  }
  return g
}

function buildLemonDecorPiece(kind: LemonDecorKind): THREE.Group {
  const g = new THREE.Group()
  if (kind === 'rodaja_limon') {
    const peel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.018, 16),
      new THREE.MeshStandardMaterial({ color: '#e9d64e', roughness: 0.45 }),
    )
    const pulp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: '#fff7ba', roughness: 0.35 }),
    )
    peel.rotation.x = 0.35
    pulp.rotation.x = 0.35
    peel.position.y = 0.025
    pulp.position.y = 0.026
    g.add(peel, pulp)
  } else if (kind === 'ralladura_decor') {
    for (let i = 0; i < 4; i++) {
      const speck = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.008, 0.01),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#d8e24e' : '#8dad3b', roughness: 0.6 }),
      )
      speck.position.set((i - 1.5) * 0.014, 0.008, ((i % 2) - 0.5) * 0.016)
      speck.rotation.y = i * 0.8
      g.add(speck)
    }
  } else if (kind === 'pico_crema') {
    const dollop = new THREE.Mesh(
      new THREE.ConeGeometry(0.042, 0.075, 14),
      new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.3 }),
    )
    dollop.position.y = 0.036
    g.add(dollop)
  } else {
    const flowerCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 8),
      new THREE.MeshStandardMaterial({ color: '#f3d469', roughness: 0.3 }),
    )
    flowerCenter.position.y = 0.02
    g.add(flowerCenter)
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2
      const petal = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshStandardMaterial({ color: '#f5b8c7', roughness: 0.45 }),
      )
      petal.scale.y = 0.45
      petal.position.set(Math.cos(a) * 0.03, 0.014, Math.sin(a) * 0.03)
      g.add(petal)
    }
  }
  return g
}

function buildDetailedLemonCakeModel(
  glazed = true,
  decorList: PlacedLemonDecor[] = [],
  bakedTint = true,
): THREE.Group {
  const g = new THREE.Group()
  const sponge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.22, 28),
    new THREE.MeshStandardMaterial({
      color: bakedTint ? '#edd68a' : '#f5e7a6',
      roughness: 0.72,
    }),
  )
  sponge.position.y = 0.11
  sponge.castShadow = true
  sponge.receiveShadow = true
  g.add(sponge)

  if (glazed) {
    const glaze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.335, 0.335, 0.055, 28),
      new THREE.MeshStandardMaterial({ color: '#faf1ad', roughness: 0.25 }),
    )
    glaze.position.y = 0.22
    glaze.castShadow = true
    g.add(glaze)
  }

  for (const item of decorList) {
    const d = buildLemonDecorPiece(item.kind)
    d.position.set(item.x, glazed ? 0.25 : 0.22, item.z)
    d.rotation.y = item.rotation
    g.add(d)
  }
  return g
}

function buildIngredientPropMesh(color: string, accent: string, id: string): THREE.Group {
  const g = new THREE.Group()
  const mainMat = new THREE.MeshStandardMaterial({ color, roughness: 0.45 })
  const accMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.5 })

  if (id === 'galleta') {
    const cracker = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), mainMat)
    cracker.position.y = 0.025
    g.add(cracker)
  } else if (id === 'chocolate') {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.18), mainMat)
    bar.position.y = 0.025
    g.add(bar)
  } else if (id === 'malvavisco') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 18), mainMat)
    m.position.y = 0.07
    g.add(m)
  } else if (id.includes('limon') || id.includes('ralladura')) {
    const lemon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 12), mainMat)
    lemon.scale.set(1.2, 0.9, 0.9)
    lemon.position.y = 0.075
    g.add(lemon)
  } else if (id === 'huevos') {
    for (const ex of [-0.045, 0.045]) {
      const egg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), accMat)
      egg.scale.set(0.85, 1.2, 0.85)
      egg.position.set(ex, 0.06, 0)
      g.add(egg)
    }
  } else {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.13, 16), accMat)
    cup.position.y = 0.065
    const inside = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), mainMat)
    inside.scale.y = 0.6
    inside.position.y = 0.13
    g.add(cup, inside)
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true
  })
  return g
}

export function Bakery3DScene(props: Bakery3DSceneProps) {
  const { progress } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const [fadeOpacity, setFadeOpacity] = useState(
    progress.fsmState === 'INTRO_FACHADA' ? 1 : 0,
  )

  const stateRef = useRef(props)
  useEffect(() => {
    stateRef.current = props
  }, [props])

  useEffect(() => {
    if (progress.fsmState !== 'INTRO_FACHADA') {
      setFadeOpacity(0)
      return
    }
    setFadeOpacity(1)
    const t = window.setTimeout(() => setFadeOpacity(0), 200)
    return () => window.clearTimeout(t)
  }, [progress.fsmState])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 720, container.clientHeight || 420)
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.07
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
    scene.background = new THREE.Color('#f4d8dc')
    scene.fog = new THREE.FogExp2('#f4d8dc', 0.021)

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 720) / (container.clientHeight || 420),
      0.1,
      65,
    )
    camera.position.set(0, 2.35, 8.8)
    const lookTarget = new THREE.Vector3(0, 1.8, 3.8)
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d)
      return d
    }

    const floorTex = track(createCheckeredFloorTexture())
    const signTex = track(createSignTexture())
    const glowTex = track(createGlowTexture())

    // --- LIGHTING ---
    const hemi = new THREE.HemisphereLight('#fff5eb', '#cfa3ac', 1.05)
    scene.add(hemi)

    const sunDir = new THREE.DirectionalLight('#ffe4c4', 1.18)
    sunDir.position.set(4, 7.5, 5.5)
    sunDir.castShadow = true
    sunDir.shadow.mapSize.set(1024, 1024)
    sunDir.shadow.bias = -0.0005
    scene.add(sunDir)

    const interiorLamp = new THREE.PointLight('#ffdca8', 2.0, 14, 1.35)
    interiorLamp.position.set(0, 3.2, 0.2)
    scene.add(interiorLamp)

    const vitrineSpot = new THREE.PointLight('#fff0cc', 1.4, 6, 1.5)
    vitrineSpot.position.set(-2.35, 2.35, -1.2)
    scene.add(vitrineSpot)

    const benchSpot = new THREE.PointLight('#fff2d6', 1.65, 6.5, 1.5)
    benchSpot.position.set(0.35, 2.55, 0.5)
    scene.add(benchSpot)

    const ovenLight = new THREE.PointLight('#ff9442', 0, 3.5, 1.5)
    ovenLight.position.set(2.55, 1.2, -1.2)
    scene.add(ovenLight)

    const tableForTwoLight = new THREE.PointLight('#ffcf96', 0.9, 6.5, 1.4)
    tableForTwoLight.position.set(-0.15, 2.15, -2.08)
    scene.add(tableForTwoLight)

    // --- ARCHITECTURAL WORLD ---
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(16, 18)),
      track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Sidewalk & brick path
    const sidewalk = new THREE.Mesh(
      track(new THREE.BoxGeometry(14, 0.06, 6.5)),
      track(new THREE.MeshStandardMaterial({ color: '#e3d5c8', roughness: 0.85 })),
    )
    sidewalk.position.set(0, 0.03, 7.2)
    sidewalk.receiveShadow = true
    scene.add(sidewalk)

    const entryPath = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.1, 0.075, 4.2)),
      track(new THREE.MeshStandardMaterial({ color: '#efd9dc', roughness: 0.8 })),
    )
    entryPath.position.set(0, 0.038, 6.1)
    scene.add(entryPath)

    const creamMat = track(new THREE.MeshStandardMaterial({ color: '#fdf2e5', roughness: 0.78 }))
    const pinkMat = track(new THREE.MeshStandardMaterial({ color: '#efc6d0', roughness: 0.78 }))
    const woodMat = track(new THREE.MeshStandardMaterial({ color: '#865640', roughness: 0.5 }))
    const darkWoodMat = track(new THREE.MeshStandardMaterial({ color: '#613c2b', roughness: 0.48 }))
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: '#dfb66d', roughness: 0.26, metalness: 0.82 }),
    )
    const sageMat = track(new THREE.MeshStandardMaterial({ color: '#789c78', roughness: 0.78 }))
    const ceramicMat = track(new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.26 }))

    // Back & Side Walls
    const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(11, 4.4, 0.2)), pinkMat)
    backWall.position.set(0, 2.2, -3.2)
    backWall.receiveShadow = true
    scene.add(backWall)

    for (const [wx] of [[-4.6], [4.6]]) {
      const side = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 4.4, 9)), creamMat)
      side.position.set(wx, 2.2, 0.8)
      side.receiveShadow = true
      scene.add(side)
    }

    // --- EXTERIOR FACADE (z = 4.1) ---
    const facadeGroup = new THREE.Group()
    facadeGroup.position.set(0, 0, 4.1)
    scene.add(facadeGroup)

    for (const fx of [-2.6, 2.6]) {
      const lower = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 1.05, 0.26)), pinkMat)
      lower.position.set(fx, 0.52, 0)
      const upper = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.9, 0.26)), creamMat)
      upper.position.set(fx, 3.7, 0)
      const pillarOut = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 0.28)), creamMat)
      pillarOut.position.set(fx + (fx < 0 ? -1.55 : 1.55), 2.1, 0)
      const pillarIn = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 4.2, 0.28)), creamMat)
      pillarIn.position.set(fx + (fx < 0 ? 1.55 : -1.55), 2.1, 0)
      const winGlass = new THREE.Mesh(
        track(new THREE.PlaneGeometry(2.85, 2.1)),
        track(
          new THREE.MeshPhysicalMaterial({
            color: '#fff2e6',
            transparent: true,
            opacity: 0.24,
            roughness: 0.1,
          }),
        ),
      )
      winGlass.position.set(fx, 2.15, 0)
      // Exterior miniature display sill pastries
      const sill = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.08, 0.36)), woodMat)
      sill.position.set(fx, 1.06, 0.08)
      facadeGroup.add(lower, upper, pillarOut, pillarIn, winGlass, sill)
    }

    const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(2.1, 1.65, 0.26)), creamMat)
    lintel.position.set(0, 3.35, 0)
    facadeGroup.add(lintel)

    // Facade luminous sign
    const signMat = track(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: '#ffdcb8',
        emissiveIntensity: 0.22,
        roughness: 0.28,
      }),
    )
    const signBoard = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, 0.88, 0.14)), signMat)
    signBoard.position.set(0, 3.38, 0.2)
    facadeGroup.add(signBoard)

    // Awning + subtle golden hearts on facade trim
    const awning = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.14, 0.85)), pinkMat)
    awning.position.set(0, 2.74, 0.44)
    awning.rotation.x = 0.25
    facadeGroup.add(awning)

    for (const hx of [-2.4, 2.4]) {
      const heartAccent = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.11, 0)), brassMat)
      heartAccent.position.set(hx, 3.38, 0.22)
      facadeGroup.add(heartAccent)
    }

    // Hinged Double Wooden Doors
    const doorPivotL = new THREE.Group()
    doorPivotL.position.set(-0.92, 0, 0)
    facadeGroup.add(doorPivotL)
    const doorL = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.52, 0.1)), woodMat)
    doorL.position.set(0.45, 1.26, 0)
    const knobL = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 10)), brassMat)
    knobL.position.set(0.8, 1.15, 0.08)
    doorPivotL.add(doorL, knobL)

    const doorPivotR = new THREE.Group()
    doorPivotR.position.set(0.92, 0, 0)
    facadeGroup.add(doorPivotR)
    const doorR = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.52, 0.1)), woodMat)
    doorR.position.set(-0.45, 1.26, 0)
    const knobR = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 10)), brassMat)
    knobR.position.set(-0.8, 1.15, 0.08)
    doorPivotR.add(doorR, knobR)

    // Exterior Flower Plants (sage greens & dusty pink flowers)
    for (const px of [-1.42, 1.42, -3.55, 3.55]) {
      const pot = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16)),
        track(new THREE.MeshStandardMaterial({ color: '#d79e82', roughness: 0.7 })),
      )
      pot.position.set(px, 0.18, 0.5)
      const leaves = new THREE.Mesh(track(new THREE.SphereGeometry(0.3, 14, 12)), sageMat)
      leaves.position.set(px, 0.55, 0.5)
      const flower = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.075, 10, 8)),
        track(new THREE.MeshStandardMaterial({ color: '#f3a6ba', roughness: 0.6 })),
      )
      flower.position.set(px + 0.1, 0.72, 0.64)
      facadeGroup.add(pot, leaves, flower)
    }

    // --- BACK SHELVES WITH JARS + HANGING PENDANT LAMPS ---
    for (const px of [-2.2, 0.4, 2.4]) {
      const cord = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8)), brassMat)
      cord.position.set(px, 3.9, 0.2)
      const shade = new THREE.Mesh(
        track(new THREE.ConeGeometry(0.26, 0.22, 18, 1, true)),
        track(
          new THREE.MeshStandardMaterial({
            color: '#fff1db',
            emissive: '#ffd28e',
            emissiveIntensity: 0.55,
            side: THREE.DoubleSide,
          }),
        ),
      )
      shade.position.set(px, 3.4, 0.2)
      scene.add(cord, shade)
    }

    for (const sy of [1.8, 2.45]) {
      const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.07, 0.34)), darkWoodMat)
      shelf.position.set(1.2, sy, -2.95)
      scene.add(shelf)
      for (let j = 0; j < 4; j++) {
        const jar = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 16)),
          track(
            new THREE.MeshPhysicalMaterial({
              color: '#fff7ee',
              transparent: true,
              opacity: 0.48,
              roughness: 0.1,
            }),
          ),
        )
        jar.position.set(0.3 + j * 0.6, sy + 0.17, -2.95)
        const lid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 16)), brassMat)
        lid.position.set(jar.position.x, sy + 0.31, -2.95)
        scene.add(jar, lid)
      }
    }

    // --- 3-DESSERT GLASS VITRINE (x = -2.35, z = -0.8) ---
    const vitrineGroup = new THREE.Group()
    vitrineGroup.position.set(-2.35, 0, -0.85)
    vitrineGroup.rotation.y = 0.28
    scene.add(vitrineGroup)

    const vitBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 0.98, 1.0)), woodMat)
    vitBase.position.y = 0.49
    vitBase.castShadow = true
    vitBase.receiveShadow = true
    vitrineGroup.add(vitBase)

    const vitGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.82, 0.84, 0.92)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.18,
          roughness: 0.08,
        }),
      ),
    )
    vitGlass.position.y = 1.4
    vitrineGroup.add(vitGlass)

    // Three Display Pedestals + 3 Exclusive 3D Showcase Desserts
    const vitrineHitTargets: THREE.Mesh[] = []
    const vitrineDessertRigs: Array<{
      id: Day16DessertId
      group: THREE.Group
      pedestalMat: THREE.MeshStandardMaterial
      basePos: THREE.Vector3
    }> = []

    const vitrinePositions: Record<Day16DessertId, number> = {
      smores: -0.9,
      tiramisu: 0,
      torta_limon: 0.9,
    }

    DAY16_DESSERTS.forEach((d) => {
      const px = vitrinePositions[d.id]
      const pedMat = track(
        new THREE.MeshStandardMaterial({
          color: '#fff5e6',
          emissive: '#ffd289',
          emissiveIntensity: 0.06,
          roughness: 0.3,
        }),
      )
      const pedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 24)), pedMat)
      pedestal.position.set(px, 1.01, 0)
      vitrineGroup.add(pedestal)

      const model =
        d.id === 'smores'
          ? buildDetailedSmoresModel(75, true)
          : d.id === 'tiramisu'
            ? buildDetailedTiramisuModel(4, 100)
            : buildDetailedLemonCakeModel(
                true,
                [
                  { id: 'v1', kind: 'rodaja_limon', x: 0, z: 0, rotation: 0.4 },
                  { id: 'v2', kind: 'pico_crema', x: -0.14, z: 0.1, rotation: 0 },
                  { id: 'v3', kind: 'ralladura_decor', x: 0.14, z: -0.08, rotation: 0.8 },
                ],
                true,
              )
      const hit = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.36, 12, 10)),
        track(new THREE.MeshBasicMaterial({ visible: false })),
      )
      hit.position.y = 0.18
      hit.userData.dessertId = d.id
      model.add(hit)
      vitrineHitTargets.push(hit)

      const basePos = new THREE.Vector3(px, 1.05, 0)
      model.position.copy(basePos)
      vitrineGroup.add(model)
      vitrineDessertRigs.push({
        id: d.id,
        group: model,
        pedestalMat: pedMat,
        basePos,
      })
    })

    // --- PREPARATION COUNTER (x = 0.45, z = 0.4) ---
    const prepBench = new THREE.Group()
    prepBench.position.set(0.45, 0, 0.4)
    scene.add(prepBench)

    const benchBody = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.96, 1.5)), darkWoodMat)
    benchBody.position.y = 0.48
    benchBody.castShadow = true
    benchBody.receiveShadow = true
    const benchTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 0.08, 1.6)), ceramicMat)
    benchTop.position.y = 1.0
    benchTop.receiveShadow = true
    prepBench.add(benchBody, benchTop)

    // --- STANDING BAKERY OVEN (x = 2.65, z = -1.4) ---
    const ovenGroup = new THREE.Group()
    ovenGroup.position.set(2.65, 0, -1.4)
    ovenGroup.rotation.y = -0.35
    scene.add(ovenGroup)

    const ovenBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.4, 1.5, 1.0)),
      track(new THREE.MeshStandardMaterial({ color: '#f9efe3', roughness: 0.36 })),
    )
    ovenBody.position.y = 0.75
    ovenBody.castShadow = true
    const ovenInterior = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.0, 0.62)),
      track(new THREE.MeshBasicMaterial({ color: '#ff9642' })),
    )
    ovenInterior.position.set(0, 0.95, 0.505)
    ovenGroup.add(ovenBody, ovenInterior)

    const ovenDoorPivot = new THREE.Group()
    ovenDoorPivot.position.set(0, 0.6, 0.51)
    ovenGroup.add(ovenDoorPivot)
    const ovenDoor = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.7, 0.05)), brassMat)
    ovenDoor.position.set(0, 0.35, 0)
    const ovenGlass = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.84, 0.46)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: '#ffd8ba',
          transparent: true,
          opacity: 0.38,
          roughness: 0.1,
        }),
      ),
    )
    ovenGlass.position.set(0, 0.35, 0.03)
    ovenDoorPivot.add(ovenDoor, ovenGlass)

    // --- RECIPE DYNAMIC PROP GROUPS ON PREP BENCH ---
    const smoresWorkGroup = new THREE.Group()
    smoresWorkGroup.position.set(0, 1.04, 0)
    prepBench.add(smoresWorkGroup)

    const smoresTray = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.04, 0.6)), brassMat)
    smoresTray.position.set(-0.22, 0.02, 0.08)
    smoresWorkGroup.add(smoresTray)

    const smoresHeater = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 22)),
      track(new THREE.MeshStandardMaterial({ color: '#472a25', roughness: 0.4 })),
    )
    smoresHeater.position.set(0.45, 0.025, 0.05)
    const smoresCoilMat = track(
      new THREE.MeshStandardMaterial({
        color: '#8f4632',
        emissive: '#ff7d30',
        emissiveIntensity: 0.2,
      }),
    )
    const smoresCoil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.015, 20)), smoresCoilMat)
    smoresCoil.position.set(0.45, 0.055, 0.05)
    smoresWorkGroup.add(smoresHeater, smoresCoil)

    const smoresPreviewRing = new THREE.Mesh(
      track(new THREE.RingGeometry(0.22, 0.26, 24)),
      track(new THREE.MeshBasicMaterial({ color: '#e5a958', side: THREE.DoubleSide, transparent: true, opacity: 0.7 })),
    )
    smoresPreviewRing.rotation.x = -Math.PI / 2
    smoresPreviewRing.position.set(-0.22, 0.048, 0.08)
    smoresWorkGroup.add(smoresPreviewRing)

    const smoresBuiltContainer = new THREE.Group()
    smoresBuiltContainer.position.set(-0.22, 0.04, 0.08)
    smoresWorkGroup.add(smoresBuiltContainer)

    const smoresMallowOnHeater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.42 }),
    )
    smoresMallowOnHeater.position.set(0.45, 0.14, 0.05)
    smoresWorkGroup.add(smoresMallowOnHeater)

    // Tiramisu Prep Group
    const tiramisuWorkGroup = new THREE.Group()
    tiramisuWorkGroup.position.set(0, 1.04, 0)
    prepBench.add(tiramisuWorkGroup)

    const mixBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.24, 0.28, 28)), ceramicMat)
    mixBowl.position.set(-0.15, 0.14, 0.06)
    const creamFillMat = track(new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.35 }))
    const creamFill = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.28, 0.1, 24)), creamFillMat)
    creamFill.position.set(-0.15, 0.21, 0.06)
    const whiskGroup = new THREE.Group()
    whiskGroup.position.set(-0.15, 0.42, 0.06)
    for (let w = 0; w < 3; w++) {
      const blade = new THREE.Mesh(track(new THREE.TorusGeometry(0.08, 0.01, 8, 14)), brassMat)
      blade.rotation.y = (w / 3) * Math.PI
      blade.position.y = -0.14
      whiskGroup.add(blade)
    }
    tiramisuWorkGroup.add(mixBowl, creamFill, whiskGroup)

    const coffeeBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.18, 24)), ceramicMat)
    coffeeBowl.position.set(0.5, 0.09, 0.08)
    const coffeeLiquid = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 24)),
      track(new THREE.MeshStandardMaterial({ color: '#3b2016', roughness: 0.18 })),
    )
    coffeeLiquid.position.set(0.5, 0.15, 0.08)
    const dipBiscuitMat = track(new THREE.MeshStandardMaterial({ color: '#e5c191', roughness: 0.72 }))
    const dipBiscuit = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.055, 0.28)), dipBiscuitMat)
    dipBiscuit.position.set(0.5, 0.3, 0.08)
    tiramisuWorkGroup.add(coffeeBowl, coffeeLiquid, dipBiscuit)

    const tiramisuCupContainer = new THREE.Group()
    tiramisuCupContainer.position.set(-0.15, 0.0, 0.06)
    tiramisuWorkGroup.add(tiramisuCupContainer)

    const cocoaSifter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 18)), brassMat)
    cocoaSifter.position.set(-0.15, 0.56, 0.06)
    tiramisuWorkGroup.add(cocoaSifter)

    // Cocoa falling particles during B4
    const cocoaCount = 45
    const cocoaPos = new Float32Array(cocoaCount * 3)
    for (let i = 0; i < cocoaCount; i++) {
      cocoaPos[i * 3] = (Math.random() - 0.5) * 0.28 - 0.15
      cocoaPos[i * 3 + 1] = 0.24 + Math.random() * 0.28
      cocoaPos[i * 3 + 2] = (Math.random() - 0.5) * 0.28 + 0.06
    }
    const cocoaGeo = track(new THREE.BufferGeometry())
    cocoaGeo.setAttribute('position', new THREE.BufferAttribute(cocoaPos, 3))
    const cocoaParticles = new THREE.Points(
      cocoaGeo,
      track(new THREE.PointsMaterial({ color: '#5b3021', size: 0.032, transparent: true, opacity: 0.85 })),
    )
    tiramisuWorkGroup.add(cocoaParticles)

    // Lemon Cake Prep Group
    const lemonWorkGroup = new THREE.Group()
    lemonWorkGroup.position.set(0, 1.04, 0)
    prepBench.add(lemonWorkGroup)

    const lemonBowl = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.24, 0.28, 28)), ceramicMat)
    lemonBowl.position.set(-0.22, 0.14, 0.06)
    const lemonBatterMat = track(new THREE.MeshStandardMaterial({ color: '#f4e8b4', roughness: 0.36 }))
    const lemonBatter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.28, 0.1, 24)), lemonBatterMat)
    lemonBatter.position.set(-0.22, 0.2, 0.06)
    const lemonWhisk = whiskGroup.clone()
    lemonWhisk.position.set(-0.22, 0.42, 0.06)
    lemonWorkGroup.add(lemonBowl, lemonBatter, lemonWhisk)

    const lemonPan = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 28, 1, true)),
      brassMat,
    )
    lemonPan.position.set(0.45, 0.11, 0.06)
    const panFill = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 28)),
      track(new THREE.MeshStandardMaterial({ color: '#f2e29d', roughness: 0.4 })),
    )
    panFill.position.set(0.45, 0.09, 0.06)
    lemonWorkGroup.add(lemonPan, panFill)

    const pourStream = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.03, 0.02, 0.4, 12)),
      track(new THREE.MeshStandardMaterial({ color: '#f4e7ad', roughness: 0.3 })),
    )
    pourStream.position.set(0.45, 0.35, 0.06)
    lemonWorkGroup.add(pourStream)

    const lemonCakeContainer = new THREE.Group()
    lemonCakeContainer.position.set(0, 0.0, 0.05)
    lemonWorkGroup.add(lemonCakeContainer)

    // Draggable/tappable interactive ingredient props container + hit targets
    const interactivePropsGroup = new THREE.Group()
    interactivePropsGroup.position.set(0, 1.04, 0)
    prepBench.add(interactivePropsGroup)
    const ingredientHitTargets: THREE.Mesh[] = []
    const draggableEntries: Array<{
      id: string
      group: THREE.Group
      restPos: THREE.Vector3
      hovered: boolean
    }> = []

    const rebuildInteractiveIngredients = (defs: typeof SMORES_INGREDIENTS, placedIds: string[]) => {
      while (interactivePropsGroup.children.length > 0) {
        interactivePropsGroup.remove(interactivePropsGroup.children[0])
      }
      ingredientHitTargets.length = 0
      draggableEntries.length = 0

      const remaining = defs.filter((d) => !placedIds.includes(d.id))
      remaining.forEach((def, idx) => {
        const g = buildIngredientPropMesh(def.color, def.accent, def.id)
        const angle = (idx / Math.max(1, remaining.length)) * Math.PI - Math.PI * 0.5
        const rx = Math.sin(angle) * 0.85
        const rz = -0.35 + (idx % 2) * 0.48
        const restPos = new THREE.Vector3(rx, 0.02, rz)
        g.position.copy(restPos)

        const hit = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.18, 10, 8)),
          track(new THREE.MeshBasicMaterial({ visible: false })),
        )
        hit.position.y = 0.07
        hit.userData.ingredientId = def.id
        g.add(hit)
        ingredientHitTargets.push(hit)
        interactivePropsGroup.add(g)
        draggableEntries.push({ id: def.id, group: g, restPos, hovered: false })
      })
    }

    // Cake top invisible hit plane for C5 decoration
    const decorHitPlane = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.35, 0.35, 0.04, 24)),
      track(new THREE.MeshBasicMaterial({ visible: false })),
    )
    decorHitPlane.position.set(0, 0.27, 0.05)
    decorHitPlane.userData.isLemonCakeTop = true
    lemonWorkGroup.add(decorHitPlane)

    // --- PRESENTATION PEDESTAL (center of prepBench) ---
    const presentationPedestal = new THREE.Group()
    presentationPedestal.position.set(0, 1.04, 0.05)
    prepBench.add(presentationPedestal)
    const presPlate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.52, 0.48, 0.06, 28)), brassMat)
    presPlate.position.y = 0.03
    presentationPedestal.add(presPlate)
    const presDessertSlot = new THREE.Group()
    presDessertSlot.position.y = 0.06
    presentationPedestal.add(presDessertSlot)

    // --- ROMANTIC TABLE FOR TWO (back cozy dining alcove x = -0.15, z = -2.08) ---
    const tableForTwo = new THREE.Group()
    tableForTwo.position.set(-0.15, 0, -2.08)
    scene.add(tableForTwo)

    const bistroLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.24, 0.9, 18)), brassMat)
    bistroLeg.position.y = 0.45
    const bistroTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.92, 0.92, 0.06, 30)), ceramicMat)
    bistroTop.position.y = 0.92
    bistroTop.receiveShadow = true
    const tablecloth = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.0, 0.14, 30)), pinkMat)
    tablecloth.position.y = 0.87
    tableForTwo.add(bistroLeg, bistroTop, tablecloth)

    // Two chairs facing each other (empty — no people!)
    for (const [cx, rot] of [
      [-1.08, Math.PI / 2],
      [1.08, -Math.PI / 2],
    ]) {
      const chair = new THREE.Group()
      chair.position.set(cx, 0, 0)
      chair.rotation.y = rot
      const seat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 18)), woodMat)
      seat.position.y = 0.52
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.14, 0.5, 14)), brassMat)
      stem.position.y = 0.25
      const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.46, 0.06)), pinkMat)
      back.position.set(0, 0.78, -0.22)
      chair.add(seat, stem, back)
      tableForTwo.add(chair)
    }

    // Two plates, two warm steaming drinks, candles & floral vase
    const steamWisps: Array<{ sprite: THREE.Sprite; bx: number; bz: number; ph: number }> = []
    const candleFlames: THREE.Sprite[] = []
    for (const [px, pz] of [
      [-0.45, 0.1],
      [0.45, -0.1],
    ]) {
      const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.16, 0.025, 20)), ceramicMat)
      plate.position.set(px * 0.8, 0.96, pz * 0.8)
      const cup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.058, 0.13, 16)), ceramicMat)
      cup.position.set(px * 1.1, 1.02, pz * 1.35)
      tableForTwo.add(plate, cup)

      for (let s = 0; s < 3; s++) {
        const sp = new THREE.Sprite(
          track(new THREE.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false })),
        )
        sp.scale.set(0.14, 0.18, 1)
        sp.position.set(px * 1.1, 1.12 + s * 0.1, pz * 1.35)
        tableForTwo.add(sp)
        steamWisps.push({ sprite: sp, bx: px * 1.1, bz: pz * 1.35, ph: s * 0.9 + px })
      }
    }

    for (const cx of [-0.26, 0.26]) {
      const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.036, 0.14, 12)), ceramicMat)
      candle.position.set(cx, 1.02, -0.34)
      const flame = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ffd27a',
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
          }),
        ),
      )
      flame.scale.set(0.14, 0.18, 1)
      flame.position.set(cx, 1.13, -0.34)
      candleFlames.push(flame)
      tableForTwo.add(candle, flame)
    }

    // Center table dessert slot
    const tableDessertSlot = new THREE.Group()
    tableDessertSlot.position.set(0, 0.96, 0)
    tableForTwo.add(tableDessertSlot)

    // Floating warm golden ambient sparkles
    const spCount = 56
    const spPos = new Float32Array(spCount * 3)
    const spBase = new Float32Array(spCount * 3)
    for (let i = 0; i < spCount; i++) {
      const sx = (Math.random() - 0.5) * 7
      const sy = 0.8 + Math.random() * 2.5
      const sz = -2.8 + Math.random() * 7.5
      spPos[i * 3] = sx
      spPos[i * 3 + 1] = sy
      spPos[i * 3 + 2] = sz
      spBase[i * 3] = sx
      spBase[i * 3 + 1] = sy
      spBase[i * 3 + 2] = sz
    }
    const spGeo = track(new THREE.BufferGeometry())
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3))
    const sparkles = new THREE.Points(
      spGeo,
      track(
        new THREE.PointsMaterial({
          map: glowTex,
          color: '#ffe5ad',
          size: 0.088,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    scene.add(sparkles)

    // --- POINTER DRAG & RAYCASTING ---
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(-99, -99)
    let draggedId: string | null = null
    let pointerDownXY: { x: number; y: number } | null = null
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.12)
    const dragWorldPt = new THREE.Vector3()

    const updatePointer = (cx: number, cy: number) => {
      const r = renderer.domElement.getBoundingClientRect()
      pointer.x = ((cx - r.left) / r.width) * 2 - 1
      pointer.y = -((cy - r.top) / r.height) * 2 + 1
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY)
      const st = stateRef.current.progress.fsmState

      if (st === 'SELECCION_POSTRE') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(vitrineHitTargets, false)
        const hid = (hits[0]?.object?.userData?.dessertId as Day16DessertId | undefined) ?? null
        stateRef.current.onHoverDessert?.(hid)
        renderer.domElement.style.cursor = hid ? 'pointer' : 'default'
        return
      }

      if (draggedId) {
        raycaster.setFromCamera(pointer, camera)
        if (raycaster.ray.intersectPlane(dragPlane, dragWorldPt)) {
          const localPt = interactivePropsGroup.worldToLocal(dragWorldPt.clone())
          const entry = draggableEntries.find((d) => d.id === draggedId)
          if (entry) {
            entry.group.position.set(
              THREE.MathUtils.clamp(localPt.x, -1.35, 1.35),
              0.24,
              THREE.MathUtils.clamp(localPt.z, -0.65, 0.65),
            )
          }
        }
        renderer.domElement.style.cursor = 'grabbing'
        return
      }

      if (st === 'RECETA_SMORES' || st === 'RECETA_TIRAMISU' || st === 'RECETA_TORTA_LIMON') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(ingredientHitTargets, false)
        const hid = hits[0]?.object?.userData?.ingredientId as string | undefined
        draggableEntries.forEach((d) => {
          d.hovered = d.id === hid
        })
        renderer.domElement.style.cursor = hid
          ? 'grab'
          : st === 'RECETA_TORTA_LIMON' && stateRef.current.progress.lemonStage === 'C5_DECORAR'
            ? 'crosshair'
            : 'default'
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY }
      updatePointer(e.clientX, e.clientY)
      const st = stateRef.current.progress.fsmState
      if (st === 'RECETA_SMORES' || st === 'RECETA_TIRAMISU' || st === 'RECETA_TORTA_LIMON') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(ingredientHitTargets, false)
        const hid = hits[0]?.object?.userData?.ingredientId as string | undefined
        if (hid) {
          draggedId = hid
        }
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      const st = stateRef.current.progress.fsmState
      updatePointer(e.clientX, e.clientY)
      const moved = pointerDownXY ? Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y) : 0
      pointerDownXY = null

      if (draggedId) {
        const droppedId = draggedId
        draggedId = null
        // Drop anywhere cleanly within prep area or tap completes step
        const entry = draggableEntries.find((d) => d.id === droppedId)
        if (moved < 18 || !entry || Math.hypot(entry.group.position.x, entry.group.position.z) < 0.72) {
          stateRef.current.onDropIngredient3D?.(droppedId)
        } else {
          // Snap back gently if dragged far outside prep zone
          entry.group.position.copy(entry.restPos)
        }
        return
      }

      if (moved > 20) return

      if (st === 'SELECCION_POSTRE') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(vitrineHitTargets, false)
        const hid = hits[0]?.object?.userData?.dessertId as Day16DessertId | undefined
        if (hid) stateRef.current.onSelectDessert3D?.(hid)
        return
      }

      if (st === 'RECETA_TORTA_LIMON' && stateRef.current.progress.lemonStage === 'C5_DECORAR') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObject(decorHitPlane, false)
        if (hits.length > 0) {
          const localPt = lemonWorkGroup.worldToLocal(hits[0].point.clone())
          const r = Math.hypot(localPt.x, localPt.z - 0.05)
          const maxR = 0.25
          const dx = r > maxR ? (localPt.x / r) * maxR : localPt.x
          const dz = r > maxR ? ((localPt.z - 0.05) / r) * maxR : localPt.z - 0.05
          stateRef.current.onPlaceLemonDecor3D?.(Number(dx.toFixed(3)), Number(dz.toFixed(3)))
        }
      }
    }

    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 720
      const h = container.clientHeight || 420
      camera.aspect = w / h
      camera.fov = w < h ? 58 : 46
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    onResize()
    const resizeObs = new ResizeObserver(onResize)
    resizeObs.observe(container)

    // State sync caches
    let lastPropsSignature = ''
    let lastDisplayDessertKey = ''
    let introClock = progress.fsmState === 'INTRO_FACHADA' ? 0 : 10
    let introDoneSent = false
    let animId = 0
    const clock = new THREE.Clock()

    const syncDynamicMeshes = (p: Day16BakeryProgress, dipPct: number) => {
      // Rebuild draggable ingredients when stage or incorporated list changes
      let defs: typeof SMORES_INGREDIENTS = []
      let placed: string[] = []
      if (p.fsmState === 'RECETA_SMORES' && p.smoresStage === 'A1_INGREDIENTES') {
        defs = SMORES_INGREDIENTS
        placed = p.smoresTrayPlaced
      } else if (p.fsmState === 'RECETA_TIRAMISU' && p.tiramisuStage === 'B1_CREMA') {
        defs = TIRAMISU_CREAM_INGREDIENTS
        placed = p.tiramisuCreamIngredients
      } else if (p.fsmState === 'RECETA_TORTA_LIMON') {
        if (p.lemonStage === 'C1_MASA') {
          defs = LEMON_BATTER_INGREDIENTS
          placed = p.lemonBatterIngredients
        } else if (p.lemonStage === 'C4_COBERTURA' && !p.lemonGlazed) {
          defs = LEMON_FROSTING_INGREDIENTS
          placed = p.lemonFrostingIngredients
        }
      }

      const propSig = `${p.fsmState}|${p.smoresStage}|${p.tiramisuStage}|${p.lemonStage}|${p.lemonGlazed}|${placed.join(',')}`
      if (propSig !== lastPropsSignature) {
        lastPropsSignature = propSig
        rebuildInteractiveIngredients(defs, placed)

        // Rebuild S'mores tray visual
        while (smoresBuiltContainer.children.length > 0) smoresBuiltContainer.remove(smoresBuiltContainer.children[0])
        if (p.smoresStage === 'A1_INGREDIENTES') {
          if (p.smoresTrayPlaced.includes('galleta')) {
            const c = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), new THREE.MeshStandardMaterial({ color: '#d6a063', roughness: 0.72 }))
            c.position.y = 0.025
            smoresBuiltContainer.add(c)
          }
          if (p.smoresTrayPlaced.includes('chocolate')) {
            const ch = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.36), new THREE.MeshStandardMaterial({ color: '#522b1e', roughness: 0.28 }))
            ch.position.y = 0.075
            smoresBuiltContainer.add(ch)
          }
        } else if (p.smoresStage === 'A2_TOSTAR') {
          const base = buildDetailedSmoresModel(0, false)
          // Remove raw mallow from tray when toasting separately
          if (base.children[2]) base.remove(base.children[2])
          smoresBuiltContainer.add(base)
        } else {
          smoresBuiltContainer.add(buildDetailedSmoresModel(p.smoresToastLevel, p.smoresAssembled))
        }

        // Rebuild Tiramisu cup visual
        while (tiramisuCupContainer.children.length > 0) tiramisuCupContainer.remove(tiramisuCupContainer.children[0])
        if (p.tiramisuStage === 'B3_CAPAS' || p.tiramisuStage === 'B4_CACAO') {
          tiramisuCupContainer.add(
            buildDetailedTiramisuModel(p.tiramisuBuiltLayers, p.tiramisuStage === 'B4_CACAO' ? p.tiramisuCocoaCoverage : 0),
          )
        }

        // Rebuild Lemon cake visual
        while (lemonCakeContainer.children.length > 0) lemonCakeContainer.remove(lemonCakeContainer.children[0])
        if (p.lemonStage === 'C4_COBERTURA' || p.lemonStage === 'C5_DECORAR') {
          lemonCakeContainer.add(buildDetailedLemonCakeModel(p.lemonGlazed, p.lemonDecor, true))
        }
      }

      // Sync S'mores heater mallow color live
      const tNorm = THREE.MathUtils.clamp(p.smoresToastLevel / 100, 0, 1)
      const col = new THREE.Color('#fff9f1')
      if (tNorm > 0.2) col.lerp(new THREE.Color('#e8b26a'), Math.min(1, (tNorm - 0.2) * 1.1))
      if (tNorm > 0.85) col.lerp(new THREE.Color('#4b2b1d'), (tNorm - 0.85) * 4.5)
      ;(smoresMallowOnHeater.material as THREE.MeshStandardMaterial).color.copy(col)
      smoresMallowOnHeater.scale.set(1 + tNorm * 0.14, 1 + tNorm * 0.1, 1 + tNorm * 0.14)

      // Sync dipping biscuit color during B2
      dipBiscuitMat.color.copy(
        new THREE.Color('#e5c191').lerp(new THREE.Color('#6b3d26'), THREE.MathUtils.clamp(dipPct / 100, 0, 1)),
      )

      // Rebuild final presentation & table dessert when recipe/decor changes
      const finalKey = `${p.selectedDessert}|${p.smoresToastLevel}|${p.tiramisuCocoaCoverage}|${p.lemonDecor.length}|${p.fsmState}`
      if (finalKey !== lastDisplayDessertKey) {
        lastDisplayDessertKey = finalKey
        while (presDessertSlot.children.length > 0) presDessertSlot.remove(presDessertSlot.children[0])
        while (tableDessertSlot.children.length > 0) tableDessertSlot.remove(tableDessertSlot.children[0])

        const chosen = p.selectedDessert ?? 'smores'
        const buildFinal = () =>
          chosen === 'smores'
            ? buildDetailedSmoresModel(p.smoresToastLevel || 72, true)
            : chosen === 'tiramisu'
              ? buildDetailedTiramisuModel(4, p.tiramisuCocoaCoverage || 100)
              : buildDetailedLemonCakeModel(true, p.lemonDecor, true)

        const m1 = buildFinal()
        m1.scale.setScalar(1.35)
        presDessertSlot.add(m1)

        const m2 = buildFinal()
        m2.scale.setScalar(1.1)
        tableDessertSlot.add(m2)
      }
    }

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      const cur = stateRef.current
      const p = cur.progress
      const st: Day16FSMState = p.fsmState

      syncDynamicMeshes(p, cur.dippingProgress)

      // Ambient sparkles & table steam/candles
      const spArr = (spGeo.attributes.position as THREE.BufferAttribute).array as Float32Array
      for (let i = 0; i < spCount; i++) {
        spArr[i * 3] = spBase[i * 3] + Math.sin(elapsed * 0.55 + i) * 0.09
        spArr[i * 3 + 1] = spBase[i * 3 + 1] + Math.cos(elapsed * 0.72 + i * 1.1) * 0.08
      }
      spGeo.attributes.position.needsUpdate = true

      for (const sw of steamWisps) {
        const cyc = (elapsed * 0.45 + sw.ph) % 1
        sw.sprite.position.set(sw.bx + Math.sin(elapsed * 2 + sw.ph) * 0.025, 1.12 + cyc * 0.32, sw.bz)
        ;(sw.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cyc * Math.PI) * 0.4
      }
      const warmDinnerMode =
        st === 'TRANSICION_MESA' ||
        st === 'CARTA_FINAL' ||
        st === 'INVITACION' ||
        st === 'RECETARIO' ||
        st === 'COMPLETADO'
      candleFlames.forEach((f, idx) => {
        f.visible = warmDinnerMode || st === 'ENTRADA_PASTELERIA'
        const sc = warmDinnerMode ? 0.16 + Math.sin(elapsed * 8 + idx) * 0.02 : 0.1
        f.scale.set(sc, sc * 1.25, 1)
      })
      tableForTwoLight.intensity = THREE.MathUtils.lerp(
        tableForTwoLight.intensity,
        warmDinnerMode ? 2.5 : 0.75,
        1 - Math.exp(-3 * dt),
      )

      // Door & Intro Choreography
      if (st === 'INTRO_FACHADA') {
        introClock += dt * (cur.prefersReduced ? 2.4 : 1)
        const t = Math.min(1, introClock / 4.2)
        const lightFade = THREE.MathUtils.smoothstep(t, 0.2, 0.68)
        interiorLamp.intensity = 0.4 + lightFade * 1.8
        signMat.emissiveIntensity = 0.12 + lightFade * 0.55
        const doorOpen = THREE.MathUtils.smoothstep(t, 0.72, 1.0)
        doorPivotL.rotation.y = -doorOpen * 1.4
        doorPivotR.rotation.y = doorOpen * 1.4
        if (t >= 0.98 && !introDoneSent) {
          introDoneSent = true
          cur.onIntroFinished?.()
        }
      } else {
        interiorLamp.intensity = warmDinnerMode ? 1.35 : 2.15
        signMat.emissiveIntensity = 0.6
        doorPivotL.rotation.y = THREE.MathUtils.lerp(doorPivotL.rotation.y, -1.45, 1 - Math.exp(-3 * dt))
        doorPivotR.rotation.y = THREE.MathUtils.lerp(doorPivotR.rotation.y, 1.45, 1 - Math.exp(-3 * dt))
      }

      // Vitrine Dessert hover/select animation
      vitrineDessertRigs.forEach((rig) => {
        const isHov = cur.hoveredDessert === rig.id
        const isSelectedShowcase = st === 'SELECCION_POSTRE' && cur.showcaseSpin && p.selectedDessert === rig.id
        if (isSelectedShowcase) {
          rig.group.position.lerp(new THREE.Vector3(0, 1.35, 0.52), 1 - Math.exp(-5 * dt))
          rig.group.rotation.y += dt * 1.2
          rig.group.scale.setScalar(THREE.MathUtils.lerp(rig.group.scale.x, 1.45, 1 - Math.exp(-6 * dt)))
        } else {
          const ty = rig.basePos.y + (isHov ? 0.14 : 0)
          rig.group.position.lerp(new THREE.Vector3(rig.basePos.x, ty, rig.basePos.z), 1 - Math.exp(-8 * dt))
          rig.group.rotation.y += dt * (isHov ? 1.3 : 0.25)
          rig.group.scale.setScalar(THREE.MathUtils.lerp(rig.group.scale.x, isHov ? 1.18 : 1.0, 1 - Math.exp(-8 * dt)))
        }
        rig.pedestalMat.emissiveIntensity = THREE.MathUtils.lerp(
          rig.pedestalMat.emissiveIntensity,
          isHov ? 0.85 : 0.08,
          1 - Math.exp(-8 * dt),
        )
      })

      // Visibility & motion of 3 Recipe Workgroups
      smoresWorkGroup.visible = st === 'RECETA_SMORES'
      tiramisuWorkGroup.visible = st === 'RECETA_TIRAMISU'
      lemonWorkGroup.visible = st === 'RECETA_TORTA_LIMON'
      interactivePropsGroup.visible =
        (st === 'RECETA_SMORES' && p.smoresStage === 'A1_INGREDIENTES') ||
        (st === 'RECETA_TIRAMISU' && p.tiramisuStage === 'B1_CREMA') ||
        (st === 'RECETA_TORTA_LIMON' &&
          (p.lemonStage === 'C1_MASA' || (p.lemonStage === 'C4_COBERTURA' && !p.lemonGlazed)))
      presentationPedestal.visible = st === 'PRESENTACION_POSTRE'

      if (st === 'RECETA_SMORES') {
        const toastActive = p.smoresStage === 'A2_TOSTAR'
        smoresMallowOnHeater.visible =
          toastActive || (p.smoresStage === 'A1_INGREDIENTES' && p.smoresTrayPlaced.includes('malvavisco'))
        smoresCoilMat.emissiveIntensity = cur.activeToasting ? 1.45 + Math.sin(elapsed * 8) * 0.25 : 0.25
        smoresPreviewRing.visible = p.smoresStage === 'A1_INGREDIENTES'
        smoresPreviewRing.position.set(
          p.smoresTrayPlaced.length >= 2 ? 0.45 : -0.22,
          0.055,
          p.smoresTrayPlaced.length >= 2 ? 0.05 : 0.08,
        )
      }

      if (st === 'RECETA_TIRAMISU') {
        const b1 = p.tiramisuStage === 'B1_CREMA'
        const b2 = p.tiramisuStage === 'B2_BIZCOCHOS'
        const b4 = p.tiramisuStage === 'B4_CACAO'
        mixBowl.visible = b1
        creamFill.visible = b1 && p.tiramisuCreamIngredients.length > 0
        whiskGroup.visible = b1
        if (b1 && cur.activeMixing) whiskGroup.rotation.y += dt * 16

        coffeeBowl.visible = b2
        coffeeLiquid.visible = b2
        dipBiscuit.visible = b2
        if (b2) {
          dipBiscuit.position.y = THREE.MathUtils.lerp(0.32, 0.14, Math.min(1, cur.dippingProgress / 65))
        }

        cocoaSifter.visible = b4
        cocoaParticles.visible = b4 && cur.siftingCocoa
        if (b4 && cur.siftingCocoa) {
          cocoaSifter.position.x = -0.15 + Math.sin(elapsed * 9) * 0.12
          const cArr = (cocoaGeo.attributes.position as THREE.BufferAttribute).array as Float32Array
          for (let i = 0; i < cocoaCount; i++) {
            cArr[i * 3 + 1] -= dt * 0.55
            if (cArr[i * 3 + 1] < 0.24) cArr[i * 3 + 1] = 0.52
          }
          cocoaGeo.attributes.position.needsUpdate = true
        }
      }

      if (st === 'RECETA_TORTA_LIMON') {
        const c1 = p.lemonStage === 'C1_MASA'
        const c2 = p.lemonStage === 'C2_MOLDE'
        const c3 = p.lemonStage === 'C3_HORNEAR'
        const c4 = p.lemonStage === 'C4_COBERTURA'
        lemonBowl.visible = c1 || c2 || (c4 && !p.lemonGlazed)
        lemonBatter.visible = (c1 && p.lemonBatterIngredients.length > 0) || c2 || (c4 && !p.lemonGlazed && p.lemonFrostingIngredients.length > 0)
        lemonWhisk.visible = c1 || (c4 && !p.lemonGlazed)
        if ((c1 || c4) && cur.activeMixing) lemonWhisk.rotation.y += dt * 16

        lemonPan.visible = c2 || c3
        panFill.visible = (c2 && p.lemonPoured) || c3 || Boolean(cur.pouringIntoMold)
        pourStream.visible = Boolean(cur.pouringIntoMold) || Boolean(cur.pouringGlaze)

        if (c3) {
          const bakePct = p.lemonBaked
          const doorOpen = bakePct < 18 || bakePct > 86 ? 1 : 0
          ovenDoorPivot.rotation.x = THREE.MathUtils.lerp(ovenDoorPivot.rotation.x, doorOpen * 1.15, 1 - Math.exp(-5 * dt))
          ovenLight.intensity = bakePct >= 16 && bakePct <= 90 ? 2.4 + Math.sin(elapsed * 6) * 0.45 : 0.35
          const inOvenT = THREE.MathUtils.clamp(bakePct < 50 ? bakePct / 22 : (96 - bakePct) / 20, 0, 1)
          const benchPos = new THREE.Vector3(0.45, 0.11, 0.06)
          const ovenLocal = lemonWorkGroup.worldToLocal(new THREE.Vector3(2.65, 0.88, -1.52))
          lemonPan.position.lerpVectors(benchPos, ovenLocal, inOvenT)
          panFill.position.copy(lemonPan.position)
          ;(panFill.material as THREE.MeshStandardMaterial).color.copy(
            new THREE.Color('#f2e29d').lerp(new THREE.Color('#e6c465'), THREE.MathUtils.clamp(bakePct / 100, 0, 1)),
          )
        } else {
          ovenDoorPivot.rotation.x = 0
          ovenLight.intensity = 0
          lemonPan.position.set(0.45, 0.11, 0.06)
          panFill.position.set(0.45, 0.09, 0.06)
        }
      } else {
        ovenDoorPivot.rotation.x = 0
        ovenLight.intensity = 0
      }

      if (st === 'PRESENTACION_POSTRE') {
        presentationPedestal.rotation.y += dt * 0.45
      }

      // Hover animation on draggable ingredients
      draggableEntries.forEach((d, idx) => {
        if (draggedId === d.id) return
        d.group.position.x = THREE.MathUtils.lerp(d.group.position.x, d.restPos.x, 1 - Math.exp(-10 * dt))
        d.group.position.z = THREE.MathUtils.lerp(d.group.position.z, d.restPos.z, 1 - Math.exp(-10 * dt))
        const targetY = d.restPos.y + Math.sin(elapsed * 2 + idx) * 0.015 + (d.hovered ? 0.08 : 0)
        d.group.position.y = THREE.MathUtils.lerp(d.group.position.y, targetY, 1 - Math.exp(-10 * dt))
        d.group.scale.setScalar(THREE.MathUtils.lerp(d.group.scale.x, d.hovered ? 1.2 : 1, 1 - Math.exp(-10 * dt)))
      })

      // --- CINEMATIC CAMERA TARGETS PER STATE ---
      const isPortrait = camera.aspect < 1
      if (st === 'INTRO_FACHADA') {
        const t = Math.min(1, introClock / 4.2)
        desiredCamPos.set(
          Math.sin(elapsed * 0.25) * 0.15,
          isPortrait ? 2.4 : 2.15,
          THREE.MathUtils.lerp(isPortrait ? 9.4 : 8.5, isPortrait ? 6.5 : 5.7, THREE.MathUtils.smoothstep(t, 0.15, 0.85)),
        )
        desiredLook.set(0, 1.85, 3.8)
      } else if (st === 'ENTRADA_PASTELERIA') {
        desiredCamPos.set(-0.35, isPortrait ? 2.55 : 2.25, isPortrait ? 3.5 : 2.9)
        desiredLook.set(-0.9, 1.45, -1.2)
      } else if (st === 'SELECCION_POSTRE') {
        const hovOffset = cur.hoveredDessert ? vitrinePositions[cur.hoveredDessert] * 0.45 : 0
        desiredCamPos.set(
          -2.15 + hovOffset,
          isPortrait ? 2.5 : 2.08,
          isPortrait ? 1.65 : 1.15,
        )
        desiredLook.set(-2.35 + hovOffset, 1.28, -0.85)
      } else if (st === 'RECETA_SMORES' || st === 'RECETA_TIRAMISU' || st === 'RECETA_TORTA_LIMON') {
        if (st === 'RECETA_TORTA_LIMON' && p.lemonStage === 'C3_HORNEAR') {
          desiredCamPos.set(1.5, isPortrait ? 2.05 : 1.78, isPortrait ? 2.35 : 1.65)
          desiredLook.set(2.25, 1.0, -1.3)
        } else {
          desiredCamPos.set(0.45, isPortrait ? 2.55 : 2.18, isPortrait ? 2.35 : 1.85)
          desiredLook.set(0.45, 1.2, 0.4)
        }
      } else if (st === 'PRESENTACION_POSTRE') {
        desiredCamPos.set(0.45, isPortrait ? 2.2 : 1.9, isPortrait ? 2.4 : 1.92)
        desiredLook.set(0.45, 1.3, 0.45)
      } else {
        // TRANSICION_MESA / CARTA_FINAL / INVITACION / RECETARIO / COMPLETADO
        desiredCamPos.set(0.18, isPortrait ? 2.28 : 1.98, isPortrait ? -0.08 : -0.45)
        desiredLook.set(-0.15, 1.08, -2.08)
      }

      camera.position.lerp(desiredCamPos, 1 - Math.exp(-3.8 * dt))
      lookTarget.lerp(desiredLook, 1 - Math.exp(-4.4 * dt))
      camera.lookAt(lookTarget)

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
      <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dorado/65 bg-gradient-to-b from-[#fae7eb] via-[#fff6ee] to-[#f4dde3] p-6 text-center sm:h-[385px]">
        <div className="max-w-md space-y-2">
          <p className="font-display text-xl font-semibold text-vino">
            {DAY_16_MASTER_TEXT.signTitle} 🍰
          </p>
          <p className="text-sm text-tinta-suave">
            Tu navegador no activó la vista 3D en este dispositivo, pero puedes preparar cualquiera de
            las tres recetas completas con los controles interactivos de abajo.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-[305px] w-full overflow-hidden rounded-2xl border border-dorado/60 bg-[#f6dfe3] shadow-inner sm:h-[400px]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Pastelería 3D G + D"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[#120b0e] transition-opacity duration-[1200ms]"
        style={{ opacity: fadeOpacity }}
      />
    </div>
  )
}
