import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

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
  constellationNodesLit: number
  onSelectPlanet: (id: number) => void
  onTapConstellationStar: () => void
}

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, 'rgba(255, 248, 224, 1)')
  g.addColorStop(0.32, 'rgba(182, 206, 255, 0.55)')
  g.addColorStop(1, 'rgba(120, 145, 225, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Universe3DScene({
  mode,
  activePlanetId,
  exploredPlanetIds,
  constellationNodesLit,
  onSelectPlanet,
  onTapConstellationStar,
}: Universe3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({ mode, activePlanetId, exploredPlanetIds, constellationNodesLit })
  const callbacksRef = useRef({ onSelectPlanet, onTapConstellationStar })

  useEffect(() => {
    stateRef.current = { mode, activePlanetId, exploredPlanetIds, constellationNodesLit }
    callbacksRef.current = { onSelectPlanet, onTapConstellationStar }
  }, [mode, activePlanetId, exploredPlanetIds, constellationNodesLit, onSelectPlanet, onTapConstellationStar])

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
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#060814')
    scene.fog = new THREE.FogExp2('#060814', 0.018)

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      80,
    )
    camera.position.set(0, 2.2, 8.6)
    const lookTarget = new THREE.Vector3(0, 0.8, 0)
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
    textures.push(glowTex)

    scene.add(new THREE.AmbientLight('#b8caff', 0.65))
    const centerLight = new THREE.PointLight('#ffe0a8', 3.4, 24, 1.2)
    centerLight.position.set(0, 1.1, 0)
    scene.add(centerLight)

    const rimDir = new THREE.DirectionalLight('#b2d0ff', 1.1)
    rimDir.position.set(-4, 5, 4)
    scene.add(rimDir)

    const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c8a35a', roughness: 0.28, metalness: 0.85 }))

    // === 1. ASTRONOMICAL OBSERVATORY DOME SHELL & OPENING ROOF SHUTTERS ===
    const domeWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(11.5, 11.5, 2.4, 48, 1, true)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#141726', roughness: 0.72, side: THREE.BackSide })),
    )
    domeWall.position.y = -1.7
    const domeRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(11.45, 0.14, 12, 48)), brassMat)
    domeRim.rotation.x = Math.PI / 2
    domeRim.position.y = -0.5

    const shutterMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1b2035', roughness: 0.65, side: THREE.DoubleSide }))
    const shutterL = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(10.8, 24, 16, Math.PI, Math.PI, 0, Math.PI / 2)),
      shutterMat,
    )
    const shutterR = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(10.8, 24, 16, 0, Math.PI, 0, Math.PI / 2)),
      shutterMat,
    )
    const initiallyOpen = stateRef.current.mode === 'intro' ? 0.0 : 1.0
    shutterL.position.set(-initiallyOpen * 7.5, -0.5, 0)
    shutterR.position.set(initiallyOpen * 7.5, -0.5, 0)
    scene.add(domeWall, domeRim, shutterL, shutterR)

    // === 2. SPIRAL GALAXY & NEBULA ===
    const galaxyCount = 460
    const galaxyGeo = trackGeo(new THREE.BufferGeometry())
    const galaxyPos = new Float32Array(galaxyCount * 3)
    const galaxyColors = new Float32Array(galaxyCount * 3)
    const c1 = new THREE.Color('#ffdca4')
    const c2 = new THREE.Color('#86b0ff')
    for (let i = 0; i < galaxyCount; i++) {
      const r = 1.2 + Math.random() * 14
      const arm = (i % 3) * ((Math.PI * 2) / 3)
      const spin = r * 0.48 + arm + (Math.random() - 0.5) * 0.55
      galaxyPos[i * 3] = Math.cos(spin) * r
      galaxyPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2 + 2.4
      galaxyPos[i * 3 + 2] = Math.sin(spin) * r - 4
      const col = c1.clone().lerp(c2, Math.random())
      galaxyColors[i * 3] = col.r
      galaxyColors[i * 3 + 1] = col.g
      galaxyColors[i * 3 + 2] = col.b
    }
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(galaxyPos, 3))
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(galaxyColors, 3))
    const galaxyPoints = new THREE.Points(
      galaxyGeo,
      trackMat(new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.85 })),
    )
    scene.add(galaxyPoints)

    // Soft nebula clouds
    ;[
      [-4.2, 2.8, -7, '#6f7bff', 5.5],
      [4.5, 1.9, -6, '#d98ca8', 4.8],
      [0, 3.6, -9, '#ffcf88', 6.0],
    ].forEach(([nx, ny, nz, col, sc]) => {
      const neb = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: col as string,
            transparent: true,
            opacity: 0.22,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      neb.position.set(nx as number, ny as number, nz as number)
      neb.scale.set(sc as number, sc as number, 1)
      scene.add(neb)
    })

    // === 3. FIVE DISTINCT PBR PLANETS ===
    const planetsGroup = new THREE.Group()
    scene.add(planetsGroup)

    const interactiveMeshes: THREE.Object3D[] = []

    interface PlanetObj {
      id: number
      group: THREE.Group
      mesh: THREE.Mesh
      extras?: THREE.Object3D
      basePos: THREE.Vector3
    }
    const planets: PlanetObj[] = []

    // Planet 1: Tu sonrisa (Golden warm + ring)
    const p1G = new THREE.Group()
    p1G.position.set(-3.1, 0.75, 0.2)
    const p1Mesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.54, 28, 28)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#f2c166',
          emissive: '#d69032',
          emissiveIntensity: 0.45,
          roughness: 0.34,
        }),
      ),
    )
    p1Mesh.userData = { planetId: 1 }
    const p1Ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(0.72, 0.96, 36)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffe3a8', side: THREE.DoubleSide, transparent: true, opacity: 0.6 })),
    )
    p1Ring.rotation.x = Math.PI / 2.6
    p1G.add(p1Mesh, p1Ring)
    planetsGroup.add(p1G)
    interactiveMeshes.push(p1Mesh)
    planets.push({ id: 1, group: p1G, mesh: p1Mesh, basePos: p1G.position.clone() })

    // Planet 2: Tus ojitos (Luminous sapphire + TWO small moons)
    const p2G = new THREE.Group()
    p2G.position.set(-1.55, 1.85, -1.2)
    const p2Mesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.5, 28, 28)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#9ec4ff',
          emissive: '#4d7ad9',
          emissiveIntensity: 0.45,
          roughness: 0.16,
          clearcoat: 1.0,
        }),
      ),
    )
    p2Mesh.userData = { planetId: 2 }
    const p2MoonsPivot = new THREE.Group()
    const moon1 = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.11, 16, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#fff8ea', roughness: 0.4 })),
    )
    moon1.position.set(0.84, 0.14, 0)
    const moon2 = moon1.clone()
    moon2.position.set(-0.78, -0.18, 0.25)
    p2MoonsPivot.add(moon1, moon2)
    p2G.add(p2Mesh, p2MoonsPivot)
    planetsGroup.add(p2G)
    interactiveMeshes.push(p2Mesh)
    planets.push({ id: 2, group: p2G, mesh: p2Mesh, extras: p2MoonsPivot, basePos: p2G.position.clone() })

    // Planet 3: Tu forma de ser (Colorful iridescent + orbiting crystals)
    const p3G = new THREE.Group()
    p3G.position.set(1.65, 1.85, -1.1)
    const p3Mesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.52, 28, 28)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: '#c98cf2',
          emissive: '#8d55c4',
          emissiveIntensity: 0.45,
          roughness: 0.22,
          clearcoat: 0.9,
        }),
      ),
    )
    p3Mesh.userData = { planetId: 3 }
    const p3CrystalPivot = new THREE.Group()
    ;['#ffcf87', '#86e2d5', '#f598b4'].forEach((col, i) => {
      const ang = (i / 3) * Math.PI * 2
      const shard = new THREE.Mesh(
        trackGeo(new THREE.OctahedronGeometry(0.11, 0)),
        trackMat(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4 })),
      )
      shard.position.set(Math.cos(ang) * 0.82, Math.sin(ang * 2) * 0.18, Math.sin(ang) * 0.82)
      p3CrystalPivot.add(shard)
    })
    p3G.add(p3Mesh, p3CrystalPivot)
    planetsGroup.add(p3G)
    interactiveMeshes.push(p3Mesh)
    planets.push({ id: 3, group: p3G, mesh: p3Mesh, extras: p3CrystalPivot, basePos: p3G.position.clone() })

    // Planet 4: Tu corazón (Warm rose-champagne + glowing beacons on surface)
    const p4G = new THREE.Group()
    p4G.position.set(3.1, 0.72, 0.25)
    const p4Mesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.54, 28, 28)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#e89aaa',
          emissive: '#b54f68',
          emissiveIntensity: 0.45,
          roughness: 0.35,
        }),
      ),
    )
    p4Mesh.userData = { planetId: 4 }
    p4G.add(p4Mesh)
    for (let i = 0; i < 6; i++) {
      const phi = (i / 6) * Math.PI * 2
      const dot = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.05, 8, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#fff3cc' })),
      )
      dot.position.set(Math.cos(phi) * 0.55, Math.sin(phi * 1.5) * 0.26, Math.sin(phi) * 0.55)
      p4Mesh.add(dot)
    }
    planetsGroup.add(p4G)
    interactiveMeshes.push(p4Mesh)
    planets.push({ id: 4, group: p4G, mesh: p4Mesh, basePos: p4G.position.clone() })

    // Planet 5: Lo que eres para mí (Bright larger radiant central planet)
    const p5G = new THREE.Group()
    p5G.position.set(0, 0.95, 0.55)
    const p5Mesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.76, 32, 32)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: '#fff1d0',
          emissive: '#ffcf7d',
          emissiveIntensity: 0.95,
          roughness: 0.2,
        }),
      ),
    )
    p5Mesh.userData = { planetId: 5 }
    const p5Halo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffdf9a',
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    p5Halo.scale.set(3.2, 3.2, 1)
    p5G.add(p5Mesh, p5Halo)
    planetsGroup.add(p5G)
    interactiveMeshes.push(p5Mesh)
    planets.push({ id: 5, group: p5G, mesh: p5Mesh, basePos: p5G.position.clone() })

    // === 4. HEART CONSTELLATION & SHOOTING STAR ===
    const constellationGroup = new THREE.Group()
    constellationGroup.visible = false
    scene.add(constellationGroup)

    const heartPts: Array<[number, number, number]> = [
      [0, 0.15, 0],
      [-0.9, 0.85, 0],
      [-1.65, 1.7, 0],
      [-1.0, 2.5, 0],
      [0, 1.95, 0],
      [1.0, 2.5, 0],
      [1.65, 1.7, 0],
      [0.9, 0.85, 0],
    ]
    const constStars = heartPts.map(([hx, hy, hz], idx) => {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#ffe8b8',
          emissive: '#ffbe60',
          emissiveIntensity: 0.7,
        }),
      )
      const star = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.13, 0)), mat)
      star.position.set(hx, hy, hz)
      star.userData = { constellationStar: true, idx }
      constellationGroup.add(star)
      interactiveMeshes.push(star)
      return { mesh: star, mat }
    })

    const closedHeart = [...heartPts, heartPts[0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))
    const constLineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(closedHeart))
    const constLine = new THREE.Line(
      constLineGeo,
      trackMat(new THREE.LineBasicMaterial({ color: '#ffe099', transparent: true, opacity: 0.95 })),
    )
    constLineGeo.setDrawRange(0, 0)
    constellationGroup.add(constLine)

    // Shooting star
    const meteorGroup = new THREE.Group()
    meteorGroup.visible = false
    const meteorHead = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 14, 14)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#fff8e0' })),
    )
    const meteorTail = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.1, 1.8, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffcf7d', transparent: true, opacity: 0.7 })),
    )
    meteorTail.rotation.z = Math.PI / 2
    meteorTail.position.x = -0.95
    meteorGroup.add(meteorHead, meteorTail)
    scene.add(meteorGroup)

    // Raycaster
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(interactiveMeshes, false)
      if (hits.length === 0) return
      const d = hits[0].object.userData
      if (typeof d?.planetId === 'number' && stateRef.current.mode === 'planets') {
        callbacksRef.current.onSelectPlanet(d.planetId)
      } else if (d?.constellationStar && stateRef.current.mode === 'constellation') {
        callbacksRef.current.onTapConstellationStar()
      }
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
        camera.fov = aspect < 0.85 ? 58 : 48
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
      const { mode: curMode, activePlanetId: curPid, constellationNodesLit: cLit } = stateRef.current
      const portraitZ = camera.aspect < 0.85 ? 1.8 : 0

      // Open observatory shutters smoothly after intro
      const targetOpen = curMode === 'intro' ? 0.0 : 1.0
      shutterL.position.x += (-targetOpen * 7.5 - shutterL.position.x) * 0.055
      shutterR.position.x += (targetOpen * 7.5 - shutterR.position.x) * 0.055

      galaxyPoints.rotation.y += dt * 0.03

      const showPlanets = curMode === 'intro' || curMode === 'planets' || curMode === 'letter'
      planetsGroup.visible = showPlanets
      constellationGroup.visible = curMode === 'constellation' || curMode === 'shootingStar' || curMode === 'letter'
      meteorGroup.visible = curMode === 'shootingStar'

      planets.forEach((pl) => {
        pl.mesh.rotation.y += dt * 0.45
        if (pl.extras) pl.extras.rotation.y += dt * 0.85
        pl.group.position.y = pl.basePos.y + Math.sin(elapsed * 1.1 + pl.id) * 0.08
      })

      if (curMode === 'constellation' || curMode === 'shootingStar' || curMode === 'letter') {
        const clamped = curMode === 'constellation' ? Math.min(cLit, heartPts.length) : heartPts.length
        constLineGeo.setDrawRange(0, clamped >= heartPts.length ? closedHeart.length : clamped)
        constStars.forEach((st, idx) => {
          st.mat.emissiveIntensity = idx < clamped ? 1.65 : 0.65 + Math.sin(elapsed * 3 + idx) * 0.25
          st.mesh.rotation.y = elapsed
        })
      }

      if (curMode === 'shootingStar') {
        const cycle = (elapsed * 0.45) % 1
        meteorGroup.position.set(-5.5 + cycle * 11, 3.6 - cycle * 1.9, -1.5)
        meteorGroup.rotation.z = -0.18
      }

      if (curMode === 'planets' && curPid !== null) {
        const targetPl = planets.find((x) => x.id === curPid)
        if (targetPl) {
          desiredCamPos.set(
            targetPl.basePos.x * 0.72,
            targetPl.basePos.y + 0.35,
            targetPl.basePos.z + 2.55 + portraitZ * 0.65,
          )
          desiredLook.copy(targetPl.basePos)
        }
      } else if (curMode === 'constellation' || curMode === 'shootingStar') {
        desiredCamPos.set(Math.sin(elapsed * 0.15) * 0.3, 1.35, 5.2 + portraitZ)
        desiredLook.set(0, 1.35, 0)
      } else {
        desiredCamPos.set(Math.sin(elapsed * 0.16) * 0.5, 2.0, 7.3 + portraitZ)
        desiredLook.set(0, 1.1, 0)
      }

      camera.position.lerp(desiredCamPos, 0.05)
      lookTarget.lerp(desiredLook, 0.055)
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
      <div className="flex h-full w-full items-center justify-center bg-[#060814] text-center text-[#FFF8F0]">
        <p className="font-display text-lg">Un universo con tu nombre ✨</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Planetario 3D con cúpula astronómica, cinco planetas y constelación"
    />
  )
}
