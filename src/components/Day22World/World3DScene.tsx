import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_22_ATLAS_DATA, type Day22DestId } from '../../data/day22Destinations'
import {
  WebGLStageShell,
  createRadialGlowTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

export type WorldSceneMode = 'intro' | 'atlas' | 'letter'

interface World3DSceneProps {
  mode: WorldSceneMode
  visitedDestIds: string[]
  favoriteDestIds: string[]
  focusedDestId: Day22DestId | null
  onSelectDestPin: (id: Day22DestId) => void
}

function drawWorldContinents(ctx: CanvasRenderingContext2D, W: number, H: number, darkMode: boolean) {
  const landFill = darkMode ? '#2b3854' : '#c8a982'
  const landStroke = darkMode ? '#8a7352' : '#8d6546'

  // Helper mapping (lon [-180..180], lat [90..-90]) -> canvas (x, y)
  const pt = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * W,
    ((90 - lat) / 180) * H,
  ]

  const poly = (coords: Array<[number, number]>) => {
    ctx.beginPath()
    coords.forEach(([lon, lat], idx) => {
      const [x, y] = pt(lon, lat)
      if (idx === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  ctx.fillStyle = landFill
  ctx.strokeStyle = landStroke
  ctx.lineWidth = 2

  // North & Central America
  poly([
    [-166, 65], [-135, 70], [-95, 72], [-56, 52], [-72, 41],
    [-81, 26], [-96, 19], [-83, 9], [-105, 19], [-116, 32],
    [-125, 48], [-150, 60],
  ])
  // Cuba / Caribbean hint
  poly([[-84, 22], [-74, 20], [-74, 18], [-82, 20]])
  // South America
  poly([
    [-80, 10], [-62, 11], [-35, -6], [-40, -22], [-54, -34],
    [-67, -54], [-75, -52], [-71, -18], [-81, -5],
  ])
  // Iceland
  poly([[-24, 66], [-14, 66], [-15, 63], [-23, 64]])
  // Europe
  poly([
    [-10, 36], [-9, 43], [-2, 44], [2, 51], [8, 58], [18, 70],
    [32, 68], [38, 45], [26, 39], [16, 38], [6, 43],
  ])
  // Africa
  poly([
    [-17, 15], [-6, 35], [11, 37], [32, 31], [43, 12], [51, 12],
    [40, -12], [28, -33], [17, -34], [12, -16], [8, 4], [-8, 5],
  ])
  // Asia + Middle East + India + SE Asia
  poly([
    [27, 41], [42, 42], [54, 25], [60, 22], [72, 20], [78, 8],
    [88, 22], [100, 14], [104, 2], [109, 12], [108, 22], [122, 31],
    [130, 42], [142, 54], [170, 66], [120, 72], [65, 70], [36, 62],
  ])
  // Indonesia / Bali chain
  poly([[96, 5], [118, -8], [128, -7], [105, -6]])
  // Australia
  poly([[114, -22], [130, -12], [142, -11], [153, -28], [146, -38], [128, -33], [115, -34]])
}

function createEarthGlobeTexture(): THREE.CanvasTexture {
  const W = 1024
  const H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const ocean = ctx.createLinearGradient(0, 0, 0, H)
  ocean.addColorStop(0, '#1e4268')
  ocean.addColorStop(0.5, '#193b60')
  ocean.addColorStop(1, '#122947')
  ctx.fillStyle = ocean
  ctx.fillRect(0, 0, W, H)

  drawWorldContinents(ctx, W, H, false)

  // Soft swirling cloud wisps
  ctx.fillStyle = 'rgba(255, 252, 245, 0.14)'
  for (let i = 0; i < 24; i++) {
    ctx.beginPath()
    ctx.ellipse((i * 137) % W, 65 + ((i * 71) % (H - 130)), 68, 12, 0.15, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createCartographicAtlasTexture(darkNight: boolean): THREE.CanvasTexture {
  const W = 1024
  const H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!

  const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.56)
  if (darkNight) {
    bg.addColorStop(0, '#162038')
    bg.addColorStop(1, '#0b1020')
  } else {
    bg.addColorStop(0, '#fbf2e0')
    bg.addColorStop(1, '#e7d0af')
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Graticule grid
  ctx.strokeStyle = darkNight ? 'rgba(225, 185, 114, 0.14)' : 'rgba(130, 92, 56, 0.18)'
  ctx.lineWidth = 1
  for (let x = W / 12; x < W; x += W / 12) {
    ctx.beginPath()
    ctx.moveTo(x, 12)
    ctx.lineTo(x, H - 12)
    ctx.stroke()
  }
  for (let y = H / 6; y < H; y += H / 6) {
    ctx.beginPath()
    ctx.moveTo(12, y)
    ctx.lineTo(W - 12, y)
    ctx.stroke()
  }

  drawWorldContinents(ctx, W, H, darkNight)

  ctx.strokeStyle = '#c59956'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, W - 20, H - 20)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function latLonToSphere(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  const x = -radius * Math.sin(phi) * Math.cos(theta)
  const y = radius * Math.cos(phi)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  return new THREE.Vector3(x, y, z)
}

function latLonToAtlasXZ(lat: number, lon: number, mapW: number, mapH: number): [number, number] {
  const x = (lon / 180) * (mapW * 0.5)
  const z = -(lat / 90) * (mapH * 0.5)
  return [x, z]
}

export function World3DScene(props: World3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Globo terráqueo 3D y atlas mundial interactivo con diez destinos"
      fallbackTitle={DAY_22_ATLAS_DATA.title}
      fallbackBody="Explora cada uno de los diez destinos en el atlas para vivir su experiencia."
      bgClass="bg-[#0b1020]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#0b1020')
        scene.fog = new THREE.FogExp2('#0b1020', 0.025)

        camera.position.set(0, 0.9, 4.4)
        const lookAtTarget = new THREE.Vector3(0, 0, 0)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 246, 208, 1)', 'rgba(232, 182, 108, 0.45)'))
        const woodTex = track(createWoodGrainTexture('#4e2e20', '#2c180f'))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#ddb66d', roughness: 0.22, metalness: 0.88, envMapIntensity: 1.4 }),
        )

        scene.add(new THREE.HemisphereLight('#ffe9cf', '#2a3658', 1.05))
        const sunKey = new THREE.DirectionalLight('#fff2da', 1.55)
        sunKey.position.set(3.5, 4.2, 4.0)
        scene.add(sunKey)

        // Deep Space Starfield
        const starGeo = track(new THREE.BufferGeometry())
        const starCount = 260
        const starPos = new Float32Array(starCount * 3)
        for (let i = 0; i < starCount; i++) {
          starPos[i * 3] = (Math.random() - 0.5) * 26
          starPos[i * 3 + 1] = (Math.random() - 0.5) * 18
          starPos[i * 3 + 2] = -4 - Math.random() * 14
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
        scene.add(
          new THREE.Points(
            starGeo,
            track(new THREE.PointsMaterial({ color: '#f5e8cc', size: 0.11, map: glowTex, transparent: true, opacity: 0.82, depthWrite: false })),
          ),
        )

        // 1. INTRO CINEMATOGRAPHIC 3D EARTH GLOBE
        const globeGroup = new THREE.Group()
        const earthMesh = new THREE.Mesh(
          track(new THREE.SphereGeometry(1.18, 48, 36)),
          track(new THREE.MeshStandardMaterial({ map: track(createEarthGlobeTexture()), roughness: 0.48, metalness: 0.08 })),
        )
        globeGroup.add(earthMesh)

        const atmoGlow = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#8cc2ff',
              transparent: true,
              opacity: 0.45,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        atmoGlow.scale.set(3.2, 3.2, 1)
        globeGroup.add(atmoGlow)

        // 10 glowing golden lights on exact lat/lon positions on the spinning globe
        const beaconMat = track(new THREE.MeshBasicMaterial({ color: '#ffe59c' }))
        const beaconGeo = track(new THREE.SphereGeometry(0.032, 10, 10))
        DAY_22_ATLAS_DATA.destinations.forEach((d) => {
          const b = new THREE.Mesh(beaconGeo, beaconMat)
          b.position.copy(latLonToSphere(d.lat, d.lon, 1.2))
          const halo = new THREE.Sprite(
            track(new THREE.SpriteMaterial({ map: glowTex, color: '#ffcf76', transparent: true, opacity: 0.82, blending: THREE.AdditiveBlending })),
          )
          halo.scale.set(0.22, 0.22, 1)
          b.add(halo)
          earthMesh.add(b)
        })
        scene.add(globeGroup)

        // 2. LUXURY CARTOGRAPHIC WORLD ATLAS GROUP (for 'atlas' and 'letter' modes)
        const atlasGroup = new THREE.Group()
        const mapW = 4.6
        const mapH = 2.3
        const walnutMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48 }))

        const atlasBase = new THREE.Mesh(track(new THREE.BoxGeometry(mapW + 0.34, 0.14, mapH + 0.34)), walnutMat)
        atlasBase.position.y = -0.08
        const atlasRim = new THREE.Mesh(track(new THREE.BoxGeometry(mapW + 0.16, 0.04, mapH + 0.16)), brassMat)
        atlasRim.position.y = -0.015
        atlasGroup.add(atlasBase, atlasRim)

        const lightAtlasTex = track(createCartographicAtlasTexture(false))
        const darkAtlasTex = track(createCartographicAtlasTexture(true))
        const atlasSurfaceMat = track(new THREE.MeshStandardMaterial({ map: lightAtlasTex, roughness: 0.65 }))
        const atlasSurface = new THREE.Mesh(track(new THREE.PlaneGeometry(mapW, mapH)), atlasSurfaceMat)
        atlasSurface.rotation.x = -Math.PI / 2
        atlasSurface.position.y = 0.01
        atlasGroup.add(atlasSurface)

        // Golden curved flight arcs connecting all 10 destinations in sequence
        const routePts: THREE.Vector3[] = []
        DAY_22_ATLAS_DATA.destinations.forEach((dest, i) => {
          const [ax, az] = latLonToAtlasXZ(dest.lat, dest.lon, mapW, mapH)
          routePts.push(new THREE.Vector3(ax, 0.04, az))
          if (i < DAY_22_ATLAS_DATA.destinations.length - 1) {
            const nxt = DAY_22_ATLAS_DATA.destinations[i + 1]
            const [nx, nz] = latLonToAtlasXZ(nxt.lat, nxt.lon, mapW, mapH)
            routePts.push(new THREE.Vector3((ax + nx) / 2, 0.16, (az + nz) / 2))
          }
        })
        const routeCurve = new THREE.CatmullRomCurve3(routePts)
        const routeMat = track(new THREE.MeshBasicMaterial({ color: '#c88c42', transparent: true, opacity: 0.62 }))
        const routeLine = new THREE.Mesh(track(new THREE.TubeGeometry(routeCurve, 96, 0.009, 6, false)), routeMat)
        atlasGroup.add(routeLine)

        // 10 Interactive Map Pins positioned at true geographic locations
        const pinControllers: Array<{
          id: Day22DestId
          pos: THREE.Vector3
          group: THREE.Group
          headMat: THREE.MeshStandardMaterial
          halo: THREE.Sprite
        }> = []
        const clickablePins: THREE.Object3D[] = []

        DAY_22_ATLAS_DATA.destinations.forEach((dest) => {
          const [px, pz] = latLonToAtlasXZ(dest.lat, dest.lon, mapW, mapH)
          const pg = new THREE.Group()
          pg.position.set(px, 0.01, pz)

          const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.011, 0.005, 0.16, 8)), brassMat)
          stem.position.y = 0.08
          const headMat = track(
            new THREE.MeshStandardMaterial({
              color: '#9b2446',
              emissive: '#6e1630',
              emissiveIntensity: 0.45,
              roughness: 0.24,
              metalness: 0.35,
            }),
          )
          const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 16, 14)), headMat)
          head.position.y = 0.19
          head.userData.destId = dest.id

          const baseRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.075, 0.01, 8, 18)), brassMat)
          baseRing.rotation.x = Math.PI / 2
          baseRing.position.y = 0.006

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: '#ffe29f',
                transparent: true,
                opacity: 0.4,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.position.y = 0.19
          halo.scale.set(0.36, 0.36, 1)

          pg.add(stem, head, baseRing, halo)
          atlasGroup.add(pg)
          pinControllers.push({ id: dest.id, pos: new THREE.Vector3(px, 0.12, pz), group: pg, headMat, halo })
          clickablePins.push(head)
        })

        scene.add(atlasGroup)

        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          if (propsRef.current.mode !== 'atlas') return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(clickablePins, false)
          if (hits.length > 0) {
            const id = hits[0].object.userData.destId as Day22DestId | undefined
            if (id) propsRef.current.onSelectDestPin(id)
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { mode, visitedDestIds, favoriteDestIds, focusedDestId } = propsRef.current
            const portrait = isPortrait()
            const visited = new Set(visitedDestIds)
            const favs = new Set(favoriteDestIds)

            globeGroup.visible = mode === 'intro'
            atlasGroup.visible = mode !== 'intro'

            if (mode === 'intro') {
              earthMesh.rotation.y = elapsed * 0.22
              desiredCam.set(Math.sin(elapsed * 0.15) * 0.2, 0.25, portrait ? 4.35 : 3.45)
              desiredLook.set(0, 0, 0)
            } else if (mode === 'letter') {
              atlasSurfaceMat.map = darkAtlasTex
              atlasSurfaceMat.needsUpdate = true
              routeMat.opacity = 0.88
              pinControllers.forEach((p, idx) => {
                p.headMat.color.set('#ffe499')
                p.headMat.emissive.set('#ffb84d')
                p.headMat.emissiveIntensity = 1.65 + Math.sin(elapsed * 2.5 + idx) * 0.35
                p.halo.material.opacity = 0.85
                p.group.scale.setScalar(1.1)
              })
              desiredCam.set(Math.sin(elapsed * 0.15) * 0.25, portrait ? 3.2 : 2.55, portrait ? 2.85 : 2.1)
              desiredLook.set(0, 0, 0)
            } else {
              atlasSurfaceMat.map = lightAtlasTex
              atlasSurfaceMat.needsUpdate = true
              routeMat.opacity = 0.45

              pinControllers.forEach((p, idx) => {
                const isVis = visited.has(p.id)
                const isFav = favs.has(p.id)
                const isFoc = focusedDestId === p.id
                if (isFav) {
                  p.headMat.color.set('#d94670')
                  p.headMat.emissive.set('#b8234e')
                } else if (isVis) {
                  p.headMat.color.set('#f4c76b')
                  p.headMat.emissive.set('#d69332')
                } else {
                  p.headMat.color.set('#8f2342')
                  p.headMat.emissive.set('#4a1021')
                }
                p.headMat.emissiveIntensity = isFoc ? 2.1 : isVis ? 1.15 : 0.45 + Math.sin(elapsed * 2.2 + idx) * 0.2
                p.halo.material.opacity = isFoc ? 0.95 : isVis ? 0.55 : 0.28
                const sc = isFoc ? 1.45 : isVis ? 1.12 : 1.0
                p.group.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14)
              })

              if (focusedDestId) {
                const foc = pinControllers.find((p) => p.id === focusedDestId)
                if (foc) {
                  desiredCam.set(foc.pos.x * 0.72, portrait ? 1.95 : 1.55, foc.pos.z + (portrait ? 1.85 : 1.35))
                  desiredLook.set(foc.pos.x, 0.05, foc.pos.z)
                }
              } else {
                desiredCam.set(Math.sin(elapsed * 0.14) * 0.18, portrait ? 3.35 : 2.65, portrait ? 2.85 : 2.1)
                desiredLook.set(0, 0, 0.04)
              }
            }

            camera.position.lerp(desiredCam, 0.065)
            lookAtTarget.lerp(desiredLook, 0.065)
            camera.lookAt(lookAtTarget)
          },
        }
      }}
    />
  )
}
