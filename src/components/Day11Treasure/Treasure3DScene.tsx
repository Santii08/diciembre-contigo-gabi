import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  DECORATIVE_SKY_STARS,
  HEART_TARGET_STARS,
  type Day11FSMState,
} from '../../data/day11Treasure'

interface Treasure3DSceneProps {
  fsmState: Day11FSMState
  introDoorOpening: boolean
  jacketInteracted: boolean
  keyObtained: boolean
  discoveredFlowers: string[]
  boxInspected: boolean
  boxSolved: boolean
  connectedStarIndices: number[]
  chestOpening: boolean
  chestOpened: boolean
  onInspectJacket: () => void
  onDiscoverFlower: (flowerId: string) => void
  onInspectBox: () => void
  onClickTargetStar: (starIdx: number) => void
  onClickWrongStar: () => void
  onStartOpenChest: () => void
}

function createGlowTexture(inner = 'rgba(255,248,224,1)', mid = 'rgba(228,188,108,0.58)'): THREE.CanvasTexture {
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

function createHeartShapeGeometry(scale = 0.14): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(0, 0.25 * scale)
  s.bezierCurveTo(0, 0.65 * scale, -0.55 * scale, 0.65 * scale, -0.55 * scale, 0.2 * scale)
  s.bezierCurveTo(-0.55 * scale, -0.18 * scale, -0.15 * scale, -0.42 * scale, 0, -0.62 * scale)
  s.bezierCurveTo(0.15 * scale, -0.42 * scale, 0.55 * scale, -0.18 * scale, 0.55 * scale, 0.2 * scale)
  s.bezierCurveTo(0.55 * scale, 0.65 * scale, 0, 0.65 * scale, 0, 0.25 * scale)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04 * scale, bevelEnabled: true, bevelSize: 0.015 * scale, bevelThickness: 0.015 * scale, bevelSegments: 2 })
  g.center()
  return g
}

