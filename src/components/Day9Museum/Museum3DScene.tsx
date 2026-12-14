import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { MUSEUM_EXHIBITS } from '../../data/day9Museum'
import { MUSEUM_PHOTOS, type MuseumPhotoKey } from '../../data/museumPhotos'

export type MuseumCameraMode = 'intro' | 'gallery' | 'exhibit' | 'finale'

interface Museum3DSceneProps {
  mode: MuseumCameraMode
  activeExhibitId: number | null
  visitedIds: number[]
  onSelectExhibit: (exhibitId: number) => void
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  g.addColorStop(0, 'rgba(255, 246, 224, 1)')
  g.addColorStop(0.35, 'rgba(232, 198, 134, 0.55)')
  g.addColorStop(1, 'rgba(232, 198, 134, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createConeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, 'rgba(255, 236, 194, 0.34)')
  g.addColorStop(0.55, 'rgba(244, 212, 152, 0.1)')
  g.addColorStop(1, 'rgba(244, 212, 152, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createMarbleFloorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#efe6d8'
  ctx.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 36; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(182, 150, 96, 0.18)' : 'rgba(160, 145, 128, 0.14)'
    ctx.lineWidth = 0.9 + Math.random() * 1.4
    ctx.beginPath()
    let x = Math.random() * 512
    ctx.moveTo(x, 0)
    for (let s = 1; s <= 7; s++) {
      x += (Math.random() - 0.5) * 65
      ctx.lineTo(x, (s / 7) * 512)
    }
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  return tex
}

function createPlaceholderFrameTexture(photoKey: MuseumPhotoKey, title: string): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const ctx = c.getContext('2d')!

  const bg = ctx.createLinearGradient(0, 0, 512, 384)
  bg.addColorStop(0, '#fbf6ec')
  bg.addColorStop(1, '#ede1ce')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 384)

  ctx.strokeStyle = '#c5a059'
  ctx.lineWidth = 3
  ctx.strokeRect(20, 20, 472, 344)

  ctx.strokeStyle = 'rgba(121, 45, 71, 0.25)'
  ctx.lineWidth = 1.2
  ctx.setLineDash([5, 5])
  ctx.strokeRect(32, 32, 448, 320)
  ctx.setLineDash([])

  // Minimalist tulip silhouette
  ctx.strokeStyle = '#6f8772'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(256, 206)
  ctx.lineTo(256, 152)
  ctx.stroke()
  ctx.fillStyle = '#c88c99'
  ctx.beginPath()
  ctx.moveTo(256, 122)
  ctx.quadraticCurveTo(234, 140, 244, 156)
  ctx.lineTo(268, 156)
  ctx.quadraticCurveTo(278, 140, 256, 122)
  ctx.fill()

  ctx.fillStyle = '#8b6830'
  ctx.font = 'bold 18px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(photoKey.toUpperCase(), 256, 240)

  ctx.fillStyle = '#4e3139'
  ctx.font = 'italic 20px Georgia, serif'
  ctx.fillText(title.slice(0, 36), 256, 274)

  ctx.fillStyle = '#8a7365'
  ctx.font = '15px sans-serif'
  ctx.fillText('Espacio reservado para nuestra fotografía', 256, 308)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace

  const slot = MUSEUM_PHOTOS[photoKey]
  if (slot.url) {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      ctx.fillStyle = '#f8f2e6'
      ctx.fillRect(0, 0, 512, 384)
      const pad = 16
      const maxW = 512 - pad * 2
      const maxH = 384 - pad * 2
      const scale = Math.min(maxW / img.width, maxH / img.height)
      const drawW = img.width * scale
      const drawH = img.height * scale
      ctx.drawImage(img, (512 - drawW) / 2, (384 - drawH) / 2, drawW, drawH)
      tex.needsUpdate = true
    }
    img.src = slot.url
  }

  return tex
}

