import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  DAY16_FROSTINGS,
  DAY16_INGREDIENTS,
  DAY_16_TEXT,
  type CakeFrostingId,
  type CakeShapeId,
  type CakeToppingId,
  type Day16FSMState,
  type PlacedCakeTopping,
} from '../../data/day16Bakery'

export type DecorationCameraPreset = 'front' | 'quarter' | 'top'

interface Bakery3DSceneProps {
  fsmState: Day16FSMState
  selectedIngredientIds: string[]
  mixProgress: number
  isMixing: boolean
  selectedShape: CakeShapeId | null
  ovenProgress: number
  frosting: CakeFrostingId
  placedToppings: PlacedCakeTopping[]
  cameraPreset: DecorationCameraPreset
  orbitAngleOffset: number
  prefersReduced?: boolean
  onSelectIngredient3D: (ingredientId: string) => void
  onPlaceToppingOnCake: (x: number, z: number) => void
}

function createHeartShape(scale = 0.56): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(0, -0.58 * scale)
  s.bezierCurveTo(-0.55 * scale, -0.18 * scale, -0.78 * scale, 0.26 * scale, -0.36 * scale, 0.52 * scale)
  s.bezierCurveTo(-0.14 * scale, 0.65 * scale, 0, 0.45 * scale, 0, 0.34 * scale)
  s.bezierCurveTo(0, 0.45 * scale, 0.14 * scale, 0.65 * scale, 0.36 * scale, 0.52 * scale)
  s.bezierCurveTo(0.78 * scale, 0.26 * scale, 0.55 * scale, -0.18 * scale, 0, -0.58 * scale)
  return s
}

function createRoundedSquareShape(half = 0.46, r = 0.1): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(-half + r, -half)
  s.lineTo(half - r, -half)
  s.quadraticCurveTo(half, -half, half, -half + r)
  s.lineTo(half, half - r)
  s.quadraticCurveTo(half, half, half - r, half)
  s.lineTo(-half + r, half)
  s.quadraticCurveTo(-half, half, -half, half - r)
  s.lineTo(-half, -half + r)
  s.quadraticCurveTo(-half, -half, -half + r, -half)
  return s
}

function createBakerySignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 128
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 512, 128)
  grad.addColorStop(0, '#fff7ed')
  grad.addColorStop(1, '#fbe4ea')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 128)

  ctx.strokeStyle = '#d4a864'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 492, 108)

  ctx.fillStyle = '#792d47'
  ctx.font = 'bold 26px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(DAY_16_TEXT.signTitle, 256, 66)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createTileFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  const size = 64
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#fdf2e7' : '#f3d9de'
      ctx.fillRect(x * size, y * size, size, size)
      ctx.strokeStyle = 'rgba(180, 130, 118, 0.16)'
      ctx.strokeRect(x * size, y * size, size, size)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 6)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, 'rgba(255, 245, 214, 1)')
  g.addColorStop(0.4, 'rgba(247, 198, 132, 0.45)')
  g.addColorStop(1, 'rgba(247, 198, 132, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function buildMiniIngredientMesh(id: string, color: string, accent: string): THREE.Group {
  const g = new THREE.Group()
  const mainMat = new THREE.MeshStandardMaterial({ color, roughness: 0.42 })
  const accMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.48 })

  if (id === 'fresas' || id === 'cerezas') {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), mainMat)
    berry.scale.set(1, id === 'fresas' ? 1.25 : 0.95, 1)
    berry.position.y = 0.065
    g.add(berry)
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.045, 6), accMat)
    leaf.position.y = id === 'fresas' ? 0.145 : 0.13
    g.add(leaf)
  } else if (id === 'banano') {
    const slice1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.032, 16), mainMat)
    slice1.position.set(-0.025, 0.02, 0)
    const slice2 = slice1.clone()
    slice2.position.set(0.03, 0.045, 0.02)
    slice2.rotation.z = 0.28
    g.add(slice1, slice2)
  } else if (id === 'arandanos' || id === 'pequenas_perlas') {
    for (const [bx, by, bz] of [
      [-0.035, 0.035, 0.02],
      [0.035, 0.035, -0.015],
      [0, 0.075, 0],
    ]) {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 12, 10),
        id === 'pequenas_perlas'
          ? new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.25 })
          : mainMat,
      )
      sp.position.set(bx, by, bz)
      g.add(sp)
    }
  } else if (id === 'crema_batida' || id === 'masa_vainilla' || id === 'masa_chocolate' || id === 'arequipe') {
    const jar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.06, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: '#fff8ef', roughness: 0.35 }),
    )
    jar.position.y = 0.06
    const fill = new THREE.Mesh(new THREE.SphereGeometry(0.066, 14, 10), mainMat)
    fill.scale.y = 0.72
    fill.position.y = 0.12
    g.add(jar, fill)
  } else if (id === 'corazones_azucar') {
    const heartGeo = new THREE.ExtrudeGeometry(createHeartShape(0.14), {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 2,
    })
    const heart = new THREE.Mesh(heartGeo, mainMat)
    heart.rotation.x = -Math.PI / 2
    heart.position.y = 0.045
    g.add(heart)
  } else if (id === 'flores_comestibles') {
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), accMat)
    center.position.y = 0.045
    g.add(center)
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mainMat)
      petal.scale.set(1, 0.45, 1)
      petal.position.set(Math.cos(a) * 0.045, 0.04, Math.sin(a) * 0.045)
      g.add(petal)
    }
  } else {
    // Chocolate, chips, cookies, shavings
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.045, 0.095),
      mainMat,
    )
    bar.position.y = 0.03
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.06), accMat)
    chunk.position.set(0.02, 0.06, 0.01)
    chunk.rotation.y = 0.35
    g.add(bar, chunk)
  }

  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true
    }
  })
  return g
}