export function Treasure3DScene({
  fsmState,
  introDoorOpening,
  jacketInteracted,
  keyObtained,
  discoveredFlowers,
  boxInspected,
  boxSolved,
  connectedStarIndices,
  chestOpening,
  chestOpened,
  onInspectJacket,
  onDiscoverFlower,
  onInspectBox,
  onClickTargetStar,
  onClickWrongStar,
  onStartOpenChest,
}: Treasure3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({
    fsmState,
    introDoorOpening,
    jacketInteracted,
    keyObtained,
    discoveredFlowers,
    boxInspected,
    boxSolved,
    connectedStarIndices,
    chestOpening,
    chestOpened,
  })
  const callbacksRef = useRef({
    onInspectJacket,
    onDiscoverFlower,
    onInspectBox,
    onClickTargetStar,
    onClickWrongStar,
    onStartOpenChest,
  })

  useEffect(() => {
    stateRef.current = {
      fsmState,
      introDoorOpening,
      jacketInteracted,
      keyObtained,
      discoveredFlowers,
      boxInspected,
      boxSolved,
      connectedStarIndices,
      chestOpening,
      chestOpened,
    }
    callbacksRef.current = {
      onInspectJacket,
      onDiscoverFlower,
      onInspectBox,
      onClickTargetStar,
      onClickWrongStar,
      onStartOpenChest,
    }
  }, [
    fsmState,
    introDoorOpening,
    jacketInteracted,
    keyObtained,
    discoveredFlowers,
    boxInspected,
    boxSolved,
    connectedStarIndices,
    chestOpening,
    chestOpened,
    onInspectJacket,
    onDiscoverFlower,
    onInspectBox,
    onClickTargetStar,
    onClickWrongStar,
    onStartOpenChest,
  ])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 400)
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
    const bgColor = new THREE.Color('#071018')
    scene.background = bgColor
    const fog = new THREE.FogExp2('#071018', 0.03)
    scene.fog = fog

    const camera = new THREE.PerspectiveCamera(46, (container.clientWidth || 640) / (container.clientHeight || 400), 0.1, 70)
    camera.position.set(0, 2.4, 8.8)
    const lookTarget = new THREE.Vector3(0, 1.3, 0)
    camera.lookAt(lookTarget)

    const geometries: THREE.BufferGeometry[] = []
    const materials: THREE.Material[] = []
    const textures: THREE.Texture[] = []
    const geo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g)
      return g
    }
    const mat = <T extends THREE.Material>(m: T): T => {
      materials.push(m)
      return m
    }
    const glowTex = createGlowTexture()
    const starGlowTex = createGlowTexture('rgba(255,252,235,1)', 'rgba(195,220,255,0.65)')
    const blueGlowTex = createGlowTexture('rgba(220,245,255,1)', 'rgba(110,195,245,0.55)')
    textures.push(glowTex, starGlowTex, blueGlowTex)

    // Shared lights
    const ambientLight = new THREE.AmbientLight('#b5cee0', 0.65)
    const hemiLight = new THREE.HemisphereLight('#b5dcff', '#161b18', 0.85)
    const keyDirLight = new THREE.DirectionalLight('#ffebc6', 1.4)
    keyDirLight.position.set(-3, 7, 4)
    keyDirLight.castShadow = true
    scene.add(ambientLight, hemiLight, keyDirLight)

    // Shared stylized PBR materials
    const goldMat = mat(new THREE.MeshStandardMaterial({ color: '#e2bd70', roughness: 0.25, metalness: 0.88 }))
    const darkWoodMat = mat(new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.68 }))
    const warmWoodMat = mat(new THREE.MeshStandardMaterial({ color: '#6b422a', roughness: 0.65 }))
    const stoneMat = mat(new THREE.MeshStandardMaterial({ color: '#475359', roughness: 0.82 }))
    const lightStoneMat = mat(new THREE.MeshStandardMaterial({ color: '#8f989e', roughness: 0.78 }))
    const foliageMat = mat(new THREE.MeshStandardMaterial({ color: '#143326', roughness: 0.86 }))
    const ivoryMat = mat(new THREE.MeshStandardMaterial({ color: '#f5ece0', roughness: 0.75 }))

    // Shared floating magical particles
    const dustCount = 96
    const dustGeo = geo(new THREE.BufferGeometry())
    const dustPos = new Float32Array(dustCount * 3)
    const dustSeeds = Array.from({ length: dustCount }, () => ({
      x: (Math.random() - 0.5) * 11,
      y: 0.35 + Math.random() * 4.2,
      z: (Math.random() - 0.5) * 9,
      ph: Math.random() * Math.PI * 2,
      sp: 0.6 + Math.random() * 0.7,
    }))
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
    const dustMat = mat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ffe399',
        size: 0.14,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(dustGeo, dustMat))

    const interactiveObjects: THREE.Object3D[] = []

    // =========================================================================
    // WORLD 0: INTRO — ENCHANTED NIGHT FOREST, STONE PATH & ANCIENT HEART DOOR
    // =========================================================================
    const introGroup = new THREE.Group()
    introGroup.visible = false
    scene.add(introGroup)

    const introGround = new THREE.Mesh(
      geo(new THREE.CircleGeometry(15, 48)),
      mat(new THREE.MeshStandardMaterial({ color: '#0d1f18', roughness: 0.94 })),
    )
    introGround.rotation.x = -Math.PI / 2
    introGround.receiveShadow = true
    introGroup.add(introGround)

    // Crescent moonlight disc glowing high between pine crowns
    const introMoon = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.95, 24, 24)),
      mat(new THREE.MeshBasicMaterial({ color: '#eef4ff' })),
    )
    introMoon.position.set(2.4, 5.2, -13.5)
    const introMoonHalo = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: starGlowTex, color: '#bcd9ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    introMoonHalo.position.set(2.4, 5.2, -13.5)
    introMoonHalo.scale.set(4.5, 4.5, 1)
    introGroup.add(introMoon, introMoonHalo)

    // Winding cobblestone pathway leading directly to ancient door
    for (let i = 0; i < 11; i++) {
      const stone = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.36 + (i % 2) * 0.08, 0.4, 0.08, 12)), stoneMat)
      stone.position.set(Math.sin(i * 0.52) * 0.42, 0.04, 5.6 - i * 0.8)
      stone.receiveShadow = true
      introGroup.add(stone)
    }

    // Layered pine silhouettes framing the path with depth
    for (let i = 0; i < 22; i++) {
      const side = i % 2 === 0 ? -1 : 1
      const depthIdx = Math.floor(i / 2)
      const x = side * (2.2 + (depthIdx % 3) * 1.1 + Math.random() * 0.5)
      const z = 4.6 - depthIdx * 1.15
      const h = 2.8 + (depthIdx % 3) * 0.85
      const trunk = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.11, 0.16, 1.3, 8)), darkWoodMat)
      trunk.position.set(x, 0.65, z)
      const pine = new THREE.Mesh(geo(new THREE.ConeGeometry(0.95, h, 9)), foliageMat)
      pine.position.set(x, 1.2 + h * 0.5, z)
      introGroup.add(trunk, pine)
    }

    // Ground mist glow patches
    ;[-2.2, 0, 2.2].forEach((mx, idx) => {
      const mist = new THREE.Sprite(
        mat(new THREE.SpriteMaterial({ map: blueGlowTex, color: '#9bc4d8', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })),
      )
      mist.position.set(mx, 0.35, -1.2 + idx * 1.6)
      mist.scale.set(3.8, 1.2, 1)
      introGroup.add(mist)
    })

    // Antique arched stone & timber door at path end with glowing heart emblem
    const doorStructure = new THREE.Group()
    doorStructure.position.set(0, 0, -3.2)
    ;[-1.12, 1.12].forEach((px) => {
      const pillar = new THREE.Mesh(geo(new THREE.BoxGeometry(0.34, 2.85, 0.44)), stoneMat)
      pillar.position.set(px, 1.42, 0)
      doorStructure.add(pillar)
    })
    const archTop = new THREE.Mesh(geo(new THREE.TorusGeometry(1.12, 0.18, 10, 28, Math.PI)), stoneMat)
    archTop.position.set(0, 2.85, 0)
    doorStructure.add(archTop)

    // Warm golden light spilling from behind door when opened
    const doorPortalGlow = new THREE.Mesh(
      geo(new THREE.PlaneGeometry(1.9, 2.75)),
      mat(new THREE.MeshBasicMaterial({ color: '#ffe5a6', transparent: true, opacity: 0.0 })),
    )
    doorPortalGlow.position.set(0, 1.4, -0.12)
    const doorWarmLight = new THREE.PointLight('#ffcf78', 0.4, 7.5, 1.2)
    doorWarmLight.position.set(0, 1.5, -0.25)

    // Hinged double door panels that swing cleanly inward
    const leftDoorPivot = new THREE.Group()
    leftDoorPivot.position.set(-0.94, 0, 0.02)
    const leftPanel = new THREE.Mesh(geo(new THREE.BoxGeometry(0.92, 2.72, 0.14)), darkWoodMat)
    leftPanel.position.set(0.46, 1.36, 0)
    const leftBand = new THREE.Mesh(geo(new THREE.BoxGeometry(0.88, 0.08, 0.16)), goldMat)
    leftBand.position.set(0.46, 0.85, 0)
    leftDoorPivot.add(leftPanel, leftBand)

    const rightDoorPivot = new THREE.Group()
    rightDoorPivot.position.set(0.94, 0, 0.02)
    const rightPanel = new THREE.Mesh(geo(new THREE.BoxGeometry(0.92, 2.72, 0.14)), darkWoodMat)
    rightPanel.position.set(-0.46, 1.36, 0)
    const rightBand = new THREE.Mesh(geo(new THREE.BoxGeometry(0.88, 0.08, 0.16)), goldMat)
    rightBand.position.set(-0.46, 0.85, 0)
    rightDoorPivot.add(rightPanel, rightBand)

    // Heart emblem + keyhole glow on door center
    const doorHeartMat = mat(
      new THREE.MeshStandardMaterial({ color: '#ffd985', emissive: '#ffae38', emissiveIntensity: 0.75, roughness: 0.25, metalness: 0.8 }),
    )
    const doorHeart = new THREE.Mesh(geo(createHeartShapeGeometry(0.32)), doorHeartMat)
    doorHeart.position.set(-0.08, 1.48, 0.09)
    rightDoorPivot.add(doorHeart) // Moves cleanly with right panel when opening

    const keyholeHalo = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe49e', transparent: true, opacity: 0.68, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    keyholeHalo.position.set(0, 1.45, 0.22)
    keyholeHalo.scale.set(0.95, 0.95, 1)

    doorStructure.add(doorPortalGlow, doorWarmLight, leftDoorPivot, rightDoorPivot, keyholeHalo)
    introGroup.add(doorStructure)

    // =========================================================================
    // WORLD 1: ESCENA 1 — WARM DRESSING ROOM / BEDROOM + SCULPTED JACKET & KEY
    // =========================================================================
    const escena1Group = new THREE.Group()
    escena1Group.visible = false
    scene.add(escena1Group)

    const roomFloor = new THREE.Mesh(geo(new THREE.PlaneGeometry(11, 10)), warmWoodMat)
    roomFloor.rotation.x = -Math.PI / 2
    roomFloor.receiveShadow = true
    const roomWallBack = new THREE.Mesh(
      geo(new THREE.BoxGeometry(9.6, 5.4, 0.2)),
      mat(new THREE.MeshStandardMaterial({ color: '#382a26', roughness: 0.88 })),
    )
    roomWallBack.position.set(0, 2.7, -2.8)
    const roomWallLeft = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.2, 5.4, 8)),
      mat(new THREE.MeshStandardMaterial({ color: '#2f2320', roughness: 0.88 })),
    )
    roomWallLeft.position.set(-4.6, 2.7, 0.6)
    escena1Group.add(roomFloor, roomWallBack, roomWallLeft)

    // Wardrobe (Armario) on back right
    const wardrobe = new THREE.Mesh(geo(new THREE.BoxGeometry(1.75, 2.65, 0.85)), darkWoodMat)
    wardrobe.position.set(2.35, 1.32, -2.05)
    const wardrobeTrim = new THREE.Mesh(geo(new THREE.BoxGeometry(1.85, 0.12, 0.92)), goldMat)
    wardrobeTrim.position.set(2.35, 2.66, -2.05)
    ;[-0.12, 0.12].forEach((hx) => {
      const handle = new THREE.Mesh(geo(new THREE.SphereGeometry(0.045, 10, 10)), goldMat)
      handle.position.set(2.35 + hx, 1.3, -1.6)
      escena1Group.add(handle)
    })

    // Small night window on back left with gently swaying sheer curtains
    const winSky = new THREE.Mesh(
      geo(new THREE.PlaneGeometry(1.55, 1.75)),
      mat(new THREE.MeshBasicMaterial({ color: '#142342' })),
    )
    winSky.position.set(-2.35, 2.05, -2.68)
    const winMoon = new THREE.Mesh(geo(new THREE.CircleGeometry(0.2, 16)), mat(new THREE.MeshBasicMaterial({ color: '#fff3d6' })))
    winMoon.position.set(-2.05, 2.45, -2.66)
    const curtainMat = mat(new THREE.MeshStandardMaterial({ color: '#eadbc8', roughness: 0.82, transparent: true, opacity: 0.9 }))
    const curtainL = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.14, 0.22, 1.88, 10)), curtainMat)
    curtainL.position.set(-3.0, 2.02, -2.55)
    const curtainR = curtainL.clone()
    curtainR.position.x = -1.7

    // Side table + warm glowing lamp + cozy upholstered chair
    const sideTable = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.45, 0.42, 0.72, 16)), darkWoodMat)
    sideTable.position.set(-1.35, 0.36, -1.35)
    const lampBase = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.07, 0.11, 0.22, 12)), goldMat)
    lampBase.position.set(-1.35, 0.83, -1.35)
    const lampShadeMat = mat(
      new THREE.MeshStandardMaterial({ color: '#ffebd0', emissive: '#ffaa4a', emissiveIntensity: 0.95, roughness: 0.6 }),
    )
    const lampShade = new THREE.Mesh(geo(new THREE.ConeGeometry(0.26, 0.28, 16, 1, true)), lampShadeMat)
    lampShade.position.set(-1.35, 1.05, -1.35)
    const roomLampLight = new THREE.PointLight('#ffb868', 2.6, 7.5, 1.3)
    roomLampLight.position.set(-1.35, 1.25, -1.2)

    const chairSeat = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.68, 0.14, 0.68)),
      mat(new THREE.MeshStandardMaterial({ color: '#6b1d33', roughness: 0.78 })),
    )
    chairSeat.position.set(-2.3, 0.44, -0.3)
    const chairBack = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.68, 0.62, 0.12)),
      mat(new THREE.MeshStandardMaterial({ color: '#6b1d33', roughness: 0.78 })),
    )
    chairBack.position.set(-2.3, 0.78, -0.6)
    escena1Group.add(wardrobe, wardrobeTrim, winSky, winMoon, curtainL, curtainR, sideTable, lampBase, lampShade, roomLampLight, chairSeat, chairBack)

    // Wooden coat rack (Perchero) + Sculpted volume Jacket with lapels, collar, pockets & breeze pivot
    const rackGroup = new THREE.Group()
    rackGroup.position.set(0.25, 0, -0.75)
    const rackBase = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.42, 0.48, 0.09, 20)), darkWoodMat)
    rackBase.position.y = 0.045
    const rackPole = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.048, 0.068, 2.2, 14)), darkWoodMat)
    rackPole.position.y = 1.1
    const rackHook = new THREE.Mesh(geo(new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI)), goldMat)
    rackHook.position.set(0, 1.98, 0.08)

    const jacketPivot = new THREE.Group()
    jacketPivot.position.set(0, 1.92, 0.16)
    const fabricMat = mat(new THREE.MeshStandardMaterial({ color: '#212736', roughness: 0.76 }))
    const lapelMat = mat(new THREE.MeshStandardMaterial({ color: '#2e364a', roughness: 0.68 }))
    const shoulderYoke = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.22, 0.36, 0.22, 16)), fabricMat)
    shoulderYoke.scale.set(1.25, 1, 0.62)
    shoulderYoke.position.y = -0.14
    const torsoCore = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.29, 0.34, 0.74, 18)), fabricMat)
    torsoCore.scale.set(1.18, 1, 0.56)
    torsoCore.position.y = -0.56
    const collar = new THREE.Mesh(geo(new THREE.TorusGeometry(0.16, 0.045, 8, 18, Math.PI * 1.45)), lapelMat)
    collar.rotation.set(Math.PI / 2.2, 0, Math.PI * 0.22)
    collar.position.set(0, -0.02, 0.02)
    const lapelL = new THREE.Mesh(geo(new THREE.BoxGeometry(0.1, 0.42, 0.04)), lapelMat)
    lapelL.position.set(-0.1, -0.28, 0.17)
    lapelL.rotation.z = -0.18
    const lapelR = lapelL.clone()
    lapelR.position.x = 0.1
    lapelR.rotation.z = 0.18
    const sleeveL = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.085, 0.6, 8, 12)), fabricMat)
    sleeveL.position.set(-0.4, -0.44, 0.02)
    sleeveL.rotation.z = 0.18
    const sleeveR = sleeveL.clone()
    sleeveR.position.x = 0.4
    sleeveR.rotation.z = -0.18

    const jacketHitBox = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.65, 12, 12)),
      mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
    )
    jacketHitBox.position.set(0, -0.45, 0.05)
    jacketHitBox.userData = { action: 'jacket' }
    torsoCore.userData = { action: 'jacket' }
    jacketPivot.add(shoulderYoke, torsoCore, collar, lapelL, lapelR, sleeveL, sleeveR, jacketHitBox)
    interactiveObjects.push(jacketHitBox, torsoCore)

    const jacketBeam = new THREE.SpotLight('#ffd898', 4.2, 7.0, 0.55, 0.7)
    jacketBeam.position.set(0.25, 3.6, 1.2)
    jacketBeam.target = jacketPivot
    const jacketBeaconHalo = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe1a6', transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    jacketBeaconHalo.position.set(0, -0.45, 0.28)
    jacketBeaconHalo.scale.set(1.15, 1.15, 1)
    jacketPivot.add(jacketBeaconHalo)

    // Floating ornate golden key (appears once Pista 1 is solved)
    const scene1Key = new THREE.Group()
    scene1Key.position.set(0.75, 1.45, 0.4)
    scene1Key.visible = false
    const kBow = new THREE.Mesh(geo(new THREE.TorusGeometry(0.11, 0.026, 10, 22)), goldMat)
    const kShaft = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 10)), goldMat)
    kShaft.position.y = -0.25
    const kTooth1 = new THREE.Mesh(geo(new THREE.BoxGeometry(0.09, 0.028, 0.024)), goldMat)
    kTooth1.position.set(0.05, -0.36, 0)
    const kTooth2 = kTooth1.clone()
    kTooth2.position.y = -0.3
    kTooth2.scale.x = 0.7
    scene1Key.add(kBow, kShaft, kTooth1, kTooth2)

    rackGroup.add(rackBase, rackPole, rackHook, jacketPivot)
    escena1Group.add(rackGroup, jacketBeam, scene1Key)

    // =========================================================================
    // WORLD 2: ESCENA 2 — MAGICAL NOCTURNAL GARDEN (TULIPS, BLUEBELLS, LILIES — ZERO ROSES!)
    // =========================================================================
    const escena2Group = new THREE.Group()
    escena2Group.visible = false
    scene.add(escena2Group)

    const gardenFloor = new THREE.Mesh(
      geo(new THREE.CircleGeometry(15, 48)),
      mat(new THREE.MeshStandardMaterial({ color: '#0e241b', roughness: 0.92 })),
    )
    gardenFloor.rotation.x = -Math.PI / 2
    gardenFloor.receiveShadow = true
    escena2Group.add(gardenFloor)

    // Stone path + mossy vine entrance arch + rear lit arch
    for (let s = 0; s < 10; s++) {
      const st = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.32, 0.35, 0.06, 12)), stoneMat)
      st.position.set(Math.sin(s * 0.6) * 0.6, 0.03, 3.6 - s * 0.72)
      escena2Group.add(st)
    }

    // Illuminated garden stone fountain at center-right
    const fountainGroup = new THREE.Group()
    fountainGroup.position.set(0.75, 0, -0.45)
    const fBasin = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.95, 1.08, 0.38, 24)), lightStoneMat)
    fBasin.position.y = 0.19
    const fWater = new THREE.Mesh(
      geo(new THREE.CircleGeometry(0.84, 24)),
      mat(new THREE.MeshPhysicalMaterial({ color: '#38d2eb', emissive: '#1484a6', emissiveIntensity: 0.55, roughness: 0.08, clearcoat: 1 })),
    )
    fWater.rotation.x = -Math.PI / 2
    fWater.position.y = 0.39
    const fSpire = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.14, 0.22, 0.78, 16)), lightStoneMat)
    fSpire.position.y = 0.58
    const fTopBowl = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.38, 0.18, 0.16, 18)), lightStoneMat)
    fTopBowl.position.y = 0.98
    const fLight = new THREE.PointLight('#6ce7ff', 1.4, 4.5, 1.4)
    fLight.position.y = 0.85
    fountainGroup.add(fBasin, fWater, fSpire, fTopBowl, fLight)
    escena2Group.add(fountainGroup)

    // Rear illuminated garden archway
    const rearArch = new THREE.Group()
    rearArch.position.set(-0.25, 0, -2.9)
    ;[-0.85, 0.85].forEach((ax) => {
      const post = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.1, 0.12, 2.15, 10)), stoneMat)
      post.position.set(ax, 1.08, 0)
      rearArch.add(post)
    })
    const rearArchTop = new THREE.Mesh(geo(new THREE.TorusGeometry(0.85, 0.11, 10, 24, Math.PI)), foliageMat)
    rearArchTop.position.y = 2.15
    rearArch.add(rearArchTop)
    escena2Group.add(rearArch)

    // Garden lanterns along path
    const lanternLights: THREE.PointLight[] = []
    ;[
      [-2.1, 1.55],
      [2.15, 1.05],
      [-1.35, -1.95],
    ].forEach(([lx, lz]) => {
      const post = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.035, 0.045, 1.25, 8)), darkWoodMat)
      post.position.set(lx, 0.62, lz)
      const head = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.11, 0.09, 0.22, 6)),
        mat(new THREE.MeshBasicMaterial({ color: '#ffe199' })),
      )
      head.position.set(lx, 1.3, lz)
      const ll = new THREE.PointLight('#ffcf7a', 1.5, 4.8, 1.5)
      ll.position.set(lx, 1.35, lz)
      lanternLights.push(ll)
      escena2Group.add(post, head, ll)
    })

    // Non-rose leafy shrubbery around garden perimeter
    for (let b = 0; b < 14; b++) {
      const ang = (b / 14) * Math.PI * 2
      if (Math.abs(ang - Math.PI / 2) < 0.5) continue
      const bx = Math.cos(ang) * (4.1 + (b % 2) * 0.7)
      const bz = Math.sin(ang) * (3.7 + (b % 2) * 0.6)
      const shrub = new THREE.Mesh(geo(new THREE.DodecahedronGeometry(0.55 + (b % 3) * 0.14, 1)), foliageMat)
      shrub.scale.set(1.2, 0.75, 1.1)
      shrub.position.set(bx, 0.35, bz)
      escena2Group.add(shrub)
    }

    // 3 Spatially Separate Non-Rose Special Flowers: Bluebell, Golden Tulip, Starlight Lily
    const stemMat = mat(new THREE.MeshStandardMaterial({ color: '#427852', roughness: 0.7 }))
    const gardenFlowerDefs = [
      { id: 'ternura', x: -1.65, z: 1.35, color: '#8ac8ff', type: 'bluebell' as const },
      { id: 'alegria', x: 1.68, z: -0.25, color: '#ffcf6e', type: 'tulip' as const },
      { id: 'amor', x: -0.25, z: -2.45, color: '#e9c7ff', type: 'lily' as const },
    ]
    const gardenFlowerNodes = gardenFlowerDefs.map((fd) => {
      const fg = new THREE.Group()
      fg.position.set(fd.x, 0, fd.z)

      const stem = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.025, 0.032, 0.68, 10)), stemMat)
      stem.position.y = 0.34
      // Twin arching basal leaves
      ;[-1, 1].forEach((side) => {
        const leaf = new THREE.Mesh(geo(new THREE.BoxGeometry(0.28, 0.015, 0.09)), stemMat)
        leaf.position.set(side * 0.14, 0.14, 0)
        leaf.rotation.z = side * 0.48
        fg.add(leaf)
      })

      const petalMat = mat(
        new THREE.MeshStandardMaterial({
          color: fd.color,
          emissive: fd.color,
          emissiveIntensity: 0.45,
          roughness: 0.35,
          side: THREE.DoubleSide,
        }),
      )

      const headGroup = new THREE.Group()
      headGroup.position.y = 0.7
      if (fd.type === 'bluebell') {
        // Hanging fluted bell cup (6 scalloped petals)
        const bell = new THREE.Mesh(geo(new THREE.ConeGeometry(0.18, 0.3, 6, 1, true)), petalMat)
        bell.position.y = 0.04
        const core = new THREE.Mesh(geo(new THREE.SphereGeometry(0.06, 10, 10)), goldMat)
        headGroup.add(bell, core)
      } else if (fd.type === 'tulip') {
        // Distinct 4-cupped tulip silhouette
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2
          const pet = new THREE.Mesh(geo(new THREE.SphereGeometry(0.12, 12, 10)), petalMat)
          pet.scale.set(0.75, 1.55, 0.38)
          pet.position.set(Math.cos(a) * 0.075, 0.12, Math.sin(a) * 0.075)
          pet.rotation.y = -a + Math.PI / 2
          pet.rotation.x = 0.22
          headGroup.add(pet)
        }
      } else {
        // Starlight 6-point trumpet lily
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2
          const pet = new THREE.Mesh(geo(new THREE.ConeGeometry(0.075, 0.28, 4)), petalMat)
          pet.position.set(Math.cos(a) * 0.14, 0.08, Math.sin(a) * 0.14)
          pet.rotation.y = -a + Math.PI / 2
          pet.rotation.z = -1.05
          headGroup.add(pet)
        }
        const lilyCore = new THREE.Mesh(geo(new THREE.SphereGeometry(0.055, 10, 10)), goldMat)
        lilyCore.position.y = 0.1
        headGroup.add(lilyCore)
      }

      const halo = new THREE.Sprite(
        mat(new THREE.SpriteMaterial({ map: glowTex, color: fd.color, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false })),
      )
      halo.scale.set(1.1, 1.1, 1)
      halo.position.y = 0.75

      const hit = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.52, 12, 12)),
        mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hit.position.y = 0.65
      hit.userData = { action: 'flower', flowerId: fd.id }

      fg.add(stem, headGroup, halo, hit)
      escena2Group.add(fg)
      interactiveObjects.push(hit)
      return { id: fd.id, group: fg, headGroup, petalMat, halo }
    })

    // Floating Map Fragment orb when all 3 flowers are found
    const gardenMapOrb = new THREE.Mesh(geo(new THREE.OctahedronGeometry(0.18, 0)), goldMat)
    gardenMapOrb.position.set(0.75, 1.65, -0.45)
    gardenMapOrb.visible = false
    escena2Group.add(gardenMapOrb)

    // =========================================================================
    // WORLD 3: ESCENA 3 — LIBRARY / MEMORY ROOM & CARVED MEMORY BOX (ZERO AUDIO)
    // =========================================================================
    const escena3Group = new THREE.Group()
    escena3Group.visible = false
    scene.add(escena3Group)

    const libFloor = new THREE.Mesh(geo(new THREE.PlaneGeometry(11, 10)), warmWoodMat)
    libFloor.rotation.x = -Math.PI / 2
    const libBack = new THREE.Mesh(
      geo(new THREE.BoxGeometry(9.6, 5.2, 0.2)),
      mat(new THREE.MeshStandardMaterial({ color: '#2b1e1c', roughness: 0.85 })),
    )
    libBack.position.set(0, 2.6, -3.1)
    escena3Group.add(libFloor, libBack)

    // Deep oak bookshelves lined with varied colored books
    const spineColors = ['#6b1d33', '#234232', '#1c2b4a', '#7c5328', '#d9be8b']
    ;[-2.35, 2.35].forEach((bx, sideIdx) => {
      const shelf = new THREE.Mesh(geo(new THREE.BoxGeometry(1.75, 2.8, 0.55)), darkWoodMat)
      shelf.position.set(bx, 1.4, -2.7)
      escena3Group.add(shelf)
      for (let row = 0; row < 3; row++) {
        for (let b = 0; b < 7; b++) {
          const book = new THREE.Mesh(
            geo(new THREE.BoxGeometry(0.16, 0.36 + ((b + row) % 3) * 0.04, 0.28)),
            mat(new THREE.MeshStandardMaterial({ color: spineColors[(b + row + sideIdx) % spineColors.length], roughness: 0.72 })),
          )
          book.position.set(bx - 0.56 + b * 0.19, 0.62 + row * 0.72, -2.52)
          escena3Group.add(book)
        }
      }
    })

    // Framed gold botanical artwork (abstract silhouette — zero invented personal photos)
    ;[-0.85, 0.85].forEach((fx) => {
      const frame = new THREE.Mesh(geo(new THREE.BoxGeometry(0.62, 0.78, 0.05)), goldMat)
      frame.position.set(fx, 2.25, -2.98)
      const canvas = new THREE.Mesh(geo(new THREE.PlaneGeometry(0.5, 0.66)), ivoryMat)
      canvas.position.set(fx, 2.25, -2.94)
      const emblem = new THREE.Mesh(geo(new THREE.OctahedronGeometry(0.12, 0)), goldMat)
      emblem.position.set(fx, 2.25, -2.92)
      escena3Group.add(frame, canvas, emblem)
    })

    // Carved center table + ornate antique Memory Box with heart clasp
    const memTable = new THREE.Mesh(geo(new THREE.CylinderGeometry(1.05, 0.92, 0.76, 24)), darkWoodMat)
    memTable.position.set(0, 0.38, -0.45)
    const memBoxGroup = new THREE.Group()
    memBoxGroup.position.set(0, 0.76, -0.45)

    const memBase = new THREE.Mesh(geo(new THREE.BoxGeometry(1.12, 0.44, 0.78)), warmWoodMat)
    memBase.position.y = 0.22
    memBase.userData = { action: 'box' }
    const memTrim = new THREE.Mesh(geo(new THREE.BoxGeometry(1.16, 0.07, 0.82)), goldMat)
    memTrim.position.y = 0.42
    memTrim.userData = { action: 'box' }
    const memClaspHeart = new THREE.Mesh(geo(createHeartShapeGeometry(0.16)), goldMat)
    memClaspHeart.position.set(0, 0.36, 0.42)
    memClaspHeart.userData = { action: 'box' }

    const memLidPivot = new THREE.Group()
    memLidPivot.position.set(0, 0.44, -0.39)
    const memLid = new THREE.Mesh(geo(new THREE.BoxGeometry(1.14, 0.14, 0.8)), warmWoodMat)
    memLid.position.set(0, 0.07, 0.39)
    memLid.userData = { action: 'box' }
    const memLidBand = new THREE.Mesh(geo(new THREE.BoxGeometry(0.12, 0.16, 0.82)), goldMat)
    memLidBand.position.set(0, 0.07, 0.39)
    memLidPivot.add(memLid, memLidBand)

    const memInnerLight = new THREE.PointLight('#ffd27d', 0.5, 4.5, 1.3)
    memInnerLight.position.set(0, 0.58, 0)
    const memParchment = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.42, 0.04, 0.32)),
      mat(new THREE.MeshStandardMaterial({ color: '#f7e6c4', emissive: '#ffce69', emissiveIntensity: 0.6, roughness: 0.4 })),
    )
    memParchment.position.set(0, 0.48, 0)
    memParchment.visible = false

    const memHitBox = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.76, 12, 12)),
      mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
    )
    memHitBox.position.set(0, 0.35, 0)
    memHitBox.userData = { action: 'box' }

    memBoxGroup.add(memBase, memTrim, memClaspHeart, memLidPivot, memInnerLight, memParchment, memHitBox)
    escena3Group.add(memTable, memBoxGroup)
    interactiveObjects.push(memHitBox, memBase, memLid)

    // =========================================================================
    // WORLD 4: ESCENA 4 — CELESTIAL STONE LOOKOUT & INTERACTIVE HEART CONSTELLATION
    // =========================================================================
    const escena4Group = new THREE.Group()
    escena4Group.visible = false
    scene.add(escena4Group)

    // Elevated lookout stone platform + balusters in foreground
    const lookoutPlatform = new THREE.Mesh(geo(new THREE.CylinderGeometry(3.8, 3.3, 0.36, 36)), stoneMat)
    lookoutPlatform.position.set(0, -0.18, 1.4)
    const lookoutRim = new THREE.Mesh(geo(new THREE.TorusGeometry(3.7, 0.06, 8, 48, Math.PI)), lightStoneMat)
    lookoutRim.rotation.x = Math.PI / 2
    lookoutRim.rotation.z = Math.PI
    lookoutRim.position.set(0, 0.48, 1.4)
    escena4Group.add(lookoutPlatform, lookoutRim)
    for (let i = -3; i <= 3; i++) {
      const ang = (i / 4) * 1.15
      const bal = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.055, 0.07, 0.48, 8)), lightStoneMat)
      bal.position.set(Math.sin(ang) * 3.65, 0.24, 1.4 - Math.cos(ang) * 3.65)
      escena4Group.add(bal)
    }

    // Distant cosmic nebulae + moon + background starfield
    const skyMoon = new THREE.Mesh(geo(new THREE.SphereGeometry(0.45, 20, 20)), mat(new THREE.MeshBasicMaterial({ color: '#f5f2e6' })))
    skyMoon.position.set(-2.9, 4.1, -6.5)
    const nebulaSprite = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: starGlowTex, color: '#6b85e3', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    nebulaSprite.position.set(0, 2.5, -5.8)
    nebulaSprite.scale.set(9.5, 6.0, 1)
    escena4Group.add(skyMoon, nebulaSprite)

    // Decorative distractor sky stars (clickable -> soft flash + non-counting hint)
    const decoStarNodes = DECORATIVE_SKY_STARS.map(([dx, dy, dz], idx) => {
      const m = mat(new THREE.MeshStandardMaterial({ color: '#cedcff', emissive: '#93b2ff', emissiveIntensity: 0.45, roughness: 0.3 }))
      const mesh = new THREE.Mesh(geo(new THREE.OctahedronGeometry(0.095, 0)), m)
      mesh.position.set(dx, dy, dz)
      const hit = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.32, 10, 10)),
        mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hit.position.set(dx, dy, dz)
      hit.userData = { action: 'wrong_star', idx }
      escena4Group.add(mesh, hit)
      interactiveObjects.push(hit)
      return { mesh, mat: m }
    })

    // 8 Real Heart Target Stars + pulsing guide ring + progressive golden line segments
    const targetStarNodes = HEART_TARGET_STARS.map((pt) => {
      const m = mat(
        new THREE.MeshStandardMaterial({
          color: '#fff1c9',
          emissive: '#ffbe4d',
          emissiveIntensity: 0.5,
          roughness: 0.2,
        }),
      )
      const starMesh = new THREE.Mesh(geo(new THREE.OctahedronGeometry(0.145, 0)), m)
      starMesh.position.set(...pt.pos)
      const halo = new THREE.Sprite(
        mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffd97a', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })),
      )
      halo.position.set(...pt.pos)
      halo.scale.set(0.65, 0.65, 1)

      const hit = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.42, 12, 12)),
        mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hit.position.set(...pt.pos)
      hit.userData = { action: 'target_star', starIdx: pt.index }

      escena4Group.add(starMesh, halo, hit)
      interactiveObjects.push(hit)
      return { index: pt.index, mesh: starMesh, mat: m, halo }
    })

    const heartPathPoints = [...HEART_TARGET_STARS.map((p) => new THREE.Vector3(...p.pos)), new THREE.Vector3(...HEART_TARGET_STARS[0].pos)]
    const heartConstGeo = geo(new THREE.BufferGeometry().setFromPoints(heartPathPoints))
    const heartConstMat = mat(new THREE.LineBasicMaterial({ color: '#ffdf88', transparent: true, opacity: 0.95 }))
    const heartConstLine = new THREE.Line(heartConstGeo, heartConstMat)
    heartConstGeo.setDrawRange(0, 0)
    escena4Group.add(heartConstLine)

    // =========================================================================
    // WORLD 5: ESCENA FINAL / CARTA FINAL — ENCHANTED GLADE & ELABORATE ANTIQUE CHEST
    // =========================================================================
    const finalGroup = new THREE.Group()
    finalGroup.visible = false
    scene.add(finalGroup)

    const gladeFloor = new THREE.Mesh(
      geo(new THREE.CircleGeometry(15, 48)),
      mat(new THREE.MeshStandardMaterial({ color: '#0e221b', roughness: 0.94 })),
    )
    gladeFloor.rotation.x = -Math.PI / 2
    finalGroup.add(gladeFloor)

    // Circular stone sanctuary plinth + stone steps
    const dais = new THREE.Mesh(geo(new THREE.CylinderGeometry(1.85, 2.05, 0.22, 32)), stoneMat)
    dais.position.y = 0.11
    finalGroup.add(dais)
    for (let i = 0; i < 6; i++) {
      const st = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.34, 0.36, 0.06, 12)), stoneMat)
      st.position.set(Math.sin(i * 0.45) * 0.25, 0.03, 5.2 - i * 0.72)
      finalGroup.add(st)
    }

    // Perimeter pines + non-rose wildflowers (lilies & bluebells)
    for (let t = 0; t < 16; t++) {
      const a = (t / 16) * Math.PI * 2
      if (Math.abs(a - Math.PI / 2) < 0.45) continue
      const rx = Math.cos(a) * (4.8 + (t % 3) * 0.75)
      const rz = Math.sin(a) * (4.3 + (t % 3) * 0.65)
      const tr = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.12, 0.15, 1.35, 8)), darkWoodMat)
      tr.position.set(rx, 0.68, rz)
      const top = new THREE.Mesh(geo(new THREE.ConeGeometry(0.95, 3.2, 9)), foliageMat)
      top.position.set(rx, 2.45, rz)
      finalGroup.add(tr, top)
    }
    ;[
      [-1.8, 1.15],
      [1.75, 1.25],
      [-1.4, -1.6],
      [1.55, -1.45],
    ].forEach(([fx, fz], i) => {
      const fl = new THREE.Mesh(
        geo(new THREE.ConeGeometry(0.14, 0.24, 6)),
        mat(new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#a9d8ff' : '#ffe59c', emissive: '#6e9ac4', emissiveIntensity: 0.3 })),
      )
      fl.position.set(fx, 0.35, fz)
      fl.rotation.x = Math.PI
      finalGroup.add(fl)
    })

    // Volumetric moon/sunlight shaft shining down onto chest
    const lightShaft = new THREE.Mesh(
      geo(new THREE.ConeGeometry(2.3, 6.2, 24, 1, true)),
      mat(new THREE.MeshBasicMaterial({ color: '#ffe5a3', transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false })),
    )
    lightShaft.position.set(0, 3.1, 0)
    finalGroup.add(lightShaft)

    // ELABORATE ANTIQUE CHEST (engraved bands, hinges, lockplate, heart emblem, animated golden key & orb)
    const finalChestGroup = new THREE.Group()
    finalChestGroup.position.set(0, 0.22, 0)

    const cBase = new THREE.Mesh(geo(new THREE.BoxGeometry(1.56, 0.72, 1.02)), darkWoodMat)
    cBase.position.y = 0.36
    const cBandBottom = new THREE.Mesh(geo(new THREE.BoxGeometry(1.6, 0.08, 1.06)), goldMat)
    cBandBottom.position.y = 0.1
    const cBandTop = new THREE.Mesh(geo(new THREE.BoxGeometry(1.6, 0.09, 1.06)), goldMat)
    cBandTop.position.y = 0.68
    ;[-0.52, 0.52].forEach((sx) => {
      const strap = new THREE.Mesh(geo(new THREE.BoxGeometry(0.11, 0.74, 1.08)), goldMat)
      strap.position.set(sx, 0.37, 0)
      finalChestGroup.add(strap)
    })

    // Hinges on rear edge + Heart lock emblem on front
    ;[-0.45, 0.45].forEach((hx) => {
      const hinge = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10)), goldMat)
      hinge.rotation.z = Math.PI / 2
      hinge.position.set(hx, 0.72, -0.52)
      finalChestGroup.add(hinge)
    })
    const lockPlate = new THREE.Mesh(geo(new THREE.BoxGeometry(0.28, 0.32, 0.06)), goldMat)
    lockPlate.position.set(0, 0.56, 0.53)
    const chestHeartEmblemMat = mat(
      new THREE.MeshStandardMaterial({ color: '#ffe08a', emissive: '#ffaa30', emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.85 }),
    )
    const chestHeartEmblem = new THREE.Mesh(geo(createHeartShapeGeometry(0.2)), chestHeartEmblemMat)
    chestHeartEmblem.position.set(0, 0.62, 0.57)

    const cLidPivot = new THREE.Group()
    cLidPivot.position.set(0, 0.72, -0.51)
    // Solid vaulted half-cylinder chest roof using ExtrudeGeometry along X + side gold bands
    const vaultShape = new THREE.Shape()
    vaultShape.absarc(0, 0, 0.51, 0, Math.PI, false)
    vaultShape.closePath()
    const cLidGeo = geo(new THREE.ExtrudeGeometry(vaultShape, { depth: 1.56, bevelEnabled: false }))
    cLidGeo.rotateY(Math.PI / 2)
    cLidGeo.translate(-0.78, 0, 0.51)
    const cLidVault = new THREE.Mesh(
      cLidGeo,
      mat(new THREE.MeshStandardMaterial({ color: '#42281c', roughness: 0.65, side: THREE.DoubleSide })),
    )
    const cLidFrontRim = new THREE.Mesh(geo(new THREE.BoxGeometry(1.6, 0.08, 0.08)), goldMat)
    cLidFrontRim.position.set(0, 0.04, 1.0)
    ;[-0.52, 0.52].forEach((sx) => {
      const lidRim = new THREE.Mesh(geo(new THREE.TorusGeometry(0.52, 0.036, 8, 20, Math.PI)), goldMat)
      lidRim.rotation.y = Math.PI / 2
      lidRim.position.set(sx, 0, 0.51)
      cLidPivot.add(lidRim)
    })
    cLidPivot.add(cLidVault, cLidFrontRim)

    // Animated golden key entering lock when chestOpening
    const chestUnlockKey = new THREE.Group()
    const uBow = new THREE.Mesh(geo(new THREE.TorusGeometry(0.11, 0.024, 10, 20)), goldMat)
    const uShaft = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 10)), goldMat)
    uShaft.position.y = -0.22
    chestUnlockKey.add(uBow, uShaft)
    chestUnlockKey.rotation.x = -Math.PI / 2
    chestUnlockKey.visible = false

    // Warm Golden Treasure Light Orb rising gently when opened
    const treasureLightOrb = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.24, 20, 20)),
      mat(new THREE.MeshBasicMaterial({ color: '#fff4cb' })),
    )
    treasureLightOrb.position.set(0, 0.9, 0)
    treasureLightOrb.visible = false
    const treasureAura = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffdf88', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    treasureAura.position.set(0, 1.15, 0)
    treasureAura.scale.set(2.8, 2.8, 1)
    const chestInteriorLight = new THREE.PointLight('#ffd373', 0.4, 7.5, 1.2)
    chestInteriorLight.position.set(0, 1.1, 0.25)

    const chestHit = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.95, 12, 12)),
      mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
    )
    chestHit.position.set(0, 0.6, 0.15)
    chestHit.userData = { action: 'chest' }

    finalChestGroup.add(
      cBase,
      cBandBottom,
      cBandTop,
      lockPlate,
      chestHeartEmblem,
      cLidPivot,
      chestUnlockKey,
      treasureLightOrb,
      treasureAura,
      chestInteriorLight,
      chestHit,
    )
    finalGroup.add(finalChestGroup)
    interactiveObjects.push(chestHit, cBase, lockPlate)

    // =========================================================================
    // TRANSITION GROUP (TRANSICION_1..4 VISUAL CHOREOGRAPHY)
    // =========================================================================
    const transitionGroup = new THREE.Group()
    transitionGroup.visible = false
    scene.add(transitionGroup)

    const transOrbCore = new THREE.Mesh(
      geo(new THREE.OctahedronGeometry(0.35, 1)),
      mat(new THREE.MeshStandardMaterial({ color: '#ffe5a3', emissive: '#ffbe47', emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.15 })),
    )
    const transHalo = new THREE.Sprite(
      mat(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe194', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })),
    )
    transHalo.scale.set(3.2, 3.2, 1)
    const transRing = new THREE.Mesh(geo(new THREE.TorusGeometry(0.95, 0.03, 10, 48)), goldMat)
    transitionGroup.add(transOrbCore, transHalo, transRing)

    // =========================================================================
    // RAYCASTING (CLEAN CLICK / TAP GUARDED TO ACTIVE FSM STAGE)
    // =========================================================================
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveObjects, false)
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      const st = stateRef.current
      if (st.fsmState.startsWith('TRANSICION_') || st.introDoorOpening || st.chestOpening) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveObjects, false)
      if (hits.length === 0) return

      const hit = hits.find((h) => {
        const d = h.object.userData
        if (st.fsmState === 'ESCENA_1' && d?.action === 'jacket') return true
        if (st.fsmState === 'ESCENA_2' && d?.action === 'flower') return true
        if (st.fsmState === 'ESCENA_3' && d?.action === 'box') return true
        if (st.fsmState === 'ESCENA_4' && (d?.action === 'target_star' || d?.action === 'wrong_star')) return true
        if (st.fsmState === 'ESCENA_FINAL' && d?.action === 'chest') return true
        return false
      })
      if (!hit) return

      const d = hit.object.userData
      if (d.action === 'jacket') callbacksRef.current.onInspectJacket()
      else if (d.action === 'flower') callbacksRef.current.onDiscoverFlower(d.flowerId)
      else if (d.action === 'box') callbacksRef.current.onInspectBox()
      else if (d.action === 'target_star') callbacksRef.current.onClickTargetStar(d.starIdx)
      else if (d.action === 'wrong_star') callbacksRef.current.onClickWrongStar()
      else if (d.action === 'chest') callbacksRef.current.onStartOpenChest()
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)

    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 400
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 0.85 ? 56 : 46
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)
    handleResize()

    // Track timed scripted animations cleanly
    let doorOpenStart = -1
    let chestOpenStart = -1
    let wrongFlashUntil = 0
    const prevStarCountRef = { count: -1 }
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()
    const targetBg = new THREE.Color('#071018')
    let rafId = 0
    const clock = new THREE.Clock()

    // Attach wrong-star flash trigger via state check? Even simpler: pulse decorative stars mildly
    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const st = stateRef.current
      const portraitZ = camera.aspect < 0.85 ? 1.45 : 0

      // Ambient drifting particles
      const dAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < dustCount; i++) {
        const sd = dustSeeds[i]
        dAttr.setXYZ(
          i,
          sd.x + Math.sin(elapsed * sd.sp * 0.7 + sd.ph) * 0.28,
          sd.y + Math.cos(elapsed * sd.sp + sd.ph) * 0.18,
          sd.z + Math.sin(elapsed * 0.5 + sd.ph) * 0.2,
        )
      }
      dAttr.needsUpdate = true

      // Toggle exclusive world visibility (no two scenes active simultaneously!)
      const isTrans = st.fsmState.startsWith('TRANSICION_')
      introGroup.visible = st.fsmState === 'INTRO'
      escena1Group.visible = st.fsmState === 'ESCENA_1'
      escena2Group.visible = st.fsmState === 'ESCENA_2'
      escena3Group.visible = st.fsmState === 'ESCENA_3'
      escena4Group.visible = st.fsmState === 'ESCENA_4'
      finalGroup.visible =
        st.fsmState === 'ESCENA_FINAL' || st.fsmState === 'CARTA_FINAL' || st.fsmState === 'COMPLETADO'
      transitionGroup.visible = isTrans

      if (st.fsmState === 'INTRO') {
        targetBg.set('#071018')
        fog.density = 0.032
        dustMat.color.set('#ffe499')
        if (st.introDoorOpening) {
          if (doorOpenStart < 0) doorOpenStart = elapsed
          const p = Math.min(1, (elapsed - doorOpenStart) / 2.0)
          leftDoorPivot.rotation.y = p * 1.32
          rightDoorPivot.rotation.y = -p * 1.32
          ;(doorPortalGlow.material as THREE.MeshBasicMaterial).opacity = p * 0.92
          doorWarmLight.intensity = 0.6 + p * 4.5
          desiredCamPos.set(0, 1.55, 2.2 - p * 3.4 + portraitZ * 0.4)
          desiredLook.set(0, 1.45, -3.5)
        } else {
          doorOpenStart = -1
          leftDoorPivot.rotation.y = 0
          rightDoorPivot.rotation.y = 0
          ;(doorPortalGlow.material as THREE.MeshBasicMaterial).opacity = 0
          doorWarmLight.intensity = 0.4
          doorHeartMat.emissiveIntensity = 0.65 + Math.sin(elapsed * 2.4) * 0.25
          desiredCamPos.set(Math.sin(elapsed * 0.22) * 0.35, 2.05, 5.1 + portraitZ)
          desiredLook.set(0, 1.42, -2.5)
        }
      } else if (st.fsmState === 'ESCENA_1') {
        targetBg.set('#1c1412')
        fog.density = 0.02
        dustMat.color.set('#ffd98c')
        // Curtains sway softly as if evening breeze passes window
        curtainL.rotation.z = Math.sin(elapsed * 1.1) * 0.05
        curtainR.rotation.z = Math.cos(elapsed * 1.05) * 0.05
        // Jacket moves subtly on gentle breeze when interacted
        jacketPivot.rotation.z = st.jacketInteracted
          ? Math.sin(elapsed * 2.2) * 0.055
          : Math.sin(elapsed * 0.9) * 0.015
        jacketBeaconHalo.material.opacity = st.jacketInteracted ? 0.35 : 0.65 + Math.sin(elapsed * 3) * 0.2
        scene1Key.visible = st.keyObtained
        if (st.keyObtained) {
          scene1Key.rotation.y = elapsed * 1.6
          scene1Key.position.y = 1.42 + Math.sin(elapsed * 2.4) * 0.08
        }
        desiredCamPos.set(
          st.jacketInteracted ? 0.45 : Math.sin(elapsed * 0.22) * 0.32,
          st.jacketInteracted ? 1.58 : 1.72,
          (st.jacketInteracted ? 2.45 : 3.45) + portraitZ,
        )
        desiredLook.set(0.2, 1.42, -0.7)
      } else if (st.fsmState === 'ESCENA_2') {
        targetBg.set('#0a1724')
        fog.density = 0.026
        dustMat.color.set('#a8e7ff')
        gardenFlowerNodes.forEach((fn) => {
          const found = st.discoveredFlowers.includes(fn.id)
          fn.petalMat.emissiveIntensity = found ? 1.25 : 0.42 + Math.sin(elapsed * 2.8) * 0.18
          fn.halo.scale.setScalar(found ? 1.35 : 0.85)
          fn.headGroup.rotation.z = Math.sin(elapsed * 1.5 + (found ? 2 : 0)) * (found ? 0.08 : 0.03)
        })
        lanternLights.forEach((ll, idx) => {
          ll.intensity = (st.discoveredFlowers.length >= 3 ? 2.2 : 1.35) + Math.sin(elapsed * 2 + idx) * 0.15
        })
        gardenMapOrb.visible = st.discoveredFlowers.length >= 3
        if (gardenMapOrb.visible) {
          gardenMapOrb.rotation.y = elapsed * 1.4
          gardenMapOrb.position.y = 1.62 + Math.sin(elapsed * 2.1) * 0.09
        }
        desiredCamPos.set(Math.sin(elapsed * 0.18) * 0.45, 2.05, 4.45 + portraitZ)
        desiredLook.set(0, 0.72, -0.45)
      } else if (st.fsmState === 'ESCENA_3') {
        targetBg.set('#161015')
        fog.density = 0.02
        dustMat.color.set('#ffe29c')
        const targetLid = st.boxSolved ? -1.05 : st.boxInspected ? -0.09 + Math.sin(elapsed * 6) * 0.02 : 0
        memLidPivot.rotation.x += (targetLid - memLidPivot.rotation.x) * 0.09
        memInnerLight.intensity = st.boxSolved ? 3.2 : st.boxInspected ? 1.1 : 0.4
        memParchment.visible = st.boxSolved
        if (st.boxSolved) {
          memParchment.position.y = 0.85 + Math.sin(elapsed * 2) * 0.06
          memParchment.rotation.y = Math.sin(elapsed * 0.9) * 0.25
        }
        desiredCamPos.set(
          Math.sin(elapsed * 0.2) * 0.22,
          st.boxInspected || st.boxSolved ? 1.65 : 1.9,
          (st.boxInspected || st.boxSolved ? 2.55 : 3.35) + portraitZ,
        )
        desiredLook.set(0, 1.08, -0.45)
      } else if (st.fsmState === 'ESCENA_4') {
        targetBg.set('#06091b')
        fog.density = 0.012
        dustMat.color.set('#ffe7a8')
        const count = st.connectedStarIndices.length
        const isDone = count >= HEART_TARGET_STARS.length
        if (prevStarCountRef.count !== count) {
          prevStarCountRef.count = count
          wrongFlashUntil = 0
        }
        heartConstGeo.setDrawRange(0, isDone ? heartPathPoints.length : Math.max(0, count))
        targetStarNodes.forEach((sn, idx) => {
          const connected = st.connectedStarIndices.includes(idx)
          const isNext = !isDone && idx === count
          sn.mat.emissiveIntensity = connected ? 1.7 : isNext ? 0.95 + Math.sin(elapsed * 4) * 0.35 : 0.4
          sn.halo.scale.setScalar(connected ? 0.95 : isNext ? 0.82 : 0.48)
          sn.mesh.rotation.y = elapsed * (connected ? 1.5 : 0.6)
        })
        decoStarNodes.forEach((ds, idx) => {
          ds.mat.emissiveIntensity = isDone
            ? 1.15
            : wrongFlashUntil > elapsed
              ? 1.2
              : 0.35 + Math.sin(elapsed * 2.2 + idx) * 0.15
        })
        desiredCamPos.set(Math.sin(elapsed * 0.14) * 0.28, 2.08, (isDone ? 5.65 : 4.65) + portraitZ)
        desiredLook.set(0, 2.28, -2.5)
      } else if (isTrans) {
        targetBg.set(st.fsmState === 'TRANSICION_1' ? '#0d1b20' : st.fsmState === 'TRANSICION_3' ? '#0a122e' : '#141824')
        fog.density = 0.016
        transOrbCore.rotation.y = elapsed * 2.6
        transRing.rotation.x = Math.sin(elapsed * 1.8) * 0.6
        transRing.rotation.y = elapsed * 1.4
        desiredCamPos.set(Math.sin(elapsed * 0.8) * 0.35, 1.55, 3.2 - Math.sin(elapsed * 0.7) * 0.5)
        desiredLook.set(0, 0, 0)
      } else {
        // ESCENA_FINAL, CARTA_FINAL, COMPLETADO
        targetBg.set('#0a1614')
        fog.density = 0.022
        dustMat.color.set('#ffe499')

        if (st.chestOpening && !st.chestOpened) {
          if (chestOpenStart < 0) chestOpenStart = elapsed
          const p = Math.min(1, (elapsed - chestOpenStart) / 2.6)
          // Phase 1 (0..0.42): key glides into keyhole & rotates; Phase 2 (0.42..1): lid lifts & golden light rises
          chestUnlockKey.visible = p < 0.68
          if (p < 0.42) {
            const kp = p / 0.42
            chestUnlockKey.position.set(0, 0.78 - kp * 0.2, 1.15 - kp * 0.52)
            chestUnlockKey.rotation.z = kp * Math.PI * 1.5
            cLidPivot.rotation.x = 0
          } else {
            const lp = (p - 0.42) / 0.58
            chestUnlockKey.position.set(0, 0.58, 0.63)
            chestUnlockKey.rotation.z = Math.PI * 1.5
            cLidPivot.rotation.x = -lp * 1.16
            treasureLightOrb.visible = true
            treasureLightOrb.position.y = 0.75 + lp * 0.52
            ;(treasureAura.material as THREE.SpriteMaterial).opacity = lp * 0.88
            chestInteriorLight.intensity = 0.6 + lp * 4.5
            chestHeartEmblemMat.emissiveIntensity = 0.8 + lp * 1.6
          }
          desiredCamPos.set(0, 1.85 + p * 0.35, 3.35 - p * 0.45 + portraitZ)
          desiredLook.set(0, 0.88 + p * 0.15, 0)
        } else {
          chestOpenStart = -1
          chestUnlockKey.visible = false
          const isOpen = st.chestOpened || st.fsmState === 'CARTA_FINAL' || st.fsmState === 'COMPLETADO'
          cLidPivot.rotation.x += ((isOpen ? -1.14 : 0) - cLidPivot.rotation.x) * 0.08
          treasureLightOrb.visible = isOpen
          if (isOpen) {
            treasureLightOrb.position.y = 1.25 + Math.sin(elapsed * 2) * 0.06
            ;(treasureAura.material as THREE.SpriteMaterial).opacity = 0.78
            chestInteriorLight.intensity = 3.8 + Math.sin(elapsed * 2.5) * 0.3
            chestHeartEmblemMat.emissiveIntensity = 1.5
          } else {
            ;(treasureAura.material as THREE.SpriteMaterial).opacity = 0.12
            chestInteriorLight.intensity = 0.5
            chestHeartEmblemMat.emissiveIntensity = 0.7 + Math.sin(elapsed * 3) * 0.25
          }
          desiredCamPos.set(
            Math.sin(elapsed * 0.18) * 0.28,
            st.fsmState === 'CARTA_FINAL' ? 2.45 : 1.92,
            (st.fsmState === 'CARTA_FINAL' ? 4.4 : 3.55) + portraitZ,
          )
          desiredLook.set(0, 0.92, 0)
        }
      }

      bgColor.lerp(targetBg, 0.06)
      scene.background = bgColor
      fog.color.copy(bgColor)

      camera.position.lerp(desiredCamPos, 0.06)
      lookTarget.lerp(desiredLook, 0.07)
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
      <div className="flex h-full w-full items-center justify-center bg-[#091318] p-4 text-center text-[#FFF8F0]">
        <p className="font-display text-lg">El tesoro que escondí para ti 🗝️</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Escenario 3D interactivo de El tesoro que escondí para ti"
    />
  )
}
