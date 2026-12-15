import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import {
  buildCrosswordCells,
  CROSSWORD_COLS,
  CROSSWORD_ROWS,
  type CrosswordCellMeta,
} from '../../data/day13Crossword'

interface Crossword3DSceneProps {
  started: boolean
  solvedClueIds: number[]
  gridLetters: Record<string, string>
  activeClueId: number | null
  allSolved: boolean
  onSelectClue: (id: number) => void
}

function createWritingPaperTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 640
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fdf6e9'
  ctx.fillRect(0, 0, 512, 640)
  ctx.strokeStyle = 'rgba(175, 134, 72, 0.28)'
  ctx.lineWidth = 2
  for (let y = 110; y <= 580; y += 36) {
    ctx.beginPath()
    ctx.moveTo(46, y)
    ctx.lineTo(466, y)
    ctx.stroke()
  }
  ctx.fillStyle = '#792d47'
  ctx.font = 'italic bold 32px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('Las palabras que', 256, 175)
  ctx.fillText('te describen ♡', 256, 220)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createTileTexture(
  letter: string,
  typedLetter: string,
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
      ? '#ecf7ee'
      : isActive
        ? '#f9ebd2'
        : '#faf2e4'
  ctx.fillRect(0, 0, 128, 128)

  ctx.strokeStyle = allSolved
    ? '#d1a34b'
    : revealed
      ? '#6fa87c'
      : isActive
        ? '#792d47'
        : '#bfa074'
  ctx.lineWidth = isActive ? 9 : 5
  ctx.strokeRect(4, 4, 120, 120)

  if (badge) {
    ctx.fillStyle = '#792d47'
    ctx.font = 'bold 26px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(badge, 12, 30)
  }

  const shown = revealed ? letter : typedLetter
  if (shown) {
    ctx.fillStyle = revealed ? '#2b5936' : '#5e1a2d'
    ctx.font = 'bold 68px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(shown, 64, 70)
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
  started,
  solvedClueIds,
  gridLetters,
  activeClueId,
  allSolved,
  onSelectClue,
}: Crossword3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stateRef = useRef({ started, solvedClueIds, gridLetters, activeClueId, allSolved })
  const onSelectRef = useRef(onSelectClue)
  const refreshTilesRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    stateRef.current = { started, solvedClueIds, gridLetters, activeClueId, allSolved }
    onSelectRef.current = onSelectClue
    refreshTilesRef.current?.()
  }, [started, solvedClueIds, gridLetters, activeClueId, allSolved, onSelectClue])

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
    renderer.domElement.style.touchAction = 'pan-y'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#23141a')
    scene.fog = new THREE.FogExp2('#23141a', 0.022)

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      50,
    )
    camera.position.set(0, 3.2, 4.4)
    const lookTarget = new THREE.Vector3(0, 0.2, 0)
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
    const paperTex = createWritingPaperTexture()
    textures.push(glowTex, paperTex)

    // Warm romantic writing study lighting
    scene.add(new THREE.AmbientLight('#ffe8cf', 0.92))
    const keyLight = new THREE.SpotLight('#ffd89c', 3.6, 18, Math.PI / 3, 0.55, 1.1)
    keyLight.position.set(2.8, 6.2, 3.6)
    keyLight.castShadow = true
    scene.add(keyLight)

    const windowLight = new THREE.PointLight('#fff0c8', 2.4, 14, 1.2)
    windowLight.position.set(-4.2, 3.2, -3.5)
    scene.add(windowLight)

    const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: '#3b211a', roughness: 0.52 }))
    const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: '#cfa55c', roughness: 0.25, metalness: 0.85 }))
    const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: '#faf1df', roughness: 0.85 }))

    // Study mahogany desk & soft sunlit window frame behind
    const table = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(20, 14)), woodMat)
    table.rotation.x = -Math.PI / 2
    table.position.y = -0.15
    table.receiveShadow = true
    scene.add(table)

    const backWall = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(20, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#2b1820', roughness: 0.9 })),
    )
    backWall.position.set(0, 4.4, -5.2)
    scene.add(backWall)

    const windowGlowPane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.4, 4.2)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffebc7' })),
    )
    windowGlowPane.position.set(-4.1, 3.1, -5.12)
    const windowFrame = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.1, 0.08, 8, 4)),
      goldMat,
    )
    windowFrame.rotation.z = Math.PI / 4
    windowFrame.position.set(-4.1, 3.1, -5.08)
    scene.add(windowGlowPane)

    // Open book on left, decorative vase with rose/tulip blooms & pencils on right
    const openBook = new THREE.Group()
    openBook.position.set(-3.75, 0.02, -0.45)
    openBook.rotation.y = 0.28
    const cover = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.45, 0.08, 1.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#6b1d33', roughness: 0.7 })),
    )
    const pageL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.06, 0.95)), creamMat)
    pageL.position.set(-0.34, 0.05, 0)
    pageL.rotation.z = -0.05
    const pageR = pageL.clone()
    pageR.position.x = 0.34
    pageR.rotation.z = 0.05
    openBook.add(cover, pageL, pageR)
    scene.add(openBook)

    // Pencils & pen rest
    ;[-0.15, 0.08].forEach((pz, i) => {
      const pencil = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 1.35, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: i === 0 ? '#d8a956' : '#8d364d', roughness: 0.45 })),
      )
      pencil.rotation.z = Math.PI / 2
      pencil.rotation.y = 0.25 + i * 0.14
      pencil.position.set(3.55, -0.1, 0.85 + pz * 1.4)
      scene.add(pencil)
    })

    // Small ceramic vase with delicate blush flowers
    const vaseGroup = new THREE.Group()
    vaseGroup.position.set(3.75, 0.18, -1.6)
    const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.65, 16)), creamMat)
    const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: '#39603d', roughness: 0.8 }))
    const bloomMat = trackMat(new THREE.MeshStandardMaterial({ color: '#f198af', roughness: 0.55 }))
    vaseGroup.add(vase)
    ;[
      [-0.12, 0.58, 0.04],
      [0.08, 0.66, -0.06],
      [0.14, 0.52, 0.08],
    ].forEach(([fx, fy, fz]) => {
      const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6)), stemMat)
      st.position.set(fx * 0.5, fy - 0.18, fz * 0.5)
      const fl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 12)), bloomMat)
      fl.position.set(fx, fy, fz)
      vaseGroup.add(st, fl)
    })
    scene.add(vaseGroup)

    // === INTRO SCENE: PAPER SHEET + ANIMATED FOUNTAIN PEN WRITING TITLE ===
    const introDeskGroup = new THREE.Group()
    scene.add(introDeskGroup)

    const introPaper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.04, 3.2)),
      trackMat(new THREE.MeshBasicMaterial({ map: paperTex })),
    )
    introPaper.position.set(0, -0.11, 0.15)
    const introFeatherPivot = new THREE.Group()
    const penBody = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.055, 0.85, 12)),
      goldMat,
    )
    penBody.rotation.z = -0.35
    penBody.rotation.x = 0.25
    penBody.position.set(0.12, 0.42, 0)
    introFeatherPivot.add(penBody)
    introFeatherPivot.position.set(-0.35, -0.04, -0.35)
    introDeskGroup.add(introPaper, introFeatherPivot)

    // === MAIN CROSSWORD BOARD GROUP ===
    const boardGroup = new THREE.Group()
    scene.add(boardGroup)

    const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.35, 0.2, 5.15)), goldMat)
    boardFrame.position.y = -0.05
    boardFrame.receiveShadow = true
    const boardInlay = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(6.05, 0.22, 4.85)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#2b161d', roughness: 0.85 })),
    )
    boardInlay.position.y = -0.03
    boardGroup.add(boardFrame, boardInlay)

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
      const tex = createTileTexture(cell.letter, '', false, false, false, badge)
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
      const { solvedClueIds: solved, gridLetters: letters, activeClueId: active, allSolved: done } = stateRef.current
      tileVisuals.forEach((tv) => {
        const revealed = tv.meta.clueIds.some((id) => solved.includes(id))
        const typed = letters[tv.meta.key] ?? ''
        const isAct = active !== null && tv.meta.clueIds.includes(active)
        const key = `${revealed}-${typed}-${isAct}-${done}`
        if (tv.lastKey === key) return
        tv.lastKey = key
        const badge = tv.meta.startClueIds.length > 0 ? tv.meta.startClueIds.join('/') : undefined
        const newTex = createTileTexture(tv.meta.letter, typed, revealed, isAct, done, badge)
        textures.push(newTex)
        tv.topMat.map?.dispose()
        tv.topMat.map = newTex
        tv.topMat.needsUpdate = true
      })
    }
    refreshTilesRef.current = refreshTiles
    refreshTiles()

    // Glowing floating 3D heart orbs & petals above board when all 8 solved
    const heartGroup = new THREE.Group()
    heartGroup.visible = false
    boardGroup.add(heartGroup)
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.095
      const hy =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.095
      const orb = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.075, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffd98a' })),
      )
      orb.position.set(hx, 1.5 + hy, -0.35)
      heartGroup.add(orb)
    }

    const sparkCount = 48
    const sparkGeo = trackGeo(new THREE.BufferGeometry())
    const sparkPos = new Float32Array(sparkCount * 3)
    const sparkSeeds = Array.from({ length: sparkCount }, () => ({
      x: (Math.random() - 0.5) * 8.5,
      y: 0.4 + Math.random() * 3.5,
      z: (Math.random() - 0.5) * 6,
      ph: Math.random() * Math.PI * 2,
    }))
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3))
    const sparkMat = trackMat(
      new THREE.PointsMaterial({
        map: glowTex,
        color: '#ffe09c',
        size: 0.12,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(new THREE.Points(sparkGeo, sparkMat))

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    const handlePointerMove = (e: PointerEvent) => {
      if (!stateRef.current.started) {
        renderer.domElement.style.cursor = 'default'
        return
      }
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(hitMeshes, false)
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default'
    }

    const handlePointerDown = (e: PointerEvent) => {
      if (!stateRef.current.started) return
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
        camera.fov = aspect < 1.05 ? 58 : 44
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
    const desiredLook = new THREE.Vector3(0, 0.1, 0)

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const { started: isStarted, solvedClueIds: solved, activeClueId: active, allSolved: done } = stateRef.current
      const isPortrait = camera.aspect < 1.05

      introDeskGroup.visible = !isStarted
      boardGroup.visible = isStarted

      if (!isStarted) {
        // Pen writes gracefully across the paper sheet
        const writeX = -0.5 + ((elapsed * 0.55) % 1) * 1.0
        const writeZ = -0.5 + Math.floor((elapsed * 0.55) % 3) * 0.26
        introFeatherPivot.position.set(writeX, -0.02 + Math.abs(Math.sin(elapsed * 7)) * 0.025, writeZ)
        introFeatherPivot.rotation.y = Math.sin(elapsed * 5) * 0.08
      } else {
        tileVisuals.forEach((tv) => {
          const isSolved = tv.meta.clueIds.some((id) => solved.includes(id))
          const isAct = active !== null && tv.meta.clueIds.includes(active)
          const targetY = done
            ? 0.24 + Math.sin(elapsed * 2 + tv.meta.col * 0.4) * 0.04
            : isSolved
              ? 0.19
              : isAct
                ? 0.17
                : 0.12
          tv.mesh.position.y += (targetY - tv.mesh.position.y) * 0.1
        })
      }

      heartGroup.visible = isStarted && done
      if (done) {
        heartGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.26
        heartGroup.position.y = Math.sin(elapsed * 1.4) * 0.08
      }
      sparkMat.opacity = done ? 0.85 : 0.45

      const attr = sparkGeo.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < sparkCount; i++) {
        const s = sparkSeeds[i]
        attr.setXYZ(
          i,
          s.x + Math.sin(elapsed * 0.7 + s.ph) * 0.2,
          s.y + Math.cos(elapsed * 0.9 + s.ph) * 0.15,
          s.z,
        )
      }
      attr.needsUpdate = true

      if (!isStarted) {
        desiredCamPos.set(Math.sin(elapsed * 0.2) * 0.35, isPortrait ? 3.2 : 2.55, isPortrait ? 4.8 : 3.45)
        desiredLook.set(0, -0.05, 0)
      } else if (done) {
        desiredCamPos.set(Math.sin(elapsed * 0.18) * 0.35, isPortrait ? 5.2 : 4.2, isPortrait ? 7.2 : 5.1)
        desiredLook.set(0, 0.5, -0.1)
      } else {
        desiredCamPos.set(Math.sin(elapsed * 0.16) * 0.25, isPortrait ? 6.8 : 5.5, isPortrait ? 8.15 : 5.45)
        desiredLook.set(0, 0.0, 0)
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
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    }
  }, [])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#221319] text-center text-[#FFF8F0]">
        <p className="font-display text-lg">Las palabras que te describen ❤️</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Estudio romántico 3D con crucigrama interactivo"
    />
  )
}
