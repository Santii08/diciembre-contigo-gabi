import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export type BirthdayScene =
  | 'scene1'
  | 'scene2'
  | 'scene3'
  | 'scene4a'
  | 'scene4b'
  | 'scene4c'
  | 'scene5Ready'
  | 'letter'
  | 'closing'

interface BirthdayRoom3DSceneProps {
  sceneStage: BirthdayScene
}

function createSoftGlowTexture(inner = 'rgba(255, 240, 206, 1)', mid = 'rgba(226, 182, 108, 0.55)'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  grad.addColorStop(0, inner)
  grad.addColorStop(0.28, mid)
  grad.addColorStop(0.65, 'rgba(176, 128, 62, 0.14)')
  grad.addColorStop(1, 'rgba(176, 128, 62, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createVolumetricConeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, 'rgba(255, 224, 165, 0.36)')
  grad.addColorStop(0.45, 'rgba(232, 190, 122, 0.12)')
  grad.addColorStop(1, 'rgba(232, 190, 122, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createWoodTexture(baseHex: string, streakHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = baseHex
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 110; i++) {
    ctx.strokeStyle = streakHex
    ctx.globalAlpha = 0.12 + Math.random() * 0.14
    ctx.lineWidth = 1 + Math.random() * 2.2
    ctx.beginPath()
    const y = Math.random() * 256
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 10, 170, y + (Math.random() - 0.5) * 10, 256, y)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

function createGraphitePlasterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, '#181a20')
  grad.addColorStop(0.5, '#22252d')
  grad.addColorStop(1, '#14161b')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 950; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,230,0.022)' : 'rgba(5,6,8,0.04)'
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2.5, 2.5)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#141519'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 18; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(216,184,124,0.16)' : 'rgba(235,230,220,0.09)'
    ctx.lineWidth = 0.8 + Math.random() * 1.6
    ctx.beginPath()
    let x = Math.random() * 256
    let y = 0
    ctx.moveTo(x, y)
    for (let s = 1; s <= 6; s++) {
      x += (Math.random() - 0.5) * 44
      y = (s / 6) * 256
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGanacheTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = 256
  albedoCanvas.height = 256
  const actx = albedoCanvas.getContext('2d')!
  actx.fillStyle = '#2d1f1a'
  actx.fillRect(0, 0, 256, 256)

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = 256
  bumpCanvas.height = 256
  const bctx = bumpCanvas.getContext('2d')!
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, 256, 256)

  // Subtle horizontal buttercream/ganache palette-knife ridges & cocoa richness
  for (let y = 0; y < 256; y += 2) {
    const shade = Math.sin(y * 0.45) * 9 + (Math.random() - 0.5) * 10
    actx.fillStyle = shade > 0 ? 'rgba(66,46,37,0.28)' : 'rgba(22,14,11,0.24)'
    actx.fillRect(0, y, 256, 2)

    const bVal = Math.max(85, Math.min(175, Math.round(128 + shade * 2.4)))
    bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`
    bctx.fillRect(0, y, 256, 2)
  }

  for (let i = 0; i < 600; i++) {
    actx.fillStyle = i % 2 === 0 ? 'rgba(255,232,198,0.02)' : 'rgba(12,8,6,0.04)'
    actx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
  }

  const map = new THREE.CanvasTexture(albedoCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.repeat.set(3, 1)

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = THREE.RepeatWrapping
  bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(3, 1)

  return { map, bumpMap }
}

/** Builds crisp extruded 3D numeral "2" shape centered roughly around x=0, y=0 */
function createDigitTwoShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape()
  const w = 0.22 * scale
  const h = 0.38 * scale
  const t = 0.058 * scale
  // Modern geometric "2": clean top bar, right downstroke, mid crossbar, left downstroke, bottom bar
  s.moveTo(-w, h - t)
  s.lineTo(-w, h)
  s.lineTo(w, h)
  s.lineTo(w, t * 0.45)
  s.lineTo(-w + t, -h + t)
  s.lineTo(w, -h + t)
  s.lineTo(w, -h)
  s.lineTo(-w, -h)
  s.lineTo(-w, -h + t * 1.15)
  s.lineTo(w - t * 1.05, t * 0.2)
  s.lineTo(w - t, h - t)
  s.lineTo(-w, h - t)
  return s
}

/** Builds crisp extruded 3D numeral "1" shape with refined top serif and clean vertical column */
function createDigitOneShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape()
  const w = 0.045 * scale
  const h = 0.38 * scale
  const baseW = 0.14 * scale
  const baseH = 0.055 * scale
  s.moveTo(-baseW, -h)
  s.lineTo(baseW, -h)
  s.lineTo(baseW, -h + baseH)
  s.lineTo(w, -h + baseH)
  s.lineTo(w, h)
  s.lineTo(-w * 0.4, h)
  s.lineTo(-baseW * 1.05, h * 0.56)
  s.lineTo(-baseW * 0.62, h * 0.4)
  s.lineTo(-w, h * 0.62)
  s.lineTo(-w, -h + baseH)
  s.lineTo(-baseW, -h + baseH)
  s.closePath()
  return s
}

export function BirthdayRoom3DScene({ sceneStage }: BirthdayRoom3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)
  const stageRef = useRef<BirthdayScene>(sceneStage)

  useEffect(() => {
    stageRef.current = sceneStage
  }, [sceneStage])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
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
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0c0d11')
    scene.fog = new THREE.FogExp2('#0c0d11', 0.033)

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      45,
    )
    camera.position.set(1.45, 2.32, 5.15)
    const camLookTarget = new THREE.Vector3(-0.08, 1.4, -0.25)
    camera.lookAt(camLookTarget)

    // Clean disposal registries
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

    const glowTex = createSoftGlowTexture()
    const coneTex = createVolumetricConeTexture()
    const floorWoodTex = createWoodTexture('#1b1614', '#0c0a09')
    floorWoodTex.repeat.set(5, 5)
    const slatWoodTex = createWoodTexture('#241c17', '#120d0a')
    slatWoodTex.repeat.set(1, 3)
    const plasterTex = createGraphitePlasterTexture()
    const marbleTex = createMarbleTexture()
    const ganacheTex = createGanacheTexture()
    textures.push(glowTex, coneTex, floorWoodTex, slatWoodTex, plasterTex, marbleTex, ganacheTex.map, ganacheTex.bumpMap)

    // === 1. CINEMATIC STUDIO LIGHTING (MASCULINE WARM CHAMPAGNE & SHADOWS) ===
    const ambientLight = new THREE.AmbientLight('#f2dec0', 0.56)
    scene.add(ambientLight)

    const hemiLight = new THREE.HemisphereLight('#f5dfb8', '#14151a', 0.85)
    scene.add(hemiLight)

    const keyWarmSpot = new THREE.SpotLight('#ffdfb0', 3.4, 16, Math.PI / 2.7, 0.55, 1.15)
    keyWarmSpot.position.set(2.3, 4.5, 3.6)
    keyWarmSpot.castShadow = true
    keyWarmSpot.shadow.mapSize.set(1024, 1024)
    keyWarmSpot.shadow.bias = -0.0005
    scene.add(keyWarmSpot)

    const backRimLight = new THREE.DirectionalLight('#e8c384', 1.1)
    backRimLight.position.set(-2.6, 3.9, -3.2)
    scene.add(backRimLight)

    // Subtle cool night-window fill from the right city backdrop
    const windowCoolFill = new THREE.DirectionalLight('#7d96c2', 0.34)
    windowCoolFill.position.set(3.8, 2.8, -2.5)
    scene.add(windowCoolFill)

    // Candle flame PointLight
    const candleLight = new THREE.PointLight('#ffaa4c', 3.6, 9.5, 1.4)
    candleLight.position.set(-0.07, 1.78, 0.11)
    candleLight.castShadow = true
    scene.add(candleLight)

    // Soft warm tabletop fill so dark cocoa ganache, drips & marble catch patisserie highlights
    const cakeFrontFill = new THREE.PointLight('#ffe2b8', 1.25, 6.5, 1.5)
    cakeFrontFill.position.set(0.65, 1.85, 1.85)
    scene.add(cakeFrontFill)

    // Warm Golden Post-Wish Illumination
    const wishWarmLight = new THREE.PointLight('#f5d193', 0.0, 14, 1.2)
    wishWarmLight.position.set(0.15, 2.55, 1.4)
    scene.add(wishWarmLight)

    // Subtle Volumetric Overhead Light Cone over table
    const volConeMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: coneTex,
        color: '#f2ca85',
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    const volCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.15, 3.8, 32, 1, true)), volConeMat)
    volCone.position.set(0.15, 2.8, 0.1)
    scene.add(volCone)

    // === 2. MODERN ARCHITECTURAL ROOM (BLACK, GRAPHITE, BRONZE & CHAMPAGNE) ===
    const floor = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(18, 14)),
      trackMat(new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.52, metalness: 0.14 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Woven charcoal/graphite area rug with subtle bronze rim
    const rug = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.55, 2.55, 0.014, 48)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.94 })),
    )
    rug.position.y = 0.007
    rug.receiveShadow = true
    const rugTrim = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(2.48, 2.54, 48)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#a5844c', roughness: 0.4, metalness: 0.7 })),
    )
    rugTrim.rotation.x = -Math.PI / 2
    rugTrim.position.y = 0.015
    scene.add(rug, rugTrim)

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88, metalness: 0.06 }),
    )
    const backWall = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18, 8.6)), wallMat)
    backWall.position.set(0, 4.1, -3.8)
    backWall.receiveShadow = true
    scene.add(backWall)

    const leftWall = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14, 8.6)), wallMat)
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-5.8, 4.1, 0)
    scene.add(leftWall)

    // Dark matte graphite architectural baseboard & crown line
    const darkMetalMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#13151a', roughness: 0.36, metalness: 0.72 }),
    )
    const champagneBrassMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#d7b980', roughness: 0.24, metalness: 0.86 }),
    )
    const bronzeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#9c7849', roughness: 0.3, metalness: 0.82 }),
    )

    const baseboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.22, 0.06)), darkMetalMat)
    baseboard.position.set(0, 0.11, -3.77)
    const brassStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.02, 0.07)), bronzeMat)
    brassStrip.position.set(0, 0.22, -3.76)
    scene.add(baseboard, brassStrip)

    // Architectural Slatted Smoked-Oak Feature Panel behind table/left-center
    const slatMat = trackMat(
      new THREE.MeshStandardMaterial({ map: slatWoodTex, roughness: 0.56, metalness: 0.08 }),
    )
    const featureBackplate = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.4, 4.35, 0.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#101115', roughness: 0.9 })),
    )
    featureBackplate.position.set(-1.35, 2.38, -3.75)
    scene.add(featureBackplate)

    for (let i = 0; i < 24; i++) {
      const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 4.3, 0.07)), slatMat)
      slat.position.set(-3.45 + i * 0.182, 2.38, -3.7)
      slat.castShadow = true
      slat.receiveShadow = true
      scene.add(slat)
    }

    // Recessed warm amber-champagne LED wash along top & side of wood slats
    const coveGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: '#f5cc82' }))
    const topLedStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.36, 0.025, 0.02)), coveGlowMat)
    topLedStrip.position.set(-1.35, 4.54, -3.69)
    scene.add(topLedStrip)
    const coveSpot = new THREE.PointLight('#eeb866', 1.45, 6.5, 1.4)
    coveSpot.position.set(-1.35, 3.6, -3.1)
    scene.add(coveSpot)

    // === SUBTLE ARCHITECTURAL WARM-LIT "21" WALL SIGN (right-center on slatted wall, clear below top caption) ===
    const wallSignGroup = new THREE.Group()
    wallSignGroup.position.set(0.06, 2.16, -3.59)
    scene.add(wallSignGroup)

    const neonGoldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#f4d9a2',
        emissive: '#d6a456',
        emissiveIntensity: 0.95,
        roughness: 0.24,
        metalness: 0.72,
      }),
    )
    const signExtrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.009,
      bevelSegments: 2,
    }
    const wall2Mesh = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitTwoShape(0.72), signExtrudeOpts)),
      neonGoldMat,
    )
    wall2Mesh.position.set(-0.145, 0, 0)
    const wall1Mesh = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitOneShape(0.72), signExtrudeOpts)),
      neonGoldMat,
    )
    wall1Mesh.position.set(0.195, 0, 0)
    const signHalo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#e5b262',
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    signHalo.scale.set(1.9, 1.15, 1)
    signHalo.position.set(0.02, 0, -0.03)
    wallSignGroup.add(wall2Mesh, wall1Mesh, signHalo)

    // === MODERN FLOOR-TO-CEILING CITY NIGHT WINDOW (right background) ===
    const winX = 2.35
    const winY = 2.45
    const skyPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.55, 3.65)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#090e1a' })),
    )
    skyPane.position.set(winX, winY, -3.74)
    scene.add(skyPane)

    // Minimalist modern city skyline silhouettes + warm bokeh apartment windows
    const towerMat = trackMat(new THREE.MeshBasicMaterial({ color: '#101626' }))
    const towers = [
      { x: winX - 0.85, w: 0.42, h: 1.35 },
      { x: winX - 0.42, w: 0.36, h: 1.85 },
      { x: winX + 0.05, w: 0.48, h: 1.5 },
      { x: winX + 0.52, w: 0.38, h: 2.05 },
      { x: winX + 0.96, w: 0.42, h: 1.25 },
    ]
    towers.forEach((t) => {
      const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(t.w, t.h)), towerMat)
      mesh.position.set(t.x, winY - 1.82 + t.h / 2, -3.73)
      scene.add(mesh)
    })

    // Distant warm golden bokeh city lights + crisp stars
    const cityLightPos = new Float32Array(54 * 3)
    for (let i = 0; i < 54; i++) {
      cityLightPos[i * 3] = winX + (Math.random() - 0.5) * 2.25
      cityLightPos[i * 3 + 1] = i < 36 ? winY - 1.65 + Math.random() * 1.45 : winY + 0.1 + Math.random() * 1.55
      cityLightPos[i * 3 + 2] = -3.72
    }
    const cityGeo = trackGeo(new THREE.BufferGeometry())
    cityGeo.setAttribute('position', new THREE.BufferAttribute(cityLightPos, 3))
    scene.add(
      new THREE.Points(
        cityGeo,
        trackMat(
          new THREE.PointsMaterial({
            color: '#ffd996',
            size: 0.042,
            transparent: true,
            opacity: 0.72,
          }),
        ),
      ),
    )

    // Steel window mullions (matte black architectural grid)
    const frameV1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 3.7, 0.12)), darkMetalMat)
    frameV1.position.set(winX - 1.28, winY, -3.69)
    const frameV2 = frameV1.clone()
    frameV2.position.x = winX + 1.28
    const frameMidV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 3.65, 0.1)), darkMetalMat)
    frameMidV.position.set(winX, winY, -3.69)
    const frameTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.64, 0.08, 0.12)), darkMetalMat)
    frameTop.position.set(winX, winY + 1.84, -3.69)
    const frameBot = frameTop.clone()
    frameBot.position.y = winY - 1.84
    const frameMidH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.045, 0.1)), darkMetalMat)
    frameMidH.position.set(winX, winY + 0.1, -3.69)
    scene.add(frameV1, frameV2, frameMidV, frameTop, frameBot, frameMidH)

    // Sleek Architectural Brass/Black Sconces
    ;[-3.0, 0.88].forEach((sx) => {
      const mount = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.22, 0.04)), darkMetalMat)
      mount.position.set(sx, 2.75, -3.72)
      const cyl = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 16)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: '#dfbf84',
            emissive: '#cf9b4d',
            emissiveIntensity: 0.55,
            roughness: 0.3,
            metalness: 0.78,
          }),
        ),
      )
      cyl.position.set(sx, 2.75, -3.62)
      const sGlow = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#f2c172',
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      sGlow.scale.set(1.15, 1.35, 1)
      sGlow.position.set(sx, 2.75, -3.55)
      scene.add(mount, cyl, sGlow)
    })

    // Background Modern Dark Console Sideboard (left-back) with warm amber pillar candles
    const consoleMat = trackMat(
      new THREE.MeshStandardMaterial({ map: floorWoodTex, roughness: 0.42, metalness: 0.15 }),
    )
    const consoleTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.06, 0.52)), consoleMat)
    consoleTop.position.set(-2.45, 0.88, -3.32)
    const consoleBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.05, 0.58, 0.48)), darkMetalMat)
    consoleBody.position.set(-2.45, 0.56, -3.32)
    scene.add(consoleTop, consoleBody)

    ;[-2.95, -2.72].forEach((cx, idx) => {
      const h = 0.16 + idx * 0.07
      const candle = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.052, 0.054, h, 16)),
        trackMat(new THREE.MeshStandardMaterial({ color: '#e5d5bc', roughness: 0.55 })),
      )
      candle.position.set(cx, 0.91 + h / 2, -3.32)
      const sp = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ffc670',
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      sp.scale.set(0.28, 0.3, 1)
      sp.position.set(cx, 0.91 + h + 0.04, -3.32)
      scene.add(candle, sp)
    })

    // Subtle overhead warm pinpoint Edison light strand (refined minimal amber lights, NOT festive rainbow)
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, 4.35, -3.35),
      new THREE.Vector3(-2.1, 4.05, -3.35),
      new THREE.Vector3(0.1, 4.18, -3.35),
      new THREE.Vector3(2.4, 4.06, -3.35),
      new THREE.Vector3(4.6, 4.35, -3.35),
    ])
    scene.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(wireCurve, 40, 0.008, 6, false)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#1b1c20' })),
      ),
    )
    const fairySprites: Array<{ sprite: THREE.Sprite; phase: number }> = []
    for (let i = 0; i <= 12; i++) {
      const pt = wireCurve.getPoint(i / 12)
      const bulb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffe5ad' })),
      )
      bulb.position.set(pt.x, pt.y - 0.04, pt.z)
      const sp = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ecc078',
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      sp.scale.set(0.32, 0.32, 1)
      sp.position.copy(bulb.position)
      scene.add(bulb, sp)
      fairySprites.push({ sprite: sp, phase: i * 0.8 })
    }

    // === 3. CURATED MASCULINE BALLOONS (BLACK, CHAMPAGNE GOLD & SUBTLE "21" ACCENT) ===
    const balloonBlackMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#111216',
        roughness: 0.24,
        metalness: 0.18,
        clearcoat: 0.92,
        clearcoatRoughness: 0.12,
      }),
    )
    const balloonGraphiteMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#2d3038',
        roughness: 0.26,
        metalness: 0.35,
        clearcoat: 0.88,
        clearcoatRoughness: 0.14,
      }),
    )
    const balloonChampagneMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#dfca9f',
        roughness: 0.22,
        metalness: 0.72,
        clearcoat: 0.95,
        clearcoatRoughness: 0.1,
      }),
    )
    const balloonGoldFoilMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#d8b268',
        roughness: 0.16,
        metalness: 0.9,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    )
    const cordMat = trackMat(new THREE.MeshBasicMaterial({ color: '#8f7448', transparent: true, opacity: 0.65 }))

    interface BalloonAnchor {
      group: THREE.Group
      baseY: number
      phase: number
    }
    const floatingBalloons: BalloonAnchor[] = []

    // Curated cluster 1: left-rear beside console (-2.55, z -2.45)
    const clusterLeftPos = [
      { x: -2.42, y: 2.38, z: -2.55, s: 1.04, mat: balloonBlackMat },
      { x: -2.75, y: 2.66, z: -2.7, s: 1.1, mat: balloonGoldFoilMat },
      { x: -2.18, y: 2.78, z: -2.65, s: 0.96, mat: balloonChampagneMat },
      { x: -2.55, y: 3.04, z: -2.5, s: 0.92, mat: balloonGraphiteMat },
    ]
    const leftWeight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 16)), bronzeMat)
    leftWeight.position.set(-2.48, 0.045, -2.58)
    scene.add(leftWeight)

    clusterLeftPos.forEach((b, idx) => {
      const g = new THREE.Group()
      g.position.set(b.x, b.y, b.z)
      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24 * b.s, 28, 28)), b.mat)
      body.scale.set(0.95, 1.15, 0.95)
      body.castShadow = true
      const knot = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.032, 0.05, 10)), b.mat)
      knot.position.y = -0.28 * b.s
      const cordLen = b.y - 0.05
      const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.004, cordLen, 6)), cordMat)
      cord.position.set(0, -cordLen / 2 - 0.27 * b.s, 0)
      g.add(body, knot, cord)
      scene.add(g)
      floatingBalloons.push({ group: g, baseY: b.y, phase: idx * 1.3 })
    })

    // Curated cluster 2: subtle metallic "21" foil balloons + black accent near right window (2.05, z -2.4)
    const num21Cluster = new THREE.Group()
    num21Cluster.position.set(2.08, 2.48, -2.42)
    num21Cluster.rotation.y = -0.22
    scene.add(num21Cluster)

    const foilExtrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
    }
    const foil2 = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitTwoShape(0.86), foilExtrudeOpts)),
      balloonGoldFoilMat,
    )
    foil2.position.set(-0.2, 0, -0.07)
    foil2.castShadow = true

    const foil1 = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitOneShape(0.86), foilExtrudeOpts)),
      balloonChampagneMat,
    )
    foil1.position.set(0.24, 0, -0.07)
    foil1.castShadow = true

    const rightAccentBall = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 24, 24)), balloonBlackMat)
    rightAccentBall.scale.set(0.95, 1.14, 0.95)
    rightAccentBall.position.set(0.55, 0.25, -0.18)

    const rightWeight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 16)), bronzeMat)
    rightWeight.position.set(2.12, 0.04, -2.42)
    const rightCord1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 2.2, 6)), cordMat)
    rightCord1.position.set(-0.18, -1.35, 0)
    const rightCord2 = rightCord1.clone()
    rightCord2.position.x = 0.24

    num21Cluster.add(foil2, foil1, rightAccentBall, rightCord1, rightCord2)
    scene.add(rightWeight)
    floatingBalloons.push({ group: num21Cluster, baseY: 2.48, phase: 2.4 })

    // === 4. MODERN DARK MARBLE & SMOKED-OAK TABLE + MINIMALIST BARWARE ===
    const tableGroup = new THREE.Group()
    scene.add(tableGroup)

    const tableY = 0.78
    const marbleMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: marbleTex,
        roughness: 0.26,
        metalness: 0.14,
        clearcoat: 0.65,
        clearcoatRoughness: 0.25,
      }),
    )
    const tableTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.52, 1.5, 0.07, 56)), marbleMat)
    tableTop.position.y = tableY - 0.035
    tableTop.receiveShadow = true
    tableGroup.add(tableTop)

    // Brushed bronze chamfered rim around marble tabletop
    const tableRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.515, 0.016, 10, 64)), bronzeMat)
    tableRim.rotation.x = Math.PI / 2
    tableRim.position.y = tableY - 0.035
    tableGroup.add(tableRim)

    const tablePedestal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16, 0.36, tableY - 0.05, 24)),
      darkMetalMat,
    )
    tablePedestal.position.y = (tableY - 0.05) / 2
    tableGroup.add(tablePedestal)

    // Charcoal-beige minimalist table mat beneath center cake stand
    const matMat = trackMat(new THREE.MeshStandardMaterial({ color: '#24252a', roughness: 0.9 }))
    const tableMat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.92, 0.94, 0.012, 48)), matMat)
    tableMat.position.y = tableY + 0.005
    tableMat.receiveShadow = true
    tableGroup.add(tableMat)

    // Minimalist crystal lowball glass + dark slate coaster & warm votive candle on right
    const coaster = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 24)), darkMetalMat)
    coaster.position.set(0.92, tableY + 0.006, 0.42)
    const crystalGlass = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.064, 0.14, 24)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#eae4da',
          roughness: 0.08,
          metalness: 0.05,
          transparent: true,
          opacity: 0.42,
          clearcoat: 1.0,
        }),
      ),
    )
    crystalGlass.position.set(0.92, tableY + 0.082, 0.42)
    const amberSpirit = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.062, 0.058, 0.055, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#b56a25', roughness: 0.18, transparent: true, opacity: 0.85 })),
    )
    amberSpirit.position.set(0.92, tableY + 0.045, 0.42)

    // Dark bronze tray with minimalist votive candle on back-right of table
    const votiveTray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.17, 0.16, 0.018, 24)), bronzeMat)
    votiveTray.position.set(0.94, tableY + 0.01, -0.44)
    const votiveGlass = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.06, 0.11, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#3b2c20', roughness: 0.25, transparent: true, opacity: 0.72 })),
    )
    votiveGlass.position.set(0.94, tableY + 0.072, -0.44)
    const votiveFlame = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffbe64',
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    votiveFlame.scale.set(0.28, 0.3, 1)
    votiveFlame.position.set(0.94, tableY + 0.12, -0.44)
    tableGroup.add(coaster, crystalGlass, amberSpirit, votiveTray, votiveGlass, votiveFlame)

    // Sleek Modern Charcoal Leather & Black Steel Chair (left-side 3/4)
    const chairGroup = new THREE.Group()
    chairGroup.position.set(-1.12, 0, -0.44)
    chairGroup.rotation.y = 0.82
    scene.add(chairGroup)

    const leatherChairMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.62, metalness: 0.12 }))
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.075, 0.54)), leatherChairMat)
    seat.position.y = 0.48
    const chairBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.62, 0.065)), leatherChairMat)
    chairBack.position.set(0, 0.81, -0.24)
    ;[
      [-0.23, 0.24, -0.22],
      [0.23, 0.24, -0.22],
      [-0.23, 0.24, 0.22],
      [0.23, 0.24, 0.22],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.016, 0.48, 8)), darkMetalMat)
      leg.position.set(lx, ly, lz)
      chairGroup.add(leg)
    })
    chairGroup.add(seat, chairBack)

    // === 5. MASCULINE 21st BIRTHDAY CAKE (DARK GANACHE + CHOCOLATE DRIP + GOLD "21" TOPPER) ===
    const cakePosZ = 0.06
    const standPlinth = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.64, 0.66, 0.055, 48)),
      trackMat(new THREE.MeshPhysicalMaterial({ map: marbleTex, roughness: 0.28, metalness: 0.15, clearcoat: 0.6 })),
    )
    standPlinth.position.set(0, tableY + 0.065, cakePosZ)
    standPlinth.receiveShadow = true
    const standBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 28)), bronzeMat)
    standBase.position.set(0, tableY + 0.026, cakePosZ)
    const standRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.642, 0.012, 10, 48)), champagneBrassMat)
    standRim.rotation.x = Math.PI / 2
    standRim.position.set(0, tableY + 0.088, cakePosZ)
    tableGroup.add(standBase, standPlinth, standRim)

    const cakeBaseY = tableY + 0.095
    const ganacheMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: ganacheTex.map,
        bumpMap: ganacheTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.44,
        metalness: 0.05,
      }),
    )
    const darkDripMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#0e0807',
        roughness: 0.12,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    )

    // Lower tier: wide matte charcoal-cocoa ganache
    const tier1R = 0.54
    const tier1H = 0.34
    const tier1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(tier1R, tier1R, tier1H, 48)), ganacheMat)
    tier1.position.set(0, cakeBaseY + tier1H / 2, cakePosZ)
    tier1.castShadow = true
    tier1.receiveShadow = true

    // Thin brushed gold ribbon band at bottom & separator of Tier 1
    const goldBand1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(tier1R + 0.004, tier1R + 0.004, 0.022, 48, 1, true)),
      champagneBrassMat,
    )
    goldBand1.position.set(0, cakeBaseY + 0.015, cakePosZ)

    // Glossy dark-chocolate glaze cap on Tier 1 + natural organic chocolate drips down the sides
    const tier1Cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(tier1R + 0.006, tier1R + 0.006, 0.025, 48)), darkDripMat)
    tier1Cap.position.set(0, cakeBaseY + tier1H - 0.006, cakePosZ)

    tableGroup.add(tier1, goldBand1, tier1Cap)

    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2 + 0.15
      const dripLen = 0.07 + ((i * 37) % 10) * 0.014
      const dripR = 0.022 + (i % 3) * 0.005
      const dx = Math.cos(ang) * (tier1R - 0.004)
      const dz = cakePosZ + Math.sin(ang) * (tier1R - 0.004)
      const dripStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(dripR, dripR * 0.85, dripLen, 10)), darkDripMat)
      dripStem.position.set(dx, cakeBaseY + tier1H - dripLen / 2, dz)
      const dripTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(dripR * 0.92, 10, 10)), darkDripMat)
      dripTip.position.set(dx, cakeBaseY + tier1H - dripLen, dz)
      tableGroup.add(dripStem, dripTip)
    }

    // Upper tier: crisp slightly narrower matte black-cocoa tier with chocolate drip + edible gold leaf accents
    const tier2BaseY = cakeBaseY + tier1H
    const tier2R = 0.36
    const tier2H = 0.28
    const tier2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(tier2R, tier2R, tier2H, 44)), ganacheMat)
    tier2.position.set(0, tier2BaseY + tier2H / 2, cakePosZ)
    tier2.castShadow = true
    tier2.receiveShadow = true

    const tier2Cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(tier2R + 0.005, tier2R + 0.005, 0.022, 44)), darkDripMat)
    tier2Cap.position.set(0, tier2BaseY + tier2H - 0.005, cakePosZ)

    const goldBand2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(tier2R + 0.004, tier2R + 0.004, 0.018, 44, 1, true)),
      champagneBrassMat,
    )
    goldBand2.position.set(0, tier2BaseY + 0.012, cakePosZ)

    tableGroup.add(tier2, tier2Cap, goldBand2)

    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + 0.25
      const dripLen = 0.055 + ((i * 29) % 9) * 0.013
      const dripR = 0.018 + (i % 2) * 0.004
      const dx = Math.cos(ang) * (tier2R - 0.003)
      const dz = cakePosZ + Math.sin(ang) * (tier2R - 0.003)
      const dripStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(dripR, dripR * 0.85, dripLen, 10)), darkDripMat)
      dripStem.position.set(dx, tier2BaseY + tier2H - dripLen / 2, dz)
      const dripTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(dripR * 0.9, 10, 10)), darkDripMat)
      dripTip.position.set(dx, tier2BaseY + tier2H - dripLen, dz)
      tableGroup.add(dripStem, dripTip)
    }

    // Subtle edible gold-leaf shards & dark chocolate ganache truffles nestled asymmetrically on cake top & shoulder
    ;[
      [0.24, tier2BaseY + tier2H + 0.022, cakePosZ + 0.05, 0.036, darkDripMat],
      [0.2, tier2BaseY + tier2H + 0.018, cakePosZ + 0.12, 0.026, champagneBrassMat],
      [-0.22, tier2BaseY + tier2H + 0.02, cakePosZ - 0.08, 0.03, darkDripMat],
      [0.44, tier2BaseY + 0.022, cakePosZ + 0.14, 0.028, darkDripMat],
      [0.39, tier2BaseY + 0.018, cakePosZ + 0.2, 0.021, champagneBrassMat],
    ].forEach(([tx, ty, tz, tr, mat]) => {
      const truffle = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(tr as number, 14, 14)),
        mat as THREE.Material,
      )
      truffle.position.set(tx as number, ty as number, tz as number)
      tableGroup.add(truffle)
    })

    // Asymmetric edible gold-leaf flakes hugging front-right side of lower tier
    ;[
      { ang: 0.72, y: cakeBaseY + 0.14, w: 0.08, h: 0.05 },
      { ang: 0.88, y: cakeBaseY + 0.1, w: 0.06, h: 0.04 },
      { ang: 1.04, y: cakeBaseY + 0.16, w: 0.05, h: 0.035 },
    ].forEach((leaf) => {
      const flake = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(leaf.w, leaf.h)), champagneBrassMat)
      flake.position.set(
        Math.cos(leaf.ang) * (tier1R + 0.005),
        leaf.y,
        cakePosZ + Math.sin(leaf.ang) * (tier1R + 0.005),
      )
      flake.rotation.y = Math.PI / 2 - leaf.ang
      flake.rotation.z = 0.25
      tableGroup.add(flake)
    })

    // Crisp 3D Brushed-Gold "21" Cake Topper integrated cleanly to the right of the candle
    const cakeTopY = tier2BaseY + tier2H
    const topperGroup = new THREE.Group()
    topperGroup.position.set(0.14, cakeTopY + 0.16, cakePosZ - 0.08)
    topperGroup.rotation.y = 0.28
    tableGroup.add(topperGroup)

    const topperExtrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    }
    const topper2 = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitTwoShape(0.24), topperExtrudeOpts)),
      champagneBrassMat,
    )
    topper2.position.set(-0.058, 0, -0.008)
    const topper1 = new THREE.Mesh(
      trackGeo(new THREE.ExtrudeGeometry(createDigitOneShape(0.24), topperExtrudeOpts)),
      champagneBrassMat,
    )
    topper1.position.set(0.056, 0, -0.008)
    const pinL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 8)), bronzeMat)
    pinL.position.set(-0.052, -0.11, 0)
    const pinR = pinL.clone()
    pinR.position.x = 0.054
    topperGroup.add(topper2, topper1, pinL, pinR)

    // Slender Metallic Champagne-Gold Candle + Animated Flame + Smoke (left-center for clear separation)
    const candleX = -0.08
    const candleZ = cakePosZ + 0.06
    const candleHolder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.052, 0.018, 20)), bronzeMat)
    candleHolder.position.set(candleX, cakeTopY + 0.009, candleZ)
    const candleBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.018, 0.3, 18)),
      champagneBrassMat,
    )
    candleBody.position.set(candleX, cakeTopY + 0.16, candleZ)
    candleBody.castShadow = true

    const wickMat = trackMat(new THREE.MeshBasicMaterial({ color: '#2b1812' }))
    const wickMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.005, 0.036, 8)), wickMat)
    wickMesh.position.set(candleX, cakeTopY + 0.325, candleZ)

    const flameGroup = new THREE.Group()
    flameGroup.position.set(candleX, cakeTopY + 0.352, candleZ)

    const outerFlameGeo = trackGeo(new THREE.ConeGeometry(0.032, 0.105, 14))
    outerFlameGeo.translate(0, 0.044, 0)
    const outerFlame = new THREE.Mesh(
      outerFlameGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: '#ff9d3e', transparent: true, opacity: 0.94 })),
    )
    const innerFlameGeo = trackGeo(new THREE.ConeGeometry(0.016, 0.06, 12))
    innerFlameGeo.translate(0, 0.028, 0)
    const innerFlame = new THREE.Mesh(
      innerFlameGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: '#fff8da' })),
    )
    const flameHalo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffbe62',
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    flameHalo.scale.set(0.6, 0.68, 1)
    flameHalo.position.y = 0.045
    flameGroup.add(outerFlame, innerFlame, flameHalo)
    tableGroup.add(candleHolder, candleBody, wickMesh, flameGroup)

    // === 6. PHYSICAL 3D LETTER ON TABLE (Scene 5 — Champagne & Bronze Wax Seal) ===
    const tableLetterGroup = new THREE.Group()
    tableLetterGroup.position.set(0.04, tableY + 0.018, 0.84)
    tableLetterGroup.rotation.y = -0.14
    tableLetterGroup.visible = false
    scene.add(tableLetterGroup)

    const envPaper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.02, 0.37)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#f3ead9', roughness: 0.52 })),
    )
    const envBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.576, 0.014, 0.386)), champagneBrassMat)
    envBorder.position.y = -0.004
    const waxSeal = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.054, 0.016, 20)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#8f6932', roughness: 0.28, metalness: 0.62 })),
    )
    waxSeal.position.set(0, 0.016, 0.02)
    tableLetterGroup.add(envPaper, envBorder, waxSeal)

    // === 7. 21-YEAR-OLD MALE CHARACTER (TAILORED BLACK SHIRT, DARK TROUSERS, GOLD WATCH) ===
    const danielGroup = new THREE.Group()
    danielGroup.position.set(-0.92, 0.82, -0.34)
    danielGroup.rotation.y = 0.78
    danielGroup.scale.setScalar(1.08)
    scene.add(danielGroup)

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: '#cca082', roughness: 0.56 }))
    const blackShirtMat = trackMat(new THREE.MeshStandardMaterial({ color: '#141519', roughness: 0.72, metalness: 0.08 }))
    const innerTeeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#24262d', roughness: 0.82 }))
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: '#161312', roughness: 0.68 }))
    const trouserMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1b1d23', roughness: 0.84 }))

    // Seated thighs
    const lap = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.16, 0.24, 10, 16)), trouserMat)
    lap.rotation.z = Math.PI / 2
    lap.scale.set(0.65, 1.0, 1.35)
    lap.position.set(0, 0.06, 0.16)
    danielGroup.add(lap)

    // Articulated upper spine / torso pivot
    const torsoPivot = new THREE.Group()
    torsoPivot.position.set(0, 0.12, 0)
    danielGroup.add(torsoPivot)

    // Broad, athletic tailored black knit/overshirt torso with curved shoulders & charcoal V-tee accent
    const shirtTorso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.2, 0.32, 12, 20)), blackShirtMat)
    shirtTorso.scale.set(1.18, 1.04, 0.74)
    shirtTorso.position.set(0, 0.31, 0)
    shirtTorso.castShadow = true

    const shoulderBar = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.105, 0.36, 10, 16)), blackShirtMat)
    shoulderBar.rotation.z = Math.PI / 2
    shoulderBar.scale.set(0.9, 1.0, 0.95)
    shoulderBar.position.set(0, 0.455, -0.01)
    shoulderBar.castShadow = true

    const innerVNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.06, 0.18, 14)), innerTeeMat)
    innerVNeck.scale.set(1.0, 1, 0.55)
    innerVNeck.position.set(0, 0.48, 0.09)
    torsoPivot.add(shirtTorso, shoulderBar, innerVNeck)

    // Articulated Neck & Sculpted Mature Head + Natural Smooth Jaw + Layered Hair + Eyelids
    const headPivot = new THREE.Group()
    headPivot.position.set(0, 0.56, 0.02)
    torsoPivot.add(headPivot)

    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.088, 0.15, 16)), skinMat)
    neck.position.set(0, 0.06, 0)
    const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.162, 26, 26)), skinMat)
    cranium.scale.set(0.88, 1.12, 0.95)
    cranium.position.set(0, 0.23, 0.01)
    cranium.castShadow = true

    // Smooth sculpted chin/jaw contour (no boxy corners)
    const chinContour = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 18, 18)), skinMat)
    chinContour.scale.set(0.82, 0.78, 0.92)
    chinContour.position.set(0, 0.135, 0.055)
    headPivot.add(neck, cranium, chinContour)

    // Styled modern short-sides / organic textured swept dark hair
    const hairBack = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.17, 22, 22)), hairMat)
    hairBack.scale.set(0.9, 1.04, 0.98)
    hairBack.position.set(0, 0.258, -0.022)
    const hairCrown = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.156, 20, 20)), hairMat)
    hairCrown.scale.set(0.9, 0.62, 1.02)
    hairCrown.position.set(0, 0.348, 0.005)
    const hairFrontWave = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.118, 18, 18)), hairMat)
    hairFrontWave.scale.set(1.06, 0.48, 0.96)
    hairFrontWave.position.set(0.015, 0.365, 0.068)
    hairFrontWave.rotation.x = -0.18
    headPivot.add(hairBack, hairCrown, hairFrontWave)

    // Subtle brows, eyes & animated eyelids visible on 3/4 view when bowing head
    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: '#1b1412' }))
    const eyelidMat = trackMat(new THREE.MeshStandardMaterial({ color: '#bf9274', roughness: 0.65 }))
    const eyeL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.015, 10, 10)), eyeMat)
    eyeL.position.set(-0.052, 0.235, 0.156)
    const eyeR = eyeL.clone()
    eyeR.position.x = 0.052
    const lidL = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.019, 10, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
      eyelidMat,
    )
    lidL.position.copy(eyeL.position)
    const lidR = lidL.clone()
    lidR.position.copy(eyeR.position)
    const browL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.044, 0.01, 0.014)), hairMat)
    browL.position.set(-0.052, 0.264, 0.156)
    const browR = browL.clone()
    browR.position.x = 0.052
    headPivot.add(eyeL, eyeR, lidL, lidR, browL, browR)

    // Articulated Arms (black tailored sleeves, exposed forearms/wrists + champagne-gold wristwatch)
    const leftArmPivot = new THREE.Group()
    leftArmPivot.position.set(-0.27, 0.45, 0)
    torsoPivot.add(leftArmPivot)
    const leftSleeve = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12)), blackShirtMat)
    leftSleeve.position.set(0, -0.12, 0.04)
    const leftForearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.16, 12)), skinMat)
    leftForearm.position.set(0.02, -0.24, 0.11)
    leftForearm.rotation.x = -0.6
    const goldWatch = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.025, 16)), champagneBrassMat)
    goldWatch.position.set(0.03, -0.28, 0.145)
    goldWatch.rotation.x = -0.6
    const leftHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 14, 14)), skinMat)
    leftHand.position.set(0.04, -0.32, 0.18)
    leftArmPivot.add(leftSleeve, leftForearm, goldWatch, leftHand)

    const rightArmPivot = new THREE.Group()
    rightArmPivot.position.set(0.27, 0.45, 0)
    torsoPivot.add(rightArmPivot)
    const rightSleeve = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12)), blackShirtMat)
    rightSleeve.position.set(0, -0.12, 0.04)
    const rightForearm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.16, 12)), skinMat)
    rightForearm.position.set(-0.02, -0.24, 0.11)
    rightForearm.rotation.x = -0.6
    const rightHand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.054, 14, 14)), skinMat)
    rightHand.position.set(-0.04, -0.32, 0.18)
    rightArmPivot.add(rightSleeve, rightForearm, rightHand)

    // === 8. BREEZE STREAM, SMOKE WISPS & SUBTLE CHAMPAGNE DUST MOTES ===
    const breezeCount = 52
    const breezeGeo = trackGeo(new THREE.BufferGeometry())
    const breezePositions = new Float32Array(breezeCount * 3)
    const breezeSeeds: Array<{ offX: number; offY: number; delay: number; speed: number }> = []
    for (let i = 0; i < breezeCount; i++) {
      breezeSeeds.push({
        offX: (Math.random() - 0.5) * 0.13,
        offY: (Math.random() - 0.5) * 0.13,
        delay: Math.random() * 0.45,
        speed: 2.3 + Math.random() * 1.1,
      })
    }
    breezeGeo.setAttribute('position', new THREE.BufferAttribute(breezePositions, 3))
    const breezeMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#f2f6ff',
        size: 0.095,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(breezeGeo, breezeMat))

    const smokeCount = 56
    const smokeGeo = trackGeo(new THREE.BufferGeometry())
    const smokePositions = new Float32Array(smokeCount * 3)
    const smokeSeeds: Array<{ age: number; amp: number; phase: number }> = []
    for (let i = 0; i < smokeCount; i++) {
      smokeSeeds.push({
        age: (i / smokeCount) * 2.4,
        amp: 0.032 + Math.random() * 0.07,
        phase: Math.random() * Math.PI * 2,
      })
    }
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3))
    const smokeMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#d8d4cf',
        size: 0.135,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(smokeGeo, smokeMat))

    const dustCount = 64
    const dustGeo = trackGeo(new THREE.BufferGeometry())
    const dustPositions = new Float32Array(dustCount * 3)
    const dustSeeds: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = []
    for (let i = 0; i < dustCount; i++) {
      const p = {
        x: (Math.random() - 0.5) * 6.0,
        y: 0.7 + Math.random() * 3.5,
        z: (Math.random() - 0.5) * 4.2,
        speed: 0.1 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
      }
      dustSeeds.push(p)
      dustPositions[i * 3] = p.x
      dustPositions[i * 3 + 1] = p.y
      dustPositions[i * 3 + 2] = p.z
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    const dustMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ecd093',
        size: 0.072,
        transparent: true,
        opacity: 0.36,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(dustGeo, dustMat))

    // === 9. RESPONSIVE RESIZE ===
    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 420
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 0.85 ? 50 : 42
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)
    handleResize()

    // === 10. CINEMATIC RENDER & CHARACTER CHOREOGRAPHY LOOP ===
    let rafId = 0
    const clock = new THREE.Clock()
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    let blowElapsed = 0
    let flameScale = 1.0
    let smokeOpacity = 0.0
    let wishLightIntensity = 0.0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()
      const st = stageRef.current
      const aspect = camera.aspect || 1.5
      const portraitZ = aspect < 0.85 ? 1.45 : 0

      // Gentle ambient overhead bulbs & balanced balloon float
      fairySprites.forEach((f) => {
        const s = 0.88 + Math.sin(elapsed * 2.0 + f.phase) * 0.16
        f.sprite.scale.set(0.32 * s, 0.32 * s, 1)
      })
      floatingBalloons.forEach((b) => {
        b.group.position.y = b.baseY + Math.sin(elapsed * 1.15 + b.phase) * 0.035
        b.group.rotation.z = Math.sin(elapsed * 0.8 + b.phase) * 0.022
      })

      // Character Posture & Eye Choreography per Scene
      let targetTorsoX = 0.04
      let targetHeadX = 0.1
      let targetEyeClose = 0.0
      let targetArmRaise = 0.0
      let targetArmInward = 0.0
      let targetDanielX = -0.92
      let targetDanielZ = -0.34
      let targetDanielY = 0.82
      let targetDanielRotY = 0.78

      if (st === 'scene2') {
        targetTorsoX = 0.14
        targetHeadX = 0.34
        targetEyeClose = 1.0
        targetArmRaise = -0.85
        targetArmInward = 0.44
      } else if (st === 'scene3') {
        targetTorsoX = 0.42
        targetHeadX = 0.24
        targetEyeClose = 0.0
        targetArmRaise = -0.24
        targetArmInward = 0.14
      } else if (st === 'closing') {
        targetTorsoX = 0.0
        targetHeadX = 0.06
        targetDanielX = -1.62
        targetDanielY = 0.94
        targetDanielZ = -1.25
        targetDanielRotY = 0.62
      }

      torsoPivot.rotation.x += (targetTorsoX - torsoPivot.rotation.x) * 0.06
      headPivot.rotation.x += (targetHeadX - headPivot.rotation.x) * 0.07
      leftArmPivot.rotation.x += (targetArmRaise - leftArmPivot.rotation.x) * 0.065
      rightArmPivot.rotation.x += (targetArmRaise - rightArmPivot.rotation.x) * 0.065
      leftArmPivot.rotation.z += (targetArmInward - leftArmPivot.rotation.z) * 0.065
      rightArmPivot.rotation.z += (-targetArmInward - rightArmPivot.rotation.z) * 0.065
      danielGroup.position.x += (targetDanielX - danielGroup.position.x) * 0.035
      danielGroup.position.z += (targetDanielZ - danielGroup.position.z) * 0.035
      danielGroup.position.y += (targetDanielY - danielGroup.position.y) * 0.04
      danielGroup.rotation.y += (targetDanielRotY - danielGroup.rotation.y) * 0.04

      const lidScaleY = 0.15 + targetEyeClose * 0.95
      lidL.scale.y += (lidScaleY - lidL.scale.y) * 0.12
      lidR.scale.y += (lidScaleY - lidR.scale.y) * 0.12

      // Candle & Blowing Physics
      const isLit = st === 'scene1' || st === 'scene2'
      if (isLit) {
        blowElapsed = 0
        flameScale += (1.0 - flameScale) * 0.15
        smokeOpacity += (0.0 - smokeOpacity) * 0.1
        wishLightIntensity += (0.0 - wishLightIntensity) * 0.08
        breezeMat.opacity = 0
        wickMat.color.set('#2b1812')

        flameGroup.visible = true
        flameGroup.rotation.x = 0
        flameGroup.rotation.z = Math.sin(elapsed * 6.5) * 0.04 + Math.cos(elapsed * 10) * 0.025
        flameGroup.scale.set(
          flameScale * (0.96 + Math.sin(elapsed * 11) * 0.05),
          flameScale * (1.0 + Math.cos(elapsed * 8.5) * 0.08),
          flameScale,
        )
        candleLight.intensity = 3.5 + Math.sin(elapsed * 11) * 0.28
        ambientLight.intensity = st === 'scene2' ? 0.44 : 0.56
        keyWarmSpot.intensity = st === 'scene2' ? 2.5 : 3.4
        volConeMat.opacity = st === 'scene2' ? 0.34 : 0.24
      } else if (st === 'scene3') {
        blowElapsed += dt
        if (blowElapsed < 1.5) {
          const blowStart = Math.max(0, blowElapsed - 0.5)
          const bPct = THREE.MathUtils.clamp(blowStart / 0.95, 0, 1)
          breezeMat.opacity = bPct > 0 ? Math.sin(bPct * Math.PI) * 0.92 : 0

          if (bPct > 0) {
            const bAttr = breezeGeo.getAttribute('position') as THREE.BufferAttribute
            for (let i = 0; i < breezeCount; i++) {
              const s = breezeSeeds[i]
              const prog = Math.max(0, blowStart - s.delay) * s.speed
              bAttr.setXYZ(
                i,
                -0.58 + prog * 0.78 + s.offX,
                cakeTopY + 0.25 + prog * 0.12 + s.offY,
                -0.14 + prog * 0.28,
              )
            }
            bAttr.needsUpdate = true
          }

          flameGroup.visible = bPct < 0.78
          flameGroup.rotation.z = -bPct * 0.95
          flameGroup.rotation.x = bPct * 0.35
          flameScale = Math.max(0.01, 1.0 - bPct * 1.28)
          flameGroup.scale.setScalar(flameScale)
          candleLight.intensity = Math.max(0.18, 3.6 * (1 - bPct))
        } else {
          breezeMat.opacity = 0
          flameGroup.visible = false
          wickMat.color.set(blowElapsed < 2.7 ? '#ff8b4a' : '#241410')
          candleLight.intensity = 0.06
          const warmRecover = THREE.MathUtils.clamp((blowElapsed - 1.65) / 1.35, 0, 1)
          ambientLight.intensity = 0.34 + warmRecover * 0.32
          keyWarmSpot.intensity = 1.6 + warmRecover * 1.7
          wishLightIntensity = warmRecover * 2.8
          smokeOpacity = Math.min(0.75, (blowElapsed - 1.2) * 0.8)
          volConeMat.opacity = 0.2 + warmRecover * 0.15
        }
      } else {
        flameGroup.visible = false
        breezeMat.opacity = 0
        wickMat.color.set('#241410')
        candleLight.intensity = 0.0
        const isWarmFinal = st === 'scene4c' || st === 'scene5Ready' || st === 'closing'
        ambientLight.intensity = isWarmFinal ? 0.66 : 0.52
        keyWarmSpot.intensity = isWarmFinal ? 3.5 : 2.5
        wishLightIntensity += ((isWarmFinal ? 2.5 : 1.5) - wishLightIntensity) * 0.05
        smokeOpacity += ((st === 'scene4a' || st === 'scene4b' ? 0.45 : 0.12) - smokeOpacity) * 0.04
        volConeMat.opacity = isWarmFinal ? 0.3 : 0.22
      }

      wishWarmLight.intensity = wishLightIntensity

      // Curling smoke above candle wick
      smokeMat.opacity = smokeOpacity
      if (smokeOpacity > 0.02) {
        const sAttr = smokeGeo.getAttribute('position') as THREE.BufferAttribute
        for (let i = 0; i < smokeCount; i++) {
          const s = smokeSeeds[i]
          s.age = (s.age + dt * 0.55) % 2.4
          const norm = s.age / 2.4
          const sy = cakeTopY + 0.35 + norm * 1.45
          const sx = candleX + Math.sin(elapsed * 1.9 + s.phase + norm * 5.0) * (s.amp + norm * 0.14)
          const sz = candleZ + Math.cos(elapsed * 1.6 + s.phase + norm * 4.0) * (s.amp + norm * 0.1)
          sAttr.setXYZ(i, sx, sy, sz)
        }
        sAttr.needsUpdate = true
      }

      // Subtle floating champagne-gold dust motes
      const dAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute
      dustMat.opacity = st === 'scene4c' || st === 'scene5Ready' ? 0.68 : 0.35
      for (let i = 0; i < dustCount; i++) {
        const p = dustSeeds[i]
        p.y += dt * p.speed * (st === 'scene4c' ? 1.45 : 0.75)
        if (p.y > 4.3) p.y = 0.65
        dAttr.setXYZ(
          i,
          p.x + Math.sin(elapsed * 0.8 + p.phase) * 0.07,
          p.y,
          p.z + Math.cos(elapsed * 0.7 + p.phase) * 0.07,
        )
      }
      dAttr.needsUpdate = true

      // Physical 3D Letter appearing on table in Scene 5
      tableLetterGroup.visible = st === 'scene5Ready' || st === 'closing'
      if (tableLetterGroup.visible) {
        tableLetterGroup.position.y += (tableY + 0.02 - tableLetterGroup.position.y) * 0.1
      }

      // Dynamic Film Camera Choreography across Scenes 1-6
      const driftX = Math.sin(elapsed * 0.22) * 0.14
      const driftY = Math.cos(elapsed * 0.18) * 0.04

      if (st === 'scene1') {
        desiredCamPos.set(1.45 + driftX, 2.38 + driftY, 5.05 + portraitZ)
        desiredLook.set(-0.14, 1.48, -0.25)
      } else if (st === 'scene2') {
        desiredCamPos.set(1.42 + driftX * 0.4, 2.08 + driftY * 0.4, 2.95 + portraitZ * 0.9)
        desiredLook.set(-0.34, 1.56, -0.1)
      } else if (st === 'scene3') {
        desiredCamPos.set(1.58 + driftX * 0.3, 1.98, 2.75 + portraitZ * 0.9)
        desiredLook.set(-0.26, 1.62, -0.05)
      } else if (st === 'scene4a' || st === 'scene4b') {
        desiredCamPos.set(0.65 + driftX * 0.4, 1.92, 3.05 + portraitZ * 0.75)
        desiredLook.set(-0.08, 1.52, 0.04)
      } else if (st === 'scene4c' || st === 'scene5Ready') {
        desiredCamPos.set(0.78 + driftX * 0.6, 2.15 + driftY, 4.18 + portraitZ * 0.9)
        desiredLook.set(-0.1, 1.42, 0.02)
      } else if (st === 'letter') {
        desiredCamPos.set(driftX * 0.5, 2.45, 5.2 + portraitZ)
        desiredLook.set(0, 1.5, -1.0)
      } else {
        desiredCamPos.set(1.22 + driftX * 0.6, 2.28 + driftY, 5.0 + portraitZ)
        desiredLook.set(-0.18, 1.46, -0.28)
      }

      camera.position.lerp(desiredCamPos, 0.038)
      camLookTarget.lerp(desiredLook, 0.044)
      camera.lookAt(camLookTarget)

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#23262E_0%,#0C0D11_100%)] text-center text-[#F5EFE6]">
        <p className="font-letter text-lg italic">Mi deseo de cumpleaños ♡</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Escena 3D de cumpleaños número 21 con pastel oscuro, vela dorada y personaje animado"
    />
  )
}
