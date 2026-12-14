import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  buildCrosswordCells,
  CROSSWORD_COLS,
  CROSSWORD_ROWS,
  type CrosswordCellMeta,
} from '../../data/day13Crossword'

interface Crossword3DSceneProps {
  solvedClueIds: number[]
  activeClueId: number | null
  allSolved: boolean
  onSelectClue: (id: number) => void
}

function createTileTexture(
  letter: string,
  revealed: boolean,
  isActive: boolean,
  allSolved: boolean,
  badge?: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!

  ctx.fillStyle = allSolved
    ? '#fff4d4'
    : revealed
      ? '#faf1de'
      : isActive
        ? '#f0dec2'
        : '#362328'
  ctx.fillRect(0, 0, 128, 128)

  ctx.strokeStyle = allSolved || revealed ? '#c89e52' : isActive ? '#e3b868' : '#734f57'
  ctx.lineWidth = 6
  ctx.strokeRect(4, 4, 120, 120)

  if (badge) {
    ctx.fillStyle = revealed || isActive ? '#792d47' : '#e6caa0'
    ctx.font = 'bold 24px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(badge, 12, 30)
  }

  if (revealed) {
    ctx.fillStyle = '#5e1a2d'
    ctx.font = 'bold 68px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter, 64, 70)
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
  g.addColorStop(0, 'rgba(255, 248, 224, 1)')
  g.addColorStop(0.35, 'rgba(232, 188, 110, 0.55)')
  g.addColorStop(1, 'rgba(232, 188, 110, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Crossword3DScene({
  solvedClueIds,
  activeClueId,
  allSolved,
  onSelectClue,
}: Crossword3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({ solvedClueIds, activeClueId, allSolved })
  const onSelectRef = useRef(onSelectClue)
  const refreshTilesRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    stateRef.current = { solvedClueIds, activeClueId, allSolved }
    onSelectRef.current = onSelectClue
    refreshTilesRef.current?.()
  }, [solvedClueIds, activeClueId, allSolved, onSelectClue])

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
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#221319')
    scene.fog = new THREE.FogExp2('#221319', 0.025)

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      50,
    )
    camera.position.set(0, 5.2, 5.6)
    camera.lookAt(0, 0.1, 0)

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

    // Warm puzzle study lighting
    scene.add(new THREE.AmbientLight('#ffe8cf', 0.95))
    const keyLight = new THREE.SpotLight('#ffd89c', 3.4, 18, Math.PI / 3, 0.5, 1.1)
    keyLight.position.set(2.5, 6.5, 3.8)
    keyLight.castShadow = true
    scene.add(keyLight)

    const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: '#3b211a', roughness: 0.55 }))
    const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: '#cfa55c', roughness: 0.25, metalness: 0.85 }))

    // Study mahogany desk & velvet framed crossword board
    const table = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18, 14)), woodMat)
    table.rotation.x = -Math.PI / 2
    table.position.y = -0.15
    table.receiveShadow = true
    scene.add(table)

    const boardGroup = new THREE.Group()
    scene.add(boardGroup)

    const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.2, 6.4)), goldMat)
    boardFrame.position.y = -0.05
    boardFrame.receiveShadow = true
    const boardInlay = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.32, 0.22, 6.12)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#24141a', roughness: 0.85 })),
    )
    boardInlay.position.y = -0.03
    boardGroup.add(boardFrame, boardInlay)

    // Build real 3D crossword cells
    const cells: CrosswordCellMeta[] = buildCrosswordCells()
    const cellSpacing = 0.41
    const tileGeo = trackGeo(new THREE.BoxGeometry(0.37, 0.14, 0.37))

    interface TileVisual {
      meta: CrosswordCellMeta
      mesh: THREE.Mesh
      topMat: THREE.MeshBasicMaterial
      lastKey: string
    }

    const tileVisuals: TileVisual[] = []
    const hitMeshes: THREE.Object3D[] = []

    cells.forEach((cell) => {
      const x = (cell.col - (CROSSWORD_COLS - 1) / 2) * cellSpacing
      const z = (cell.row - (CROSSWORD_ROWS - 1) / 2) * cellSpacing

      const badge = cell.startClueIds.length > 0 ? cell.startClueIds.join('/') : undefined
      const tex = createTileTexture(cell.letter, false, false, false, badge)
      textures.push(tex)

      const sideMat = trackMat(new THREE.MeshStandardMaterial({ color: '#7a523e', roughness: 0.5 }))
      const topMat = trackMat(new THREE.MeshBasicMaterial({ map: tex }))
      const mesh = new THREE.Mesh(tileGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat])
      mesh.position.set(x, 0.12, z)
      mesh.castShadow = true
      mesh.userData = { clueIds: cell.clueIds }

      boardGroup.add(mesh)
      hitMeshes.push(mesh)
      tileVisuals.push({ meta: cell, mesh, topMat, lastKey: '' })
    })

    const refreshTiles = () => {
      const { solvedClueIds: solved, activeClueId: active, allSolved: done } = stateRef.current
      tileVisuals.forEach((tv) => {
        const revealed = tv.meta.clueIds.some((id) => solved.includes(id))
        const isAct = active !== null && tv.meta.clueIds.includes(active)
        const key = `${revealed}-${isAct}-${done}`
        if (tv.lastKey === key) return
        tv.lastKey = key
        const badge = tv.meta.startClueIds.length > 0 ? tv.meta.startClueIds.join('/') : undefined
        const newTex = createTileTexture(tv.meta.letter, revealed, isAct, done, badge)
        textures.push(newTex)
        tv.topMat.map?.dispose()
        tv.topMat.map = newTex
        tv.topMat.needsUpdate = true
      })
    }
    refreshTilesRef.current = refreshTiles
    refreshTiles()

    // Glowing floating 3D heart orbs above board when solved!
    const heartGroup = new THREE.Group()
    heartGroup.visible = false
    boardGroup.add(heartGroup)
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.1
      const hy =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.1
      const orb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.08, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffd98a' })),
      )
      orb.position.set(hx, 1.55 + hy, -0.4)
      heartGroup.add(orb)
    }

    // Floating warm dust
    const sparkCount = 48
    const sparkGeo = trackGeo(new THREE.BufferGeometry())
    const sparkPos = new Float32Array(sparkCount * 3)
    const sparkSeeds = Array.from({ length: sparkCount }, () => ({
      x: (Math.random() - 0.5) * 8,
      y: 0.4 + Math.random() * 3.5,
      z: (Math.random() - 0.5) * 6,
      ph: Math.random() * Math.PI * 2,
    }))
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
    const sparkMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ffe09c',
        size: 0.11,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(sparkGeo, sparkMat))

    // Raycaster to click 3D tiles directly
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      if (hits.length > 0) {
        const clueIds = hits[0].object.userData?.clueIds as number[] | undefined
        if (clueIds && clueIds.length > 0) {
          onSelectRef.current(clueIds[0])
        }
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
        camera.fov = aspect < 0.85 ? 55 : 44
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
    const desiredLook = new THREE.Vector3(0, 0.15, 0)

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const { solvedClueIds: solved, activeClueId: active, allSolved: done } = stateRef.current
      const portraitZ = camera.aspect < 0.85 ? 1.85 : 0

      tileVisuals.forEach((tv) => {
        const isSolved = tv.meta.clueIds.some((id) => solved.includes(id))
        const isAct = active !== null && tv.meta.clueIds.includes(active)
        const targetY = done ? 0.24 + Math.sin(elapsed * 2 + tv.meta.col * 0.4) * 0.04 : isSolved ? 0.19 : isAct ? 0.16 : 0.12
        tv.mesh.position.y += (targetY - tv.mesh.position.y) * 0.1
      })

      heartGroup.visible = done
      if (done) {
        heartGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.28
        heartGroup.position.y = Math.sin(elapsed * 1.4) * 0.08
      }
      sparkMat.opacity = done ? 0.85 : 0.4

      const attr = sparkGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i]
        attr.setXYZ(i, s.x + Math.sin(elapsed * 0.7 + s.ph) * 0.2, s.y + Math.cos(elapsed * 0.9 + s.ph) * 0.15, s.z)
      }
      attr.needsUpdate = true

      desiredCamPos.set(Math.sin(elapsed * 0.18) * 0.35, done ? 4.3 : 5.45, (done ? 5.9 : 5.15) + portraitZ)
      camera.position.lerp(desiredCamPos, 0.05)
      camera.lookAt(desiredLook)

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
      <div className="flex h-full w-full items-center justify-center bg-[#221319] text-center text-[#FFF8F0]">
        <p className="font-display text-lg">Si supieras cuánto me fijo en ti… ❤️</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Tablero tridimensional del crucigrama personalizado"
    />
  )
}