function buildPlacedToppingMesh(kind: CakeToppingId): THREE.Group {
  const g = new THREE.Group()
  switch (kind) {
    case 'fresas': {
      const berry = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 16, 14),
        new THREE.MeshStandardMaterial({ color: '#d82d46', roughness: 0.35 }),
      )
      berry.scale.set(0.95, 1.15, 0.95)
      berry.position.y = 0.052
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.016, 0.018, 7),
        new THREE.MeshStandardMaterial({ color: '#4d8a3f', roughness: 0.65 }),
      )
      crown.position.y = 0.112
      g.add(berry, crown)
      break
    }
    case 'arandanos': {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 14, 12),
        new THREE.MeshStandardMaterial({ color: '#3f4f8e', roughness: 0.32 }),
      )
      b.position.y = 0.035
      g.add(b)
      break
    }
    case 'cerezas': {
      const c = new THREE.Mesh(
        new THREE.SphereGeometry(0.046, 14, 12),
        new THREE.MeshStandardMaterial({ color: '#b41936', roughness: 0.22 }),
      )
      c.position.y = 0.042
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.09, 6),
        new THREE.MeshStandardMaterial({ color: '#588842', roughness: 0.7 }),
      )
      stem.position.set(0.012, 0.105, 0)
      stem.rotation.z = -0.25
      g.add(c, stem)
      break
    }
    case 'galletas': {
      const cookie = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.024, 18),
        new THREE.MeshStandardMaterial({ color: '#c8925a', roughness: 0.7 }),
      )
      cookie.rotation.x = 0.32
      cookie.position.y = 0.045
      g.add(cookie)
      break
    }
    case 'chispas_chocolate': {
      const chip = new THREE.Mesh(
        new THREE.ConeGeometry(0.028, 0.044, 10),
        new THREE.MeshStandardMaterial({ color: '#48261a', roughness: 0.38 }),
      )
      chip.position.y = 0.022
      g.add(chip)
      break
    }
    case 'corazones_pequenos': {
      const geo = new THREE.ExtrudeGeometry(createHeartShape(0.11), {
        depth: 0.022,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelSegments: 2,
      })
      const h = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: '#e96f92', roughness: 0.35 }),
      )
      h.rotation.x = -Math.PI / 2
      h.position.y = 0.014
      g.add(h)
      break
    }
    case 'perlas_comestibles': {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#fff8ef', roughness: 0.18, metalness: 0.32 }),
      )
      p.position.y = 0.026
      g.add(p)
      break
    }
    case 'flores_comestibles': {
      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#f4ce6a', roughness: 0.4 }),
      )
      center.position.y = 0.024
      g.add(center)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const pet = new THREE.Mesh(
          new THREE.SphereGeometry(0.026, 10, 8),
          new THREE.MeshStandardMaterial({ color: '#f29ab4', roughness: 0.5 }),
        )
        pet.scale.set(1, 0.42, 1)
        pet.position.set(Math.cos(a) * 0.036, 0.018, Math.sin(a) * 0.036)
        g.add(pet)
      }
      break
    }
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true
  })
  return g
}

function buildCakeShapeGeometry(shape: CakeShapeId, height: number, scale = 1): THREE.BufferGeometry {
  if (shape === 'corazon') {
    const geo = new THREE.ExtrudeGeometry(createHeartShape(0.95 * scale), {
      depth: height,
      bevelEnabled: true,
      bevelSize: 0.026 * scale,
      bevelThickness: 0.024 * scale,
      bevelSegments: 3,
      curveSegments: 28,
    })
    geo.rotateX(-Math.PI / 2)
    return geo
  }
  if (shape === 'cuadrado') {
    const geo = new THREE.ExtrudeGeometry(createRoundedSquareShape(0.46 * scale, 0.09 * scale), {
      depth: height,
      bevelEnabled: true,
      bevelSize: 0.026 * scale,
      bevelThickness: 0.024 * scale,
      bevelSegments: 3,
      curveSegments: 16,
    })
    geo.rotateX(-Math.PI / 2)
    return geo
  }
  const cyl = new THREE.CylinderGeometry(0.5 * scale, 0.52 * scale, height, 36)
  cyl.translate(0, height / 2, 0)
  return cyl
}