export function Museum3DScene({
  mode,
  activeExhibitId,
  visitedIds,
  onSelectExhibit,
}: Museum3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({ mode, activeExhibitId, visitedIds })
  const onSelectRef = useRef(onSelectExhibit)

  useEffect(() => {
    stateRef.current = { mode, activeExhibitId, visitedIds }
    onSelectRef.current = onSelectExhibit
  }, [mode, activeExhibitId, visitedIds, onSelectExhibit])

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
      renderer.toneMappingExposure = 1.06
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
    scene.background = new THREE.Color('#efe4d2')
    scene.fog = new THREE.FogExp2('#efe4d2', 0.022)

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      45,
    )
    camera.position.set(0, 2.3, 6.2)
    const lookTarget = new THREE.Vector3(0, 1.8, -2.5)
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

    const glowTex = trackTex(createSoftGlowTexture())
    const coneTex = trackTex(createConeTexture())
    const marbleTex = trackTex(createMarbleFloorTexture())

    // === WARM GALLERY LIGHTING ===
    scene.add(new THREE.AmbientLight('#fff4e3', 1.12))
    scene.add(new THREE.HemisphereLight('#fff8ec', '#c5ae8d', 0.9))

    const centerSunLight = new THREE.DirectionalLight('#ffe4b8', 1.25)
    centerSunLight.position.set(2.5, 7.5, 4.5)
    centerSunLight.castShadow = true
    centerSunLight.shadow.mapSize.set(1024, 1024)
    scene.add(centerSunLight)

    // === ARCHITECTURE: SEMI-CIRCULAR IVORY GALLERY WITH POLISHED MARBLE FLOOR ===
    const floor = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(13, 64)),
      trackMat(new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.24, metalness: 0.14 })),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: '#c89f56', roughness: 0.28, metalness: 0.82 }))
    const floorRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(4.2, 4.3, 64)), brassMat)
    floorRing.rotation.x = -Math.PI / 2
    floorRing.position.y = 0.008
    scene.add(floorRing)

    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#f6ede0', roughness: 0.86, side: THREE.BackSide }),
    )
    const rotundaWall = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(8.8, 8.8, 5.4, 48, 1, true)),
      wallMat,
    )
    rotundaWall.position.y = 2.7
    scene.add(rotundaWall)

    const trimBeigeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e2d2ba', roughness: 0.65 }))
    const wainscotRing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(8.68, 8.68, 1.0, 48, 1, true)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#e7d8c2', roughness: 0.72, side: THREE.BackSide })),
    )
    wainscotRing.position.y = 0.5
    scene.add(wainscotRing)

    // Center floral sculpture pedestal (tulip arrangement)
    const centerPedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.52, 1.05, 28)), trimBeigeMat)
    centerPedestal.position.set(0, 0.525, 0)
    centerPedestal.castShadow = true
    centerPedestal.receiveShadow = true
    const vaseBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.13, 0.34, 24)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#fffbf4', roughness: 0.32 })),
    )
    vaseBody.position.set(0, 1.22, 0)
    scene.add(centerPedestal, vaseBody)

    // Sculpted 3D tulips in center pedestal (NO roses!)
    const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: '#4d6f56', roughness: 0.65 }))
    const tulipColors = ['#d87a8c', '#f3dcd6', '#e498a5', '#f2e4cb', '#c96277']
    tulipColors.forEach((col, idx) => {
      const ang = (idx / tulipColors.length) * Math.PI * 2
      const sx = Math.cos(ang) * 0.08
      const sz = Math.sin(ang) * 0.08
      const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.011, 0.013, 0.3, 8)), stemMat)
      stem.position.set(sx * 0.7, 1.48, sz * 0.7)
      stem.rotation.z = -sx * 2.1
      stem.rotation.x = sz * 2.1
      const cup = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.068, 14, 14)),
        trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 })),
      )
      cup.scale.set(0.85, 1.35, 0.85)
      cup.position.set(sx * 1.45, 1.63, sz * 1.45)
      scene.add(stem, cup)
    })

    // === 6 EXHIBITION STATIONS ALONG CURVED MUSEUM ARC ===
    interface StationNode {
      id: number
      radius: number
      angle: number
      camPos: THREE.Vector3
      lookPos: THREE.Vector3
      beaconMat: THREE.MeshStandardMaterial
      spotLight: THREE.SpotLight
      coneMat: THREE.MeshBasicMaterial
      hitMeshes: THREE.Object3D[]
    }

    const stations: StationNode[] = []
    const interactiveMeshes: THREE.Object3D[] = []
    const galleryRadius = 7.65

    MUSEUM_EXHIBITS.forEach((exhibit, idx) => {
      // Spread 7 exhibitions across back crescent (-1.40 rad to +1.40 rad around -Z)
      const t = idx / (MUSEUM_EXHIBITS.length - 1)
      const angle = THREE.MathUtils.lerp(-1.4, 1.4, t)
      const exX = Math.sin(angle) * galleryRadius
      const exZ = -Math.cos(angle) * galleryRadius

      const stationGroup = new THREE.Group()
      stationGroup.position.set(exX, 0, exZ)
      stationGroup.lookAt(0, 0, 0)
      scene.add(stationGroup)

      // Architectural pilaster backing & wooden museum bench/ledge
      const pilaster = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.65, 4.6, 0.14)), trimBeigeMat)
      pilaster.position.set(0, 2.3, -0.35)
      pilaster.receiveShadow = true
      stationGroup.add(pilaster)

      // Frames: Exhibit 5 has 2 side-by-side framed spaces; others have 1 centered frame
      const frameOffsets = exhibit.photoKeys.length > 1 ? [-0.74, 0.74] : [0]
      const frameW = exhibit.photoKeys.length > 1 ? 1.24 : 1.78
      const frameH = exhibit.photoKeys.length > 1 ? 0.96 : 1.3

      const hitMeshes: THREE.Object3D[] = []

      exhibit.photoKeys.forEach((photoKey, pIdx) => {
        const fx = frameOffsets[pIdx]
        const outerFrame = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(frameW + 0.14, frameH + 0.14, 0.1)),
          brassMat,
        )
        outerFrame.position.set(fx, 2.15, -0.22)
        outerFrame.castShadow = true
        outerFrame.userData = { exhibitId: exhibit.id }

        const matBoard = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(frameW, frameH, 0.04)),
          trackMat(new THREE.MeshStandardMaterial({ color: '#fdf8ee', roughness: 0.8 })),
        )
        matBoard.position.set(fx, 2.15, -0.17)
        matBoard.userData = { exhibitId: exhibit.id }

        const photoTex = trackTex(createPlaceholderFrameTexture(photoKey, exhibit.title))
        const artPlane = new THREE.Mesh(
          trackGeo(new THREE.PlaneGeometry(frameW - 0.12, frameH - 0.12)),
          trackMat(new THREE.MeshBasicMaterial({ map: photoTex })),
        )
        artPlane.position.set(fx, 2.15, -0.145)
        artPlane.userData = { exhibitId: exhibit.id }

        stationGroup.add(outerFrame, matBoard, artPlane)
        hitMeshes.push(outerFrame, matBoard, artPlane)
        interactiveMeshes.push(outerFrame, matBoard, artPlane)
      })

      // Interactive brass plaque & glowing status beacon below frame
      const plaque = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.16, 0.05)), brassMat)
      plaque.position.set(0, 1.25, -0.23)
      plaque.userData = { exhibitId: exhibit.id }
      stationGroup.add(plaque)
      interactiveMeshes.push(plaque)

      const beaconMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: '#f2ce85',
          emissive: '#d6a44e',
          emissiveIntensity: 0.7,
          roughness: 0.25,
        }),
      )
      const beaconOrb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 16, 16)), beaconMat)
      beaconOrb.position.set(0, 1.04, -0.15)
      beaconOrb.userData = { exhibitId: exhibit.id }
      stationGroup.add(beaconOrb)
      interactiveMeshes.push(beaconOrb)

      // Overhead brass track spotlight + volumetric cone
      const lampHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.22, 16)), brassMat)
      lampHead.position.set(0, 3.85, 0.72)
      lampHead.rotation.x = 0.65
      stationGroup.add(lampHead)

      const coneMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: coneTex,
          color: '#ffdf9e',
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.1, 2.6, 24, 1, true)), coneMat)
      cone.position.set(0, 2.7, 0.15)
      cone.rotation.x = -0.35
      stationGroup.add(cone)

      const spotLight = new THREE.SpotLight('#ffdfb0', 2.6, 9, Math.PI / 4, 0.5, 1.2)
      spotLight.position.set(
        Math.sin(angle) * (galleryRadius - 1.4),
        3.9,
        -Math.cos(angle) * (galleryRadius - 1.4),
      )
      spotLight.target.position.set(exX, 2.1, exZ)
      scene.add(spotLight, spotLight.target)

      // Camera view coordinates looking squarely at this station
      const camDist = galleryRadius - 3.05
      const camPos = new THREE.Vector3(Math.sin(angle) * camDist, 2.02, -Math.cos(angle) * camDist)
      const lookPos = new THREE.Vector3(exX, 1.98, exZ)

      stations.push({
        id: exhibit.id,
        radius: galleryRadius,
        angle,
        camPos,
        lookPos,
        beaconMat,
        spotLight,
        coneMat,
        hitMeshes,
      })
    })

    // Subtle warm drifting golden museum motes
    const moteCount = 65
    const moteGeo = trackGeo(new THREE.BufferGeometry())
    const motePos = new Float32Array(moteCount * 3)
    const moteSeeds: Array<{ x: number; y: number; z: number; sp: number; ph: number }> = []
    for (let i = 0; i < moteCount; i++) {
      const m = {
        x: (Math.random() - 0.5) * 12,
        y: 0.6 + Math.random() * 3.8,
        z: -6.5 + Math.random() * 8.5,
        sp: 0.12 + Math.random() * 0.18,
        ph: Math.random() * Math.PI * 2,
      }
      moteSeeds.push(m)
      motePos[i * 3] = m.x
      motePos[i * 3 + 1] = m.y
      motePos[i * 3 + 2] = m.z
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3))
    scene.add(
      new THREE.Points(
        moteGeo,
        trackMat(
          new THREE.PointsMaterial({
            map: glowTex,
            color: '#f2cc84',
            size: 0.085,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      ),
    )

    // === RAYCASTER CLICK/TAP TO SELECT EXHIBITS DIRECTLY IN 3D ===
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
      if (hits.length > 0) {
        const eid = hits[0].object.userData?.exhibitId
        if (typeof eid === 'number') {
          onSelectRef.current(eid)
        }
      }
    }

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
        camera.fov = aspect < 0.85 ? 56 : 46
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

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()
      const { mode: curMode, activeExhibitId: curId, visitedIds: curVisited } = stateRef.current
      const portraitZ = camera.aspect < 0.85 ? 1.15 : 0

      // Update station beacons & spotlight emphasis
      stations.forEach((st) => {
        const isActive = st.id === curId
        const isVisited = curVisited.includes(st.id)
        if (isActive) {
          st.beaconMat.color.set('#ffe4a3')
          st.beaconMat.emissive.set('#ffb854')
          st.beaconMat.emissiveIntensity = 1.4
          st.spotLight.intensity = 3.8
          st.coneMat.opacity = 0.42
        } else if (isVisited) {
          st.beaconMat.color.set('#80b58d')
          st.beaconMat.emissive.set('#4c875c')
          st.beaconMat.emissiveIntensity = 0.85
          st.spotLight.intensity = 2.6
          st.coneMat.opacity = 0.24
        } else {
          st.beaconMat.color.set('#f2ce85')
          st.beaconMat.emissive.set('#d6a44e')
          st.beaconMat.emissiveIntensity = 0.75 + Math.sin(elapsed * 2.5 + st.id) * 0.25
          st.spotLight.intensity = 2.4
          st.coneMat.opacity = 0.25
        }
      })

      // Update floating dust
      const attr = moteGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < moteCount; i++) {
        const m = moteSeeds[i]
        m.y += dt * m.sp
        if (m.y > 4.4) m.y = 0.6
        attr.setXYZ(i, m.x + Math.sin(elapsed * 0.6 + m.ph) * 0.08, m.y, m.z)
      }
      attr.needsUpdate = true

      // Smooth cinematic camera per state
      const driftX = Math.sin(elapsed * 0.22) * 0.16
      const driftY = Math.cos(elapsed * 0.18) * 0.05

      if (curMode === 'intro') {
        desiredCamPos.set(Math.sin(elapsed * 0.12) * 0.9, 2.38 + driftY, 5.25 + portraitZ)
        desiredLook.set(0, 1.85, -3.5)
      } else if (curMode === 'exhibit' && curId !== null) {
        const targetSt = stations.find((s) => s.id === curId)
        if (targetSt) {
          desiredCamPos.copy(targetSt.camPos)
          // Slightly pull back on mobile so wide frames never clip
          if (portraitZ > 0) {
            desiredCamPos.multiplyScalar(0.78)
            desiredCamPos.y = 2.08
          }
          desiredLook.copy(targetSt.lookPos)
        }
      } else if (curMode === 'finale') {
        desiredCamPos.set(Math.sin(elapsed * 0.16) * 0.65, 2.85, 5.45 + portraitZ)
        desiredLook.set(0, 1.85, -2.5)
      } else {
        desiredCamPos.set(driftX * 1.4, 2.45 + driftY, 4.35 + portraitZ)
        desiredLook.set(0, 1.85, -3.8)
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
      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,#F6EDE0_0%,#DFD0BA_100%)] text-center text-vino">
        <p className="font-display text-lg">Museo de nosotros ♡</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Galería privada 3D del Museo de nosotros con seis exposiciones"
    />
  )
}
