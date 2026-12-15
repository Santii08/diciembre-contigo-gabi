import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export type GiftMotionState =
  | 'IDLE'
  | 'PREPARING_JUMP'
  | 'JUMPING'
  | 'LANDING'
  | 'TAUNTING'
  | 'CAUGHT'
  | 'OPENING'
  | 'BOUTIQUE'

interface Gift3DSceneProps {
  attempts: number
  caught: boolean
  opening: boolean
  boutiqueMode: boolean
  onAttemptTouchGift: (caughtNow: boolean) => void
  onMotionStateChange?: (state: GiftMotionState) => void
}

function createGiftWrapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 256, 256)
  grad.addColorStop(0, '#f5c2cf')
  grad.addColorStop(0.5, '#eaa1b5')
  grad.addColorStop(1, '#dc869f')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = 'rgba(255, 245, 232, 0.28)'
  ctx.lineWidth = 3
  for (let i = -256; i < 512; i += 28) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + 256, 256)
    ctx.stroke()
  }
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
  g.addColorStop(0, 'rgba(255, 248, 226, 1)')
  g.addColorStop(0.35, 'rgba(244, 198, 122, 0.55)')
  g.addColorStop(1, 'rgba(244, 198, 122, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Gift3DScene({
  attempts,
  caught,
  opening,
  boutiqueMode,
  onAttemptTouchGift,
  onMotionStateChange,
}: Gift3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const propsRef = useRef({ attempts, caught, opening, boutiqueMode })
  const touchCbRef = useRef(onAttemptTouchGift)
  const stateCbRef = useRef(onMotionStateChange)

  useEffect(() => {
    propsRef.current = { attempts, caught, opening, boutiqueMode }
    touchCbRef.current = onAttemptTouchGift
    stateCbRef.current = onMotionStateChange
  }, [attempts, caught, opening, boutiqueMode, onAttemptTouchGift, onMotionStateChange])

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
    scene.background = new THREE.Color('#f7e8eb')
    scene.fog = new THREE.FogExp2('#f7e8eb', 0.025)

    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      60,
    )
    camera.position.set(0, 2.35, 6.2)
    const lookTarget = new THREE.Vector3(0, 0.72, 0)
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
    const glowTex = createGlowTexture()
    const wrapTex = createGiftWrapTexture()
    textures.push(glowTex, wrapTex)

    // Soft romantic cream & blush studio lights
    scene.add(new THREE.AmbientLight('#fff7f4', 1.15))
    const keyLight = new THREE.DirectionalLight('#fff2df', 1.75)
    keyLight.position.set(3.5, 6.5, 4.5)
    keyLight.castShadow = true
    scene.add(keyLight)
    const rimPink = new THREE.PointLight('#f7b5c8', 2.2, 16)
    rimPink.position.set(-3.2, 3.0, -2.5)
    scene.add(rimPink)

    const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: '#fbf3ea', roughness: 0.85 }))
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#d8ab5b', roughness: 0.24, metalness: 0.85 }),
    )
    const roseRibbonMat = trackMat(
      new THREE.MeshPhysicalMaterial({ color: '#d48d46', roughness: 0.25, metalness: 0.65, clearcoat: 0.8 }),
    )
    const pinkMat = trackMat(
      new THREE.MeshPhysicalMaterial({ map: wrapTex, roughness: 0.36, clearcoat: 0.45 }),
    )
    const blushGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({ color: '#fce8ed', roughness: 0.15, transparent: true, opacity: 0.68 }),
    )

    // Stage floor + subtle circular backdrop arches
    const floor = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(12, 48)), creamMat)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const archFrame = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.8, 0.05, 10, 48, Math.PI)), goldMat)
    archFrame.position.set(0, 0, -3.2)
    scene.add(archFrame)

    // === 1. HERO 3D GIFT BOX + DETACHABLE RIBBONS, BOW & OPENING LID ===
    const giftRoot = new THREE.Group()
    // Start below stage for bouncy entrance animation
    giftRoot.position.set(0, -1.8, 0)
    scene.add(giftRoot)

    const shadowBlob = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(0.68, 28)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: '#6b3648',
          transparent: true,
          opacity: 0.28,
        }),
      ),
    )
    shadowBlob.rotation.x = -Math.PI / 2
    shadowBlob.position.y = 0.015
    scene.add(shadowBlob)

    const giftScalePivot = new THREE.Group()
    giftRoot.add(giftScalePivot)

    const boxBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.78, 0.95)), pinkMat)
    boxBody.position.y = 0.39
    boxBody.castShadow = true
    giftScalePivot.add(boxBody)

    // Side cross ribbons (untie & fall outward on OPEN)
    const ribbonSideA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.79, 0.14)), roseRibbonMat)
    ribbonSideA.position.y = 0.395
    const ribbonSideB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.79, 0.98)), roseRibbonMat)
    ribbonSideB.position.y = 0.395
    giftScalePivot.add(ribbonSideA, ribbonSideB)

    // Lid pivot centered at back hinge (z = -0.5)
    const lidPivot = new THREE.Group()
    lidPivot.position.set(0, 0.78, -0.5)
    const lidMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.03, 0.2, 1.03)), pinkMat)
    lidMesh.position.set(0, 0.08, 0.5)
    const lidRibA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.05, 0.21, 0.14)), roseRibbonMat)
    lidRibA.position.set(0, 0.085, 0.5)
    const lidRibB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.21, 1.05)), roseRibbonMat)
    lidRibB.position.set(0, 0.085, 0.5)
    lidPivot.add(lidMesh, lidRibA, lidRibB)
    giftScalePivot.add(lidPivot)

    // Sculpted 3D Golden Satin Bow on top of lid
    const bowGroup = new THREE.Group()
    bowGroup.position.set(0, 0.22, 0.5)
    const knot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 14, 14)), roseRibbonMat)
    bowGroup.add(knot)
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4
      const loop = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.16, 0.045, 10, 20)), roseRibbonMat)
      loop.position.set(Math.cos(ang) * 0.18, 0.05, Math.sin(ang) * 0.18)
      loop.rotation.y = -ang
      loop.rotation.x = 0.35
      bowGroup.add(loop)
    }
    lidPivot.add(bowGroup)

    // Warm golden reveal light inside box
    const innerLight = new THREE.PointLight('#ffdf96', 0, 5.5)
    innerLight.position.set(0, 0.68, 0)
    giftScalePivot.add(innerLight)

    const giftGlowSprite = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffdf9b',
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    giftGlowSprite.position.set(0, 0.8, 0)
    giftGlowSprite.scale.set(2.4, 2.4, 1)
    giftScalePivot.add(giftGlowSprite)

    // Generous invisible touch hitbox around gift (scales with level)
    const hitSphere = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.88, 12, 12)),
      trackMat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
    )
    hitSphere.position.y = 0.52
    giftScalePivot.add(hitSphere)

    // === 2. BOUTIQUE DREAM DATE 3D SCENE (BAGS, GIFT BOXES, DISPLAY ARCH, FASHION STAND) ===
    const boutiqueGroup = new THREE.Group()
    boutiqueGroup.visible = false
    scene.add(boutiqueGroup)

    const displayCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.65, 1.1)), creamMat)
    displayCounter.position.set(0, 0.325, -0.4)
    const counterTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.86, 0.06, 1.16)), goldMat)
    counterTrim.position.set(0, 0.66, -0.4)
    boutiqueGroup.add(displayCounter, counterTrim)

    // Showcase glass shelves behind counter
    ;[-1.85, 1.85].forEach((sx) => {
      const vitrineBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 2.5, 0.1)), creamMat)
      vitrineBack.position.set(sx, 1.25, -2.05)
      const vitrineGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22, 2.35, 0.55)), blushGlassMat)
      vitrineGlass.position.set(sx, 1.25, -1.78)
      const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.05, 0.48)), goldMat)
      shelf.position.set(sx, 1.25, -1.78)
      const miniBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.32)), pinkMat)
      miniBox.position.set(sx, 1.43, -1.78)
      boutiqueGroup.add(vitrineBack, vitrineGlass, shelf, miniBox)
    })

    // Elegant shopping bags with golden handles on counter & floor
    const addShoppingBag = (x: number, y: number, z: number, col: string, rotY: number, sc = 1) => {
      const bg = new THREE.Group()
      bg.position.set(x, y, z)
      bg.rotation.y = rotY
      bg.scale.setScalar(sc)
      const body = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.46, 0.52, 0.22)),
        trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })),
      )
      body.position.y = 0.26
      const h1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.015, 8, 16, Math.PI)), goldMat)
      h1.position.set(0, 0.52, 0.07)
      const h2 = h1.clone()
      h2.position.z = -0.07
      bg.add(body, h1, h2)
      boutiqueGroup.add(bg)
    }
    addShoppingBag(-0.75, 0.69, -0.35, '#e89cb1', 0.22, 1.0)
    addShoppingBag(-0.22, 0.69, -0.45, '#fff6eb', -0.15, 0.88)
    addShoppingBag(0.75, 0.69, -0.35, '#d67c95', -0.25, 0.95)
    addShoppingBag(-1.4, 0, 0.75, '#f2b8c7', 0.35, 1.15)
    addShoppingBag(1.38, 0, 0.78, '#792d47', -0.35, 1.1)

    // Stylized boutique mannequin / dress form on right
    const standGroup = new THREE.Group()
    standGroup.position.set(0.3, 0.69, -0.42)
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.9, 10)), goldMat)
    pole.position.y = 0.45
    const dressSkirt = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.26, 0.58, 18)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#f3cad6', roughness: 0.6 })),
    )
    dressSkirt.position.y = 0.55
    const bodice = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.28, 14)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#fff8f2', roughness: 0.5 })),
    )
    bodice.position.y = 0.96
    standGroup.add(pole, dressSkirt, bodice)
    boutiqueGroup.add(standGroup)

    // Floating warm golden dust particles
    const partCount = 54
    const partGeo = trackGeo(new THREE.BufferGeometry())
    const partPos = new Float32Array(partCount * 3)
    const partSeeds = Array.from({ length: partCount }, () => ({
      x: (Math.random() - 0.5) * 8,
      y: 0.3 + Math.random() * 3.8,
      z: (Math.random() - 0.5) * 5,
      ph: Math.random() * Math.PI * 2,
    }))
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3))
    const partMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ffe2a6',
        size: 0.14,
        transparent: true,
        opacity: 0.68,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(partGeo, partMat))

    // === STATE-MACHINE MOVEMENT ENGINE ===
    let motionState: GiftMotionState = propsRef.current.boutiqueMode
      ? 'BOUTIQUE'
      : propsRef.current.opening
        ? 'OPENING'
        : propsRef.current.caught
          ? 'CAUGHT'
          : 'IDLE'

    const reportState = (s: GiftMotionState) => {
      if (motionState !== s) {
        motionState = s
        stateCbRef.current?.(s)
      }
    }

    // Entrance jump progress
    let introDone = propsRef.current.caught || propsRef.current.opening || propsRef.current.boutiqueMode
    let introTime = introDone ? 1.5 : 0

    const jumpFrom = new THREE.Vector3(0, 0, 0)
    const jumpTo = new THREE.Vector3(0, 0, 0)
    let stateTimer = 0
    let stateDuration = 0.5
    let jumpHeight = 1.2
    let spinDir = 1
    let lastPosIdx = -1
    let openingElapsed = 0

    // Pick next safe target inside visible viewport bounds without repeating nearby positions
    const pickSafeTarget = (curAttempts: number, isPortrait: boolean) => {
      const maxX = isPortrait ? 1.25 : 2.35
      const maxZ = isPortrait ? 0.85 : 1.2
      const candidates = [
        new THREE.Vector3(-maxX, 0, -maxZ * 0.4),
        new THREE.Vector3(maxX, 0, -maxZ * 0.4),
        new THREE.Vector3(-maxX * 0.78, 0, maxZ * 0.7),
        new THREE.Vector3(maxX * 0.78, 0, maxZ * 0.7),
        new THREE.Vector3(0, 0, -maxZ * 0.9),
        new THREE.Vector3(0, 0, maxZ * 0.75),
        new THREE.Vector3(0, 0, 0),
      ]

      // Level 3: drift progressively toward center so she can catch cleanly!
      if (curAttempts >= 5) {
        const centerish = [5, 6, 2, 3]
        const pick = centerish[curAttempts % centerish.length]
        lastPosIdx = pick
        return candidates[pick].clone().multiplyScalar(0.55)
      }

      let bestIdx = 0
      let bestDist = -1
      for (let tries = 0; tries < 6; tries++) {
        const idx = Math.floor(Math.random() * candidates.length)
        if (idx === lastPosIdx) continue
        const d = candidates[idx].distanceTo(giftRoot.position)
        if (d > bestDist && d > 0.75) {
          bestDist = d
          bestIdx = idx
        }
      }
      lastPosIdx = bestIdx
      return candidates[bestIdx].clone()
    }

    const triggerEvasiveJump = () => {
      const curAttempts = propsRef.current.attempts
      const isPortrait = camera.aspect < 1.05

      // Nivel 1 (0..2): fast/long, Nivel 2 (3..5): medium, Nivel 3 (6+): easy capture
      if (curAttempts >= 6) {
        // Caught on Level 3 tap!
        reportState('CAUGHT')
        touchCbRef.current(true)
        return
      }

      touchCbRef.current(false)
      jumpFrom.copy(giftRoot.position)
      jumpFrom.y = 0
      jumpTo.copy(pickSafeTarget(curAttempts, isPortrait))
      jumpHeight = curAttempts < 3 ? 1.45 : curAttempts < 5 ? 1.05 : 0.72
      stateDuration = curAttempts < 3 ? 0.14 : 0.1
      stateTimer = 0
      spinDir = Math.random() > 0.5 ? 1 : -1
      reportState('PREPARING_JUMP')
    }

    // Raycaster for catching / dodging taps
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const isEventHittingGift = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      return raycaster.intersectObject(hitSphere, false).length > 0
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (propsRef.current.caught || propsRef.current.opening || propsRef.current.boutiqueMode) {
        renderer.domElement.style.cursor = 'default'
        return
      }
      const hits = isEventHittingGift(e)
      renderer.domElement.style.cursor = hits ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (propsRef.current.caught || propsRef.current.opening || propsRef.current.boutiqueMode) return
      if (!introDone) return
      // Only selectable in IDLE, JUMPING, LANDING, or TAUNTING
      if (
        motionState !== 'IDLE' &&
        motionState !== 'JUMPING' &&
        motionState !== 'LANDING' &&
        motionState !== 'TAUNTING'
      ) {
        return
      }
      if (!isEventHittingGift(e)) return
      triggerEvasiveJump()
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('pointerdown', handlePointerDown)

    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 420
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 1.05 ? 58 : 45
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
      const { attempts: curAttempts, caught: isCaught, opening: isOpening, boutiqueMode: inBoutique } =
        propsRef.current
      const isPortrait = camera.aspect < 1.05

      // Sync React prop transitions into internal FSM cleanly
      if (inBoutique) {
        reportState('BOUTIQUE')
      } else if (isOpening && motionState !== 'OPENING') {
        openingElapsed = 0
        reportState('OPENING')
      } else if (isCaught && !isOpening && !inBoutique && motionState !== 'CAUGHT') {
        reportState('CAUGHT')
      }

      // Scale hitbox generously on Level 2 & Level 3
      const hbScale = curAttempts < 3 ? 1.0 : curAttempts < 6 ? 1.25 : 1.55
      hitSphere.scale.setScalar(hbScale)

      giftRoot.visible = motionState !== 'BOUTIQUE'
      shadowBlob.visible = motionState !== 'BOUTIQUE'
      boutiqueGroup.visible = motionState === 'BOUTIQUE'

      if (motionState === 'BOUTIQUE') {
        desiredCamPos.set(Math.sin(elapsed * 0.16) * 0.3, isPortrait ? 2.4 : 1.95, isPortrait ? 7.2 : 4.95)
        desiredLook.set(0, 1.0, -0.75)
      } else if (motionState === 'OPENING') {
        openingElapsed += dt
        const untie = Math.min(1, openingElapsed / 0.7)
        const lidOpen = Math.max(0, Math.min(1, (openingElapsed - 0.5) / 1.05))
        ribbonSideA.position.y = 0.395 - untie * 0.35
        ribbonSideA.scale.set(1 + untie * 0.25, Math.max(0.05, 1 - untie), 1)
        ribbonSideB.scale.set(1, Math.max(0.05, 1 - untie), 1 + untie * 0.25)
        bowGroup.position.y = 0.22 + untie * 0.85
        bowGroup.rotation.y += dt * 3.5
        bowGroup.scale.setScalar(Math.max(0.01, 1 - untie))
        lidPivot.rotation.x = -lidOpen * 1.45
        innerLight.intensity = lidOpen * 5.2
        giftGlowSprite.material.opacity = lidOpen * 0.95
        giftRoot.position.lerp(new THREE.Vector3(0, 0.2, 0), 0.1)
        giftScalePivot.scale.lerp(new THREE.Vector3(1.18, 1.18, 1.18), 0.1)
        desiredCamPos.set(0, 1.9 - lidOpen * 0.45, (isPortrait ? 4.4 : 3.2) - lidOpen * 1.3)
        desiredLook.set(0, 0.65, 0)
      } else if (motionState === 'CAUGHT') {
        giftRoot.position.lerp(new THREE.Vector3(0, 0.42 + Math.sin(elapsed * 2.4) * 0.06, 0), 0.1)
        giftRoot.rotation.y += dt * 1.1
        giftScalePivot.scale.lerp(new THREE.Vector3(1.18, 1.18, 1.18), 0.1)
        innerLight.intensity = 1.6 + Math.sin(elapsed * 4) * 0.35
        giftGlowSprite.material.opacity = 0.55
        desiredCamPos.set(0, 1.95, isPortrait ? 5.1 : 3.85)
        desiredLook.set(0, 0.82, 0)
      } else if (!introDone) {
        introTime += dt
        const p = Math.min(1, introTime / 1.25)
        // Smooth entrance hop + elastic landing settle
        const y = p < 0.7 ? -1.8 + (p / 0.7) * 2.65 : Math.abs(Math.sin(((p - 0.7) / 0.3) * Math.PI)) * 0.45
        giftRoot.position.set(0, y, 0)
        giftRoot.rotation.y = elapsed * 0.6
        if (p >= 1) {
          introDone = true
          giftRoot.position.set(0, 0, 0)
          reportState('IDLE')
        }
        desiredCamPos.set(0, 2.35, isPortrait ? 7.6 : 6.0)
        desiredLook.set(0, 0.7, 0)
      } else {
        // Active Evasive Movement FSM
        stateTimer += dt
        if (motionState === 'IDLE') {
          giftRoot.position.y = Math.sin(elapsed * 2.4) * 0.08
          giftRoot.rotation.y += dt * 0.65
          giftScalePivot.scale.lerp(new THREE.Vector3(1, 1, 1), 0.14)
        } else if (motionState === 'PREPARING_JUMP') {
          const p = Math.min(1, stateTimer / stateDuration)
          giftScalePivot.scale.set(1 + p * 0.14, 1 - p * 0.18, 1 + p * 0.14)
          if (p >= 1) {
            stateTimer = 0
            stateDuration = curAttempts < 3 ? 0.42 : curAttempts < 5 ? 0.55 : 0.72
            reportState('JUMPING')
          }
        } else if (motionState === 'JUMPING') {
          const t = Math.min(1, stateTimer / stateDuration)
          // Smooth ease-in-out horizontal curve + parabolic arc
          const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
          giftRoot.position.x = THREE.MathUtils.lerp(jumpFrom.x, jumpTo.x, ease)
          giftRoot.position.z = THREE.MathUtils.lerp(jumpFrom.z, jumpTo.z, ease)
          giftRoot.position.y = 4 * t * (1 - t) * jumpHeight
          giftRoot.rotation.y += dt * 4.5 * spinDir
          giftScalePivot.scale.lerp(new THREE.Vector3(0.92, 1.12, 0.92), 0.18)
          if (t >= 1) {
            giftRoot.position.set(jumpTo.x, 0, jumpTo.z)
            stateTimer = 0
            stateDuration = 0.24
            reportState('LANDING')
          }
        } else if (motionState === 'LANDING') {
          const p = Math.min(1, stateTimer / stateDuration)
          const squash = Math.sin(p * Math.PI) * 0.2
          giftScalePivot.scale.set(1 + squash * 0.65, 1 - squash, 1 + squash * 0.65)
          if (p >= 1) {
            giftScalePivot.scale.set(1, 1, 1)
            stateTimer = 0
            stateDuration = curAttempts < 3 ? 0.95 : curAttempts < 5 ? 1.4 : 2.1
            reportState('TAUNTING')
          }
        } else if (motionState === 'TAUNTING') {
          giftRoot.position.y = Math.sin(elapsed * 3.2) * 0.06
          giftRoot.rotation.y += dt * 0.95
          if (stateTimer >= stateDuration) {
            reportState('IDLE')
          }
        }

        desiredCamPos.set(Math.sin(elapsed * 0.15) * 0.22, isPortrait ? 2.65 : 2.35, isPortrait ? 7.8 : 6.1)
        desiredLook.set(0, 0.68, 0)
      }

      // Dynamic shadow tracks gift X/Z and shrinks & softens with height!
      const h = Math.max(0, giftRoot.position.y)
      shadowBlob.position.set(giftRoot.position.x, 0.015, giftRoot.position.z)
      const sScale = Math.max(0.45, 1.0 - h * 0.28)
      shadowBlob.scale.setScalar(sScale)
      ;(shadowBlob.material as THREE.MeshBasicMaterial).opacity = Math.max(0.08, 0.3 - h * 0.1)

      // Ambient gold dust
      const pAttr = partGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < partCount; i++) {
        const ps = partSeeds[i]
        pAttr.setXYZ(
          i,
          ps.x + Math.sin(elapsed * 0.7 + ps.ph) * 0.25,
          ps.y + Math.cos(elapsed * 0.8 + ps.ph) * 0.22,
          ps.z,
        )
      }
      pAttr.needsUpdate = true

      camera.position.lerp(desiredCamPos, 0.07)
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
      <div className="flex h-full w-full items-center justify-center bg-[#f7e8eb] text-center text-vino">
        <p className="font-display text-lg">Un regalito para mi niña 🎁</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-none"
      aria-label="Escenario 3D interactivo con regalo saltarín y boutique de moda"
    />
  )
}