export function Bakery3DScene({
  fsmState,
  selectedIngredientIds,
  mixProgress,
  isMixing,
  selectedShape,
  ovenProgress,
  frosting,
  placedToppings,
  cameraPreset,
  orbitAngleOffset,
  prefersReduced = false,
  onSelectIngredient3D,
  onPlaceToppingOnCake,
}: Bakery3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const propsRef = useRef({
    fsmState,
    selectedIngredientIds,
    mixProgress,
    isMixing,
    selectedShape,
    ovenProgress,
    frosting,
    placedToppings,
    cameraPreset,
    orbitAngleOffset,
    prefersReduced,
  })
  const callbacksRef = useRef({ onSelectIngredient3D, onPlaceToppingOnCake })

  useEffect(() => {
    propsRef.current = {
      fsmState,
      selectedIngredientIds,
      mixProgress,
      isMixing,
      selectedShape,
      ovenProgress,
      frosting,
      placedToppings,
      cameraPreset,
      orbitAngleOffset,
      prefersReduced,
    }
  }, [
    fsmState,
    selectedIngredientIds,
    mixProgress,
    isMixing,
    selectedShape,
    ovenProgress,
    frosting,
    placedToppings,
    cameraPreset,
    orbitAngleOffset,
    prefersReduced,
  ])

  useEffect(() => {
    callbacksRef.current = { onSelectIngredient3D, onPlaceToppingOnCake }
  }, [onSelectIngredient3D, onPlaceToppingOnCake])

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
      renderer.toneMappingExposure = 1.08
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
    scene.background = new THREE.Color('#f4d8d8')
    scene.fog = new THREE.FogExp2('#f4d8d8', 0.022)

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 720) / (container.clientHeight || 420),
      0.1,
      65,
    )
    camera.position.set(0, 2.35, 8.2)
    const lookTarget = new THREE.Vector3(0, 1.5, 2.8)
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    const disposables: Array<{ dispose: () => void }> = []
    const track = <T extends { dispose: () => void }>(d: T): T => {
      disposables.push(d)
      return d
    }

    const floorTex = track(createTileFloorTexture())
    const signTex = track(createBakerySignTexture())
    const glowTex = track(createGlowTexture())

    // --- LIGHTING ---
    const hemi = new THREE.HemisphereLight('#fff5eb', '#cfa5ab', 1.15)
    scene.add(hemi)

    const warmSun = new THREE.DirectionalLight('#ffe4c4', 1.25)
    warmSun.position.set(4.5, 7.5, 5.5)
    warmSun.castShadow = true
    warmSun.shadow.mapSize.set(1024, 1024)
    warmSun.shadow.bias = -0.0006
    scene.add(warmSun)

    const interiorLight = new THREE.PointLight('#ffdca8', 2.4, 14, 1.3)
    interiorLight.position.set(0, 3.1, 0.2)
    scene.add(interiorLight)

    const counterSpot = new THREE.PointLight('#fff0d2', 1.7, 7, 1.5)
    counterSpot.position.set(0, 2.55, 0.65)
    scene.add(counterSpot)

    const ovenGlowLight = new THREE.PointLight('#ff8f3a', 0, 3.5, 1.5)
    ovenGlowLight.position.set(2.4, 1.25, -1.05)
    scene.add(ovenGlowLight)

    const tableInviteLight = new THREE.PointLight('#ffd19c', 1.2, 6, 1.5)
    tableInviteLight.position.set(-2.45, 2.1, 0.25)
    scene.add(tableInviteLight)

    // --- FLOOR & WALLS ---
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(16, 18)),
      track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.48, metalness: 0.06 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Cobblestone cozy exterior sidewalk
    const sidewalk = new THREE.Mesh(
      track(new THREE.BoxGeometry(14, 0.08, 6.2)),
      track(new THREE.MeshStandardMaterial({ color: '#ddd0c6', roughness: 0.85 })),
    )
    sidewalk.position.set(0, 0.04, 7.1)
    sidewalk.receiveShadow = true
    scene.add(sidewalk)

    const creamWallMat = track(new THREE.MeshStandardMaterial({ color: '#fdf2e5', roughness: 0.78 }))
    const pinkWallMat = track(new THREE.MeshStandardMaterial({ color: '#f1c9d3', roughness: 0.78 }))
    const woodCounterMat = track(new THREE.MeshStandardMaterial({ color: '#8a5942', roughness: 0.5 }))
    const darkWoodMat = track(new THREE.MeshStandardMaterial({ color: '#643d2c', roughness: 0.48 }))
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: '#dfb66e', roughness: 0.25, metalness: 0.82 }),
    )
    const ceramicMat = track(new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.26 }))

    // Interior back & side walls
    const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(11, 4.4, 0.2)), pinkWallMat)
    backWall.position.set(0, 2.2, -2.8)
    backWall.receiveShadow = true
    scene.add(backWall)

    const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 4.4, 8)), creamWallMat)
    leftWall.position.set(-4.6, 2.2, 0.8)
    leftWall.receiveShadow = true
    scene.add(leftWall)

    const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 4.4, 8)), creamWallMat)
    rightWall.position.set(4.6, 2.2, 0.8)
    rightWall.receiveShadow = true
    scene.add(rightWall)

    // --- EXTERIOR CHARMING BAKERY FACADE (at z = 4.1) ---
    const facadeGroup = new THREE.Group()
    facadeGroup.position.set(0, 0, 4.1)
    scene.add(facadeGroup)

    // Left showcase window wall + Right showcase window wall
    for (const [fx, fw] of [
      [-2.7, 3.6],
      [2.7, 3.6],
      [0, 1.85], // lintel above doorway
    ] as Array<[number, number]>) {
      if (fw < 2) {
        const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 1.65, 0.24)), creamWallMat)
        lintel.position.set(0, 3.35, 0)
        facadeGroup.add(lintel)
      } else {
        const lower = new THREE.Mesh(track(new THREE.BoxGeometry(fw, 1.05, 0.26)), pinkWallMat)
        lower.position.set(fx, 0.52, 0)
        const upper = new THREE.Mesh(track(new THREE.BoxGeometry(fw, 0.9, 0.26)), creamWallMat)
        upper.position.set(fx, 3.7, 0)
        const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 4.2, 0.28)), creamWallMat)
        pillar.position.set(fx + (fx < 0 ? -1.65 : 1.65), 2.1, 0)
        const innerPillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.25, 4.2, 0.28)), creamWallMat)
        innerPillar.position.set(fx + (fx < 0 ? 1.65 : -1.65), 2.1, 0)
        const glassWin = new THREE.Mesh(
          track(new THREE.PlaneGeometry(3.0, 2.1)),
          track(
            new THREE.MeshPhysicalMaterial({
              color: '#ffeede',
              transparent: true,
              opacity: 0.24,
              roughness: 0.1,
            }),
          ),
        )
        glassWin.position.set(fx, 2.15, 0)
        facadeGroup.add(lower, upper, pillar, innerPillar, glassWin)
      }
    }

    // Facade luminous sign
    const signBoard = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.6, 0.85, 0.14)),
      track(
        new THREE.MeshStandardMaterial({
          map: signTex,
          emissive: '#ffd7be',
          emissiveIntensity: 0.35,
          roughness: 0.3,
        }),
      ),
    )
    signBoard.position.set(0, 3.38, 0.18)
    facadeGroup.add(signBoard)

    // Striped pastel awning over doorway
    const awning = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.6, 0.14, 0.85)),
      track(new THREE.MeshStandardMaterial({ color: '#e99eb1', roughness: 0.7 })),
    )
    awning.position.set(0, 2.75, 0.45)
    awning.rotation.x = 0.25
    facadeGroup.add(awning)

    // Hinged Double Bakery Doors
    const doorPivotL = new THREE.Group()
    doorPivotL.position.set(-0.92, 0, 0)
    facadeGroup.add(doorPivotL)
    const doorL = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.52, 0.1)), woodCounterMat)
    doorL.position.set(0.45, 1.26, 0)
    const handleL = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 10)), brassMat)
    handleL.position.set(0.8, 1.15, 0.08)
    doorPivotL.add(doorL, handleL)

    const doorPivotR = new THREE.Group()
    doorPivotR.position.set(0.92, 0, 0)
    facadeGroup.add(doorPivotR)
    const doorR = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 2.52, 0.1)), woodCounterMat)
    doorR.position.set(-0.45, 1.26, 0)
    const handleR = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 10)), brassMat)
    handleR.position.set(-0.8, 1.15, 0.08)
    doorPivotR.add(doorR, handleR)

    // Exterior potted plants & flower boxes
    for (const px of [-1.45, 1.45]) {
      const pot = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16)),
        track(new THREE.MeshStandardMaterial({ color: '#d79b7e', roughness: 0.7 })),
      )
      pot.position.set(px, 0.18, 0.48)
      const bush = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.32, 14, 12)),
        track(new THREE.MeshStandardMaterial({ color: '#6b9465', roughness: 0.8 })),
      )
      bush.position.set(px, 0.56, 0.48)
      const blossom = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.075, 10, 8)),
        track(new THREE.MeshStandardMaterial({ color: '#f3a1b8', roughness: 0.6 })),
      )
      blossom.position.set(px + 0.12, 0.72, 0.62)
      facadeGroup.add(pot, bush, blossom)
    }

    // --- BACK SHELVES, DISPLAY VITRINE, AND COZY PROPS ---
    // Wooden shelves on back wall with glass ingredient jars
    for (const sy of [1.7, 2.45]) {
      const shelf = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.08, 0.34)), darkWoodMat)
      shelf.position.set(-0.4, sy, -2.55)
      scene.add(shelf)
      for (let j = 0; j < 5; j++) {
        const jar = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.11, 0.11, 0.28, 16)),
          track(
            new THREE.MeshPhysicalMaterial({
              color: '#fff6eb',
              transparent: true,
              opacity: 0.5,
              roughness: 0.1,
            }),
          ),
        )
        jar.position.set(-1.7 + j * 0.65, sy + 0.18, -2.55)
        const lid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 16)), brassMat)
        lid.position.set(jar.position.x, sy + 0.33, -2.55)
        const contentsCol = ['#f7efe3', '#6b3e2e', '#f3b7c8', '#eed7a8', '#8a5942'][j]
        const inside = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 14)),
          track(new THREE.MeshStandardMaterial({ color: contentsCol, roughness: 0.75 })),
        )
        inside.position.set(jar.position.x, sy + 0.14, -2.55)
        scene.add(jar, lid, inside)
      }
    }

    // Glass pastry display vitrine on right-back
    const vitrineGroup = new THREE.Group()
    vitrineGroup.position.set(-2.9, 0, -2.1)
    scene.add(vitrineGroup)
    const vitBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.65, 0.96, 0.78)), woodCounterMat)
    vitBase.position.y = 0.48
    const vitGlass = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.6, 0.75, 0.72)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: '#ffffff',
          transparent: true,
          opacity: 0.22,
          roughness: 0.08,
        }),
      ),
    )
    vitGlass.position.y = 1.34
    vitrineGroup.add(vitBase, vitGlass)
    // Display mini cakes inside vitrine
    for (let dc = 0; dc < 3; dc++) {
      const miniCake = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.16, 0.18, 0.18, 18)),
        track(
          new THREE.MeshStandardMaterial({
            color: ['#f4becb', '#6d3e2e', '#f7e5bd'][dc],
            roughness: 0.5,
          }),
        ),
      )
      miniCake.position.set(-0.48 + dc * 0.48, 1.07, 0)
      vitrineGroup.add(miniCake)
    }

    // --- BAKERY OVEN (right side of kitchen) ---
    const ovenGroup = new THREE.Group()
    ovenGroup.position.set(2.45, 0, -1.25)
    ovenGroup.rotation.y = -0.35
    scene.add(ovenGroup)

    const ovenBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.48, 1.56, 1.05)),
      track(new THREE.MeshStandardMaterial({ color: '#f7ece1', roughness: 0.36 })),
    )
    ovenBody.position.y = 0.78
    ovenBody.castShadow = true
    ovenGroup.add(ovenBody)

    const ovenTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 1.08)), brassMat)
    ovenTrim.position.y = 1.52
    ovenGroup.add(ovenTrim)

    // Warm glowing interior chamber visual
    const ovenChamber = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.06, 0.68)),
      track(new THREE.MeshBasicMaterial({ color: '#ff9642' })),
    )
    ovenChamber.position.set(0, 0.96, 0.528)
    ovenGroup.add(ovenChamber)

    const ovenDoorPivot = new THREE.Group()
    ovenDoorPivot.position.set(0, 0.58, 0.535)
    ovenGroup.add(ovenDoorPivot)
    const ovenDoor = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.74, 0.05)), brassMat)
    ovenDoor.position.set(0, 0.37, 0)
    const ovenGlass = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.86, 0.48)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: '#ffd2b2',
          transparent: true,
          opacity: 0.36,
          roughness: 0.1,
        }),
      ),
    )
    ovenGlass.position.set(0, 0.37, 0.03)
    ovenDoorPivot.add(ovenDoor, ovenGlass)

    // --- PREPARATION WORKBENCH (Center Hero Stage) ---
    const prepCounter = new THREE.Group()
    prepCounter.position.set(0, 0, 0.25)
    scene.add(prepCounter)

    const benchBase = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.96, 1.55)), darkWoodMat)
    benchBase.position.y = 0.48
    benchBase.castShadow = true
    benchBase.receiveShadow = true
    const benchTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.52, 0.08, 1.65)), ceramicMat)
    benchTop.position.y = 1.0
    benchTop.receiveShadow = true
    prepCounter.add(benchBase, benchTop)

    // --- MIXING BOWL + STAND MIXER ---
    const bowlGroup = new THREE.Group()
    bowlGroup.position.set(0, 1.04, 0.05)
    prepCounter.add(bowlGroup)

    const bowlShell = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.46, 0.3, 0.32, 32, 1, false)),
      ceramicMat,
    )
    bowlShell.position.y = 0.16
    bowlShell.castShadow = true
    bowlGroup.add(bowlShell)

    const batterMat = track(
      new THREE.MeshStandardMaterial({
        color: '#f5e4c8',
        roughness: 0.32,
      }),
    )
    const batterSurface = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.42, 0.36, 0.12, 28)),
      batterMat,
    )
    batterSurface.position.y = 0.21
    bowlGroup.add(batterSurface)

    // Stand Mixer arm descending into bowl during MEZCLA
    const mixerGroup = new THREE.Group()
    mixerGroup.position.set(0, 0.0, -0.42)
    bowlGroup.add(mixerGroup)
    const mixerStand = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 0.62, 0.24)),
      track(new THREE.MeshStandardMaterial({ color: '#f2bac8', roughness: 0.28 })),
    )
    mixerStand.position.set(0, 0.31, 0)
    const mixerArm = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 0.18, 0.56)),
      track(new THREE.MeshStandardMaterial({ color: '#f2bac8', roughness: 0.28 })),
    )
    mixerArm.position.set(0, 0.58, 0.22)
    const whiskShaft = new THREE.Group()
    whiskShaft.position.set(0, 0.45, 0.42)
    for (let w = 0; w < 3; w++) {
      const blade = new THREE.Mesh(track(new THREE.TorusGeometry(0.08, 0.012, 8, 16)), brassMat)
      blade.rotation.y = (w / 3) * Math.PI
      blade.position.y = -0.14
      whiskShaft.add(blade)
    }
    mixerGroup.add(mixerStand, mixerArm, whiskShaft)

    // Pouring cream/chocolate swirl stream during mixing
    const streamMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.025, 0.018, 0.44, 12)),
      track(new THREE.MeshStandardMaterial({ color: '#784430', roughness: 0.25 })),
    )
    streamMesh.position.set(0.18, 0.5, 0.05)
    streamMesh.visible = false
    bowlGroup.add(streamMesh)

    // Mini floating chunks inside bowl reflecting selected ingredients
    const bowlChunkGroup = new THREE.Group()
    bowlGroup.add(bowlChunkGroup)

    // --- INTERACTIVE 3D INGREDIENTS AROUND THE COUNTER ---
    const ingredientRigs: Array<{
      id: string
      group: THREE.Group
      hitMesh: THREE.Mesh
      restPos: THREE.Vector3
      hovered: boolean
      flightT: number
    }> = []
    const ingredientHitTargets: THREE.Mesh[] = []

    DAY16_INGREDIENTS.forEach((ing, idx) => {
      const rigGroup = new THREE.Group()
      const mini = buildMiniIngredientMesh(ing.id, ing.color, ing.accentColor)
      rigGroup.add(mini)

      const hit = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.16, 10, 8)),
        track(new THREE.MeshBasicMaterial({ visible: false })),
      )
      hit.userData.ingredientId = ing.id
      rigGroup.add(hit)
      ingredientHitTargets.push(hit)

      // Arrange 8 on left arc and 8 on right arc around mixing bowl
      const side = idx < 8 ? -1 : 1
      const localIdx = idx % 8
      const row = Math.floor(localIdx / 4)
      const col = localIdx % 4
      const rx = side * (0.64 + col * 0.26)
      const rz = -0.34 + row * 0.44
      const restPos = new THREE.Vector3(rx, 1.06, rz)
      rigGroup.position.copy(restPos)
      prepCounter.add(rigGroup)

      ingredientRigs.push({
        id: ing.id,
        group: rigGroup,
        hitMesh: hit,
        restPos,
        hovered: false,
        flightT: 0,
      })
    })

    // --- CUSTOM CAKE STAND + DYNAMIC MORPHING CAKE + FROSTING + TOPPINGS ---
    const cakeStandGroup = new THREE.Group()
    cakeStandGroup.position.set(0, 1.04, 0.05)
    prepCounter.add(cakeStandGroup)

    const pedestalFoot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.24, 0.16, 24)), brassMat)
    pedestalFoot.position.y = 0.08
    const pedestalPlate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.66, 0.62, 0.05, 32)), ceramicMat)
    pedestalPlate.position.y = 0.18
    pedestalPlate.receiveShadow = true
    cakeStandGroup.add(pedestalFoot, pedestalPlate)

    const cakeAssembly = new THREE.Group()
    cakeAssembly.position.y = 0.21
    cakeStandGroup.add(cakeAssembly)

    let currentBuiltShape: CakeShapeId | null = null
    let currentFrostingColor = ''
    let spongeMesh: THREE.Mesh | null = null
    let frostingMesh: THREE.Mesh | null = null
    let cakeHitPlane: THREE.Mesh | null = null
    const toppingGroup = new THREE.Group()
    cakeAssembly.add(toppingGroup)

    const rebuildCakeGeometry = (shape: CakeShapeId, frostingId: CakeFrostingId, batterHex: string) => {
      const fMeta = DAY16_FROSTINGS.find((f) => f.id === frostingId) ?? DAY16_FROSTINGS[1]
      if (currentBuiltShape !== shape) {
        currentBuiltShape = shape
        if (spongeMesh) {
          cakeAssembly.remove(spongeMesh)
          spongeMesh.geometry.dispose()
        }
        if (frostingMesh) {
          cakeAssembly.remove(frostingMesh)
          frostingMesh.geometry.dispose()
        }
        if (cakeHitPlane) {
          cakeAssembly.remove(cakeHitPlane)
          cakeHitPlane.geometry.dispose()
        }

        const spongeGeo = buildCakeShapeGeometry(shape, 0.28, 1.0)
        spongeMesh = new THREE.Mesh(
          spongeGeo,
          new THREE.MeshStandardMaterial({ color: batterHex, roughness: 0.72 }),
        )
        spongeMesh.castShadow = true
        spongeMesh.receiveShadow = true
        cakeAssembly.add(spongeMesh)

        const frostGeo = buildCakeShapeGeometry(shape, 0.08, 1.03)
        frostingMesh = new THREE.Mesh(
          frostGeo,
          new THREE.MeshStandardMaterial({ color: fMeta.color, roughness: 0.26 }),
        )
        frostingMesh.position.y = 0.255
        frostingMesh.castShadow = true
        frostingMesh.receiveShadow = true
        cakeAssembly.add(frostingMesh)

        // Invisible click target plane on top of cake for raycasting toppings
        cakeHitPlane = new THREE.Mesh(
          new THREE.CylinderGeometry(0.56, 0.56, 0.04, 24),
          new THREE.MeshBasicMaterial({ visible: false }),
        )
        cakeHitPlane.position.y = 0.34
        cakeHitPlane.userData.isCakeSurface = true
        cakeAssembly.add(cakeHitPlane)
      } else {
        if (spongeMesh) {
          ;(spongeMesh.material as THREE.MeshStandardMaterial).color.set(batterHex)
        }
        if (frostingMesh && currentFrostingColor !== fMeta.color) {
          ;(frostingMesh.material as THREE.MeshStandardMaterial).color.set(fMeta.color)
        }
      }
      currentFrostingColor = fMeta.color
    }

    // Track placed topping meshes by id for elastic pop-in & instant Undo sync
    const toppingMeshMap = new Map<string, { group: THREE.Group; age: number }>()

    // --- TABLE FOR TWO (left side of bakery for INVITACION & COMPLETADO) ---
    const tableForTwo = new THREE.Group()
    tableForTwo.position.set(-2.55, 0, 0.45)
    scene.add(tableForTwo)

    const bistroLeg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.26, 0.9, 18)), brassMat)
    bistroLeg.position.y = 0.45
    const bistroTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 32)), ceramicMat)
    bistroTop.position.y = 0.92
    bistroTop.receiveShadow = true
    tableForTwo.add(bistroLeg, bistroTop)

    // Lace/linen tablecloth drape
    const cloth = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.97, 1.02, 0.14, 32)),
      track(new THREE.MeshStandardMaterial({ color: '#f9e3e8', roughness: 0.9 })),
    )
    cloth.position.y = 0.87
    tableForTwo.add(cloth)

    // Two plates & two steaming drink cups
    const steamWisps: Array<{ sprite: THREE.Sprite; baseX: number; baseZ: number; phase: number }> = []
    for (const [cx, cz] of [
      [-0.52, 0.12],
      [0.52, -0.12],
    ]) {
      const plate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.18, 0.025, 22)), ceramicMat)
      plate.position.set(cx * 0.72, 0.96, cz * 0.72)
      tableForTwo.add(plate)

      const cup = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.075, 0.06, 0.13, 18)),
        track(new THREE.MeshStandardMaterial({ color: '#fff4ec', roughness: 0.3 })),
      )
      cup.position.set(cx, 1.02, cz)
      tableForTwo.add(cup)

      for (let s = 0; s < 3; s++) {
        const sp = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#ffffff',
              transparent: true,
              opacity: 0.35,
              depthWrite: false,
            }),
          ),
        )
        sp.scale.set(0.14, 0.18, 1)
        sp.position.set(cx, 1.12 + s * 0.12, cz)
        tableForTwo.add(sp)
        steamWisps.push({ sprite: sp, baseX: cx, baseZ: cz, phase: s * 1.1 + cx })
      }
    }

    // Floating cozy sparkles in bakery
    const sparkleCount = 55
    const spPos = new Float32Array(sparkleCount * 3)
    const spBase = new Float32Array(sparkleCount * 3)
    for (let i = 0; i < sparkleCount; i++) {
      const sx = (Math.random() - 0.5) * 6.5
      const sy = 1.0 + Math.random() * 2.5
      const sz = -2.2 + Math.random() * 5.2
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
          color: '#ffe6ae',
          size: 0.09,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    scene.add(sparkles)

    // --- POINTER & RAYCAST INTERACTION ---
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2(-99, -99)
    let pointerDownPos: { x: number; y: number } | null = null
    let draggingOnCake = false

    const updatePointer = (cx: number, cy: number) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((cx - rect.left) / rect.width) * 2 - 1
      pointer.y = -((cy - rect.top) / rect.height) * 2 + 1
    }

    const tryCastTopping = (cx: number, cy: number): boolean => {
      if (!cakeHitPlane) return false
      updatePointer(cx, cy)
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(cakeHitPlane, false)
      if (!hits.length) return false
      const localPt = cakeAssembly.worldToLocal(hits[0].point.clone())
      // Clamp safely within cake surface radius
      const dist = Math.hypot(localPt.x, localPt.z)
      const maxR = 0.39
      const rx = dist > maxR ? (localPt.x / dist) * maxR : localPt.x
      const rz = dist > maxR ? (localPt.z / dist) * maxR : localPt.z
      callbacksRef.current.onPlaceToppingOnCake(Number(rx.toFixed(3)), Number(rz.toFixed(3)))
      return true
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY)
      const { fsmState: st } = propsRef.current
      if (st === 'INGREDIENTES') {
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(ingredientHitTargets, false)
        const hitId = hits[0]?.object?.userData?.ingredientId as string | undefined
        ingredientRigs.forEach((r) => {
          r.hovered = r.id === hitId
        })
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'default'
      } else {
        ingredientRigs.forEach((r) => {
          r.hovered = false
        })
        if (st === 'DECORACION') {
          renderer.domElement.style.cursor = 'crosshair'
        } else {
          renderer.domElement.style.cursor = 'default'
        }
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY }
      draggingOnCake = propsRef.current.fsmState === 'DECORACION'
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return
      const dx = e.clientX - pointerDownPos.x
      const dy = e.clientY - pointerDownPos.y
      pointerDownPos = null
      const moved = Math.hypot(dx, dy)
      const { fsmState: st } = propsRef.current

      if (st === 'INGREDIENTES' && moved < 22) {
        updatePointer(e.clientX, e.clientY)
        raycaster.setFromCamera(pointer, camera)
        const hits = raycaster.intersectObjects(ingredientHitTargets, false)
        const hitId = hits[0]?.object?.userData?.ingredientId as string | undefined
        if (hitId) {
          const rig = ingredientRigs.find((r) => r.id === hitId)
          if (rig) rig.flightT = 1
          callbacksRef.current.onSelectIngredient3D(hitId)
        }
      } else if (st === 'DECORACION' && draggingOnCake && moved < 26) {
        tryCastTopping(e.clientX, e.clientY)
      }
      draggingOnCake = false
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

    let lastChunkSignature = ''
    let doorOpenProg = 0
    let whiskSpeed = 0
    const clock = new THREE.Clock()
    let animId = 0

    const animate = () => {
      animId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      const {
        fsmState: st,
        selectedIngredientIds: selIngs,
        mixProgress: mixPct,
        isMixing: mixingNow,
        selectedShape: shapeChoice,
        ovenProgress: ovenPct,
        frosting: frostChoice,
        placedToppings: toppingsList,
        cameraPreset: preset,
        orbitAngleOffset: orbitRad,
        prefersReduced: reduced,
      } = propsRef.current

      // Sparkles float softly
      const spArr = (spGeo.attributes.position as THREE.BufferAttribute).array as Float32Array
      for (let i = 0; i < sparkleCount; i++) {
        spArr[i * 3] = spBase[i * 3] + Math.sin(elapsed * 0.55 + i) * 0.09
        spArr[i * 3 + 1] = spBase[i * 3 + 1] + Math.cos(elapsed * 0.7 + i * 1.2) * 0.08
      }
      spGeo.attributes.position.needsUpdate = true

      // Steam rising gently from cups on Table for Two
      for (const sw of steamWisps) {
        const cyc = ((elapsed * 0.45 + sw.phase) % 1)
        sw.sprite.position.set(
          sw.baseX + Math.sin(elapsed * 2 + sw.phase) * 0.025,
          1.12 + cyc * 0.34,
          sw.baseZ,
        )
        ;(sw.sprite.material as THREE.SpriteMaterial).opacity = Math.sin(cyc * Math.PI) * 0.42
      }

      // Compute dynamic batter color from chosen ingredients
      const batterColor = new THREE.Color('#f5e4c8')
      if (selIngs.length > 0) {
        const mixColor = new THREE.Color(0, 0, 0)
        let weight = 0
        for (const id of selIngs) {
          const opt = DAY16_INGREDIENTS.find((o) => o.id === id)
          if (opt) {
            mixColor.add(new THREE.Color(opt.batterTint))
            weight += 1
          }
        }
        if (weight > 0) {
          mixColor.multiplyScalar(1 / weight)
          batterColor.lerp(mixColor, 0.85)
        }
      }
      batterMat.color.lerp(batterColor, 1 - Math.exp(-5 * dt))

      // Sync chunks inside mixing bowl when ingredients change
      const sig = selIngs.join('|')
      if (sig !== lastChunkSignature) {
        lastChunkSignature = sig
        while (bowlChunkGroup.children.length > 0) {
          bowlChunkGroup.remove(bowlChunkGroup.children[0])
        }
        selIngs.forEach((id, i) => {
          const opt = DAY16_INGREDIENTS.find((o) => o.id === id)
          if (!opt) return
          const chunk = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 10, 8),
            new THREE.MeshStandardMaterial({ color: opt.color, roughness: 0.45 }),
          )
          const a = (i / Math.max(1, selIngs.length)) * Math.PI * 2
          const r = 0.14 + (i % 3) * 0.06
          chunk.position.set(Math.cos(a) * r, 0.28 + (i % 2) * 0.025, Math.sin(a) * r)
          bowlChunkGroup.add(chunk)
        })
      }

      // Visibility of prep stage vs cake stage
      const isOutside = st === 'INTRO' || st === 'FACHADA'
      const isMixingOrIngredients = st === 'PASTELERIA' || st === 'INGREDIENTES' || st === 'MEZCLA'
      const isCakeVisible =
        st === 'FORMA' ||
        st === 'HORNO' ||
        st === 'DECORACION' ||
        st === 'PRESENTACION' ||
        st === 'INVITACION' ||
        st === 'COMPLETADO'

      doorOpenProg = THREE.MathUtils.lerp(doorOpenProg, isOutside ? 0 : 1, 1 - Math.exp(-3 * dt))
      doorPivotL.rotation.y = -doorOpenProg * 1.45
      doorPivotR.rotation.y = doorOpenProg * 1.45

      bowlGroup.visible = isMixingOrIngredients
      mixerGroup.visible = isMixingOrIngredients
      cakeStandGroup.visible = isCakeVisible

      // Interactive 3D ingredients visibility & hover/flight animation
      const showIngs = st === 'INGREDIENTES'
      ingredientRigs.forEach((rig, i) => {
        rig.group.visible = showIngs
        if (!showIngs) return
        const isSelected = selIngs.includes(rig.id)
        const bob = Math.sin(elapsed * 2 + i * 0.7) * 0.018
        if (rig.flightT > 0) {
          rig.flightT = Math.max(0, rig.flightT - dt * 2.4)
          const p = 1 - rig.flightT
          const bowlTarget = new THREE.Vector3(0, 1.38, 0.05)
          rig.group.position.lerpVectors(rig.restPos, bowlTarget, Math.sin(p * Math.PI))
          rig.group.position.y += Math.sin(p * Math.PI) * 0.45
        } else {
          rig.group.position.set(
            rig.restPos.x,
            rig.restPos.y + bob + (rig.hovered ? 0.09 : 0) + (isSelected ? 0.035 : 0),
            rig.restPos.z,
          )
        }
        const targetScale = rig.hovered ? 1.25 : isSelected ? 1.12 : 1.0
        rig.group.scale.setScalar(THREE.MathUtils.lerp(rig.group.scale.x, targetScale, 1 - Math.exp(-10 * dt)))
        rig.group.rotation.y = elapsed * (rig.hovered ? 1.6 : 0.45) + i * 0.4
      })

      // Whisk rotation & batter cream stream during MEZCLA
      whiskSpeed = THREE.MathUtils.lerp(whiskSpeed, mixingNow ? 15 : 0.4, 1 - Math.exp(-8 * dt))
      whiskShaft.rotation.y += dt * whiskSpeed
      bowlChunkGroup.rotation.y += dt * (mixingNow ? 5.5 : 0.25)
      bowlChunkGroup.scale.setScalar(Math.max(0.2, 1 - (mixPct / 100) * 0.68))
      streamMesh.visible = st === 'MEZCLA' && mixingNow && mixPct < 85

      // Cake geometry sync
      const activeShape = shapeChoice ?? 'redondo'
      if (isCakeVisible) {
        rebuildCakeGeometry(activeShape, frostChoice, '#' + batterColor.getHexString())
        const showFrosting =
          st === 'DECORACION' ||
          st === 'PRESENTACION' ||
          st === 'INVITACION' ||
          st === 'COMPLETADO'
        if (frostingMesh) {
          frostingMesh.visible = showFrosting
        }
        toppingGroup.visible = showFrosting

        // Sync placed toppings meshes smoothly
        const desiredIds = new Set(toppingsList.map((t) => t.id))
        for (const [id, entry] of toppingMeshMap.entries()) {
          if (!desiredIds.has(id)) {
            toppingGroup.remove(entry.group)
            toppingMeshMap.delete(id)
          }
        }
        for (const item of toppingsList) {
          let entry = toppingMeshMap.get(item.id)
          if (!entry) {
            const m = buildPlacedToppingMesh(item.kind)
            m.position.set(item.x, 0.34, item.z)
            m.rotation.y = item.rotation
            m.scale.setScalar(0.05)
            toppingGroup.add(m)
            entry = { group: m, age: 0 }
            toppingMeshMap.set(item.id, entry)
          }
          entry.age += dt * (reduced ? 5 : 1)
          const popT = Math.min(1, entry.age / 0.35)
          const bounce = popT < 1 ? 1 + Math.sin(popT * Math.PI) * 0.26 : 1
          entry.group.scale.setScalar(item.scale * Math.min(1, popT) * bounce)
        }
      }

      // Oven door & tray bake glide + final Table-for-Two placement
      if (st === 'HORNO') {
        const doorOpen = ovenPct < 20 || ovenPct > 86 ? 1 : 0
        ovenDoorPivot.rotation.x = THREE.MathUtils.lerp(
          ovenDoorPivot.rotation.x,
          doorOpen * 1.15,
          1 - Math.exp(-5 * dt),
        )
        ovenGlowLight.intensity =
          ovenPct >= 18 && ovenPct <= 90 ? 2.4 + Math.sin(elapsed * 6) * 0.45 : 0.4

        // Move cakeStand smoothly between bench (0, 1.04, 0.05) and oven chamber (2.45, 0.85, -1.25)
        const inOvenT = THREE.MathUtils.clamp(
          ovenPct < 50 ? ovenPct / 24 : (96 - ovenPct) / 20,
          0,
          1,
        )
        const benchWorld = new THREE.Vector3(0, 1.04, 0.05)
        const ovenWorld = new THREE.Vector3(2.45, 0.72, -1.5)
        cakeStandGroup.position.lerpVectors(benchWorld, ovenWorld, inOvenT)
        cakeStandGroup.rotation.y = 0
      } else if (st === 'INVITACION' || st === 'COMPLETADO') {
        ovenDoorPivot.rotation.x = 0
        ovenGlowLight.intensity = 0
        // Position the finished cake right onto the Table for Two!
        cakeStandGroup.position.set(-2.55, 0.96, 0.2)
        cakeStandGroup.rotation.y += dt * 0.22
      } else {
        ovenDoorPivot.rotation.x = 0
        ovenGlowLight.intensity = 0
        cakeStandGroup.position.set(0, 1.04, 0.05)
        if (st === 'PRESENTACION') {
          cakeStandGroup.rotation.y += dt * 0.52
        } else if (st === 'DECORACION') {
          cakeStandGroup.rotation.y = THREE.MathUtils.lerp(
            cakeStandGroup.rotation.y,
            orbitRad,
            1 - Math.exp(-7 * dt),
          )
        } else {
          cakeStandGroup.rotation.y = 0
        }
      }

      // Camera choreography across all states
      const isPortrait = camera.aspect < 1
      if (st === 'INTRO' || st === 'FACHADA') {
        desiredCamPos.set(
          Math.sin(elapsed * 0.25) * 0.35,
          isPortrait ? 2.4 : 2.15,
          isPortrait ? 8.8 : 7.8,
        )
        desiredLook.set(0, 1.85, 3.8)
      } else if (st === 'PASTELERIA') {
        desiredCamPos.set(0, isPortrait ? 2.65 : 2.35, isPortrait ? 3.8 : 3.2)
        desiredLook.set(0, 1.55, -0.4)
      } else if (st === 'INGREDIENTES') {
        desiredCamPos.set(0, isPortrait ? 2.75 : 2.32, isPortrait ? 2.65 : 2.05)
        desiredLook.set(0, 1.15, 0.25)
      } else if (st === 'MEZCLA') {
        desiredCamPos.set(0.32, isPortrait ? 2.2 : 1.95, isPortrait ? 1.95 : 1.52)
        desiredLook.set(0, 1.24, 0.28)
      } else if (st === 'FORMA') {
        desiredCamPos.set(0.55, isPortrait ? 2.35 : 2.05, isPortrait ? 2.1 : 1.72)
        desiredLook.set(0, 1.32, 0.28)
      } else if (st === 'HORNO') {
        desiredCamPos.set(1.35, isPortrait ? 2.05 : 1.78, isPortrait ? 2.45 : 1.75)
        desiredLook.set(2.05, 1.02, -1.15)
      } else if (st === 'DECORACION') {
        if (preset === 'top') {
          desiredCamPos.set(0, isPortrait ? 2.82 : 2.42, isPortrait ? 0.72 : 0.48)
        } else if (preset === 'front') {
          desiredCamPos.set(0, isPortrait ? 1.92 : 1.7, isPortrait ? 2.38 : 1.65)
        } else {
          desiredCamPos.set(isPortrait ? 0.62 : 0.75, isPortrait ? 2.34 : 1.98, isPortrait ? 2.28 : 1.52)
        }
        desiredLook.set(0, 1.38, 0.28)
      } else if (st === 'PRESENTACION') {
        desiredCamPos.set(0.15, isPortrait ? 2.35 : 2.05, isPortrait ? 2.55 : 2.05)
        desiredLook.set(0, 1.42, 0.25)
      } else {
        // INVITACION / COMPLETADO: Table for Two
        desiredCamPos.set(-1.35, isPortrait ? 2.3 : 2.05, isPortrait ? 2.85 : 2.25)
        desiredLook.set(-2.55, 1.18, 0.42)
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
      <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dorado/65 bg-gradient-to-b from-[#fcebf0] via-[#fff6ee] to-[#f4dde3] p-6 text-center sm:h-[385px]">
        <div className="max-w-md space-y-2">
          <p className="font-display text-xl font-semibold text-vino">
            {DAY_16_TEXT.signTitle} 🍰
          </p>
          <p className="text-sm text-tinta-suave">
            Tu navegador no activó la vista 3D en este dispositivo, pero puedes preparar, hornear y
            decorar todo el postrecito desde los controles de abajo.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-2xl border border-dorado/60 bg-[#f6dfe3] shadow-inner sm:h-[395px]">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Pastelería 3D interactiva G + D"
      />
    </div>
  )
}
