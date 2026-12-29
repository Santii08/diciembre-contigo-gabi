import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_17_DATA } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createMarbleTexture,
  createRadialGlowTexture,
  createStarShape,
  createVelvetTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Mirror3DSceneProps {
  started: boolean
  discoveredStarIds: number[]
  activeStarId: number | null
  allDone: boolean
  onSelectStar: (id: number) => void
}

function createGiftLabelTexture(text = 'Para Gabi'): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fcf6ee'
  ctx.fillRect(0, 0, 256, 128)
  ctx.strokeStyle = '#c59b52'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 240, 112)
  ctx.fillStyle = '#6f2238'
  ctx.font = 'italic 600 34px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 128, 66)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createMirrorReflectionTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 680
  const ctx = c.getContext('2d')!
  const bg = ctx.createLinearGradient(0, 0, 0, 680)
  bg.addColorStop(0, '#f3e5dc')
  bg.addColorStop(0.32, '#e2c9c4')
  bg.addColorStop(0.68, '#b58d91')
  bg.addColorStop(1, '#68454c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 512, 680)

  // Reflected opposite boudoir wall, curtains, and warm bokeh lights
  ctx.fillStyle = 'rgba(255, 243, 224, 0.25)'
  ctx.fillRect(60, 48, 392, 260)
  ctx.strokeStyle = 'rgba(218, 184, 120, 0.32)'
  ctx.lineWidth = 3
  ctx.strokeRect(72, 60, 368, 236)

  for (const [x, y, r, col] of [
    [135, 165, 58, 'rgba(255, 236, 186, 0.52)'],
    [365, 180, 66, 'rgba(255, 225, 170, 0.45)'],
    [256, 265, 95, 'rgba(255, 246, 232, 0.35)'],
    [210, 415, 70, 'rgba(255, 206, 176, 0.25)'],
  ] as Array<[number, number, number, string]>) {
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r)
    rg.addColorStop(0, col)
    rg.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = rg
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // Diagonal specular mirror sheen
  const sheen = ctx.createLinearGradient(40, 20, 460, 640)
  sheen.addColorStop(0, 'rgba(255,255,255,0.02)')
  sheen.addColorStop(0.45, 'rgba(255,252,246,0.22)')
  sheen.addColorStop(0.54, 'rgba(255,255,255,0.04)')
  sheen.addColorStop(1, 'rgba(255,255,255,0.02)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, 512, 680)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Mirror3DScene(props: Mirror3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Tocador navideño europeo en 3D con espejo ovalado de latón, guirnalda, tulipanes, velas y seis estrellas"
      fallbackTitle={DAY_17_DATA.title}
      fallbackBody="Toca cada estrella luminosa alrededor del espejo para descubrir lo que mis ojos ven en ti."
      bgClass="bg-[#f3e4e4]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#eedcd9')
        scene.fog = new THREE.FogExp2('#eedcd9', 0.026)

        camera.position.set(0, 2.15, 5.2)
        const lookAtTarget = new THREE.Vector3(0, 1.56, -0.25)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 248, 224, 1)', 'rgba(232, 184, 110, 0.45)'))
        const woodTex = track(createWoodGrainTexture('#6e4836', '#4c2f21'))
        woodTex.repeat.set(3, 3)
        const marbleTex = track(createMarbleTexture('#faf4ec', '#d9c5ba'))
        const roseVelvetTex = track(createVelvetTexture('#cf8e9d'))
        const wineVelvetTex = track(createVelvetTexture('#6e2036'))

        // Multi-layer interior lighting
        scene.add(new THREE.HemisphereLight('#fff6eb', '#8e6268', 1.05))

        const chandelier = new THREE.DirectionalLight('#fff0d8', 1.15)
        chandelier.position.set(1.6, 4.4, 3.2)
        chandelier.castShadow = true
        chandelier.shadow.mapSize.set(1024, 1024)
        chandelier.shadow.bias = -0.0008
        scene.add(chandelier)

        const candleLightL = new THREE.PointLight('#ffbf6c', 1.15, 5.5, 1.6)
        candleLightL.position.set(-1.12, 1.62, -0.15)
        scene.add(candleLightL)

        const candleLightR = new THREE.PointLight('#ffbf6c', 1.1, 5.5, 1.6)
        candleLightR.position.set(1.14, 1.62, -0.15)
        scene.add(candleLightR)

        const mirrorHaloLight = new THREE.PointLight('#ffe9c2', 0.85, 6, 1.5)
        mirrorHaloLight.position.set(0, 2.02, 0.15)
        scene.add(mirrorHaloLight)

        const windowMoonLight = new THREE.PointLight('#b8ceef', 0.75, 7, 1.5)
        windowMoonLight.position.set(-2.55, 2.3, -0.95)
        scene.add(windowMoonLight)

        // Core refined PBR materials
        const ivoryWallMat = track(new THREE.MeshStandardMaterial({ color: '#f7eee6', roughness: 0.82 }))
        const creamTrimMat = track(new THREE.MeshStandardMaterial({ color: '#fff9f2', roughness: 0.56 }))
        const ivorySatinMat = track(new THREE.MeshStandardMaterial({ color: '#f9f0e6', roughness: 0.38, metalness: 0.04 }))
        const marbleMat = track(new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.25, metalness: 0.05 }))
        const walnutMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42, metalness: 0.06 }))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#d7b068', roughness: 0.24, metalness: 0.88, envMapIntensity: 1.4 }),
        )
        const champagneMat = track(
          new THREE.MeshStandardMaterial({ color: '#e6c993', roughness: 0.2, metalness: 0.85, envMapIntensity: 1.3 }),
        )
        const roseVelvetMat = track(new THREE.MeshStandardMaterial({ map: roseVelvetTex, roughness: 0.9, metalness: 0.02 }))
        const wineVelvetMat = track(new THREE.MeshStandardMaterial({ map: wineVelvetTex, roughness: 0.88, metalness: 0.03 }))
        const pineMat = track(new THREE.MeshStandardMaterial({ color: '#2b5239', roughness: 0.82 }))
        const pineLightMat = track(new THREE.MeshStandardMaterial({ color: '#3b6b4b', roughness: 0.78 }))

        // Room architecture: hardwood floor, woven area rug, paneled European walls
        const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 11)), walnutMat)
        floor.rotation.x = -Math.PI / 2
        floor.receiveShadow = true
        scene.add(floor)

        const rug = new THREE.Mesh(
          track(new THREE.CylinderGeometry(2.35, 2.38, 0.025, 48)),
          track(new THREE.MeshStandardMaterial({ color: '#ead8d6', roughness: 0.94 })),
        )
        rug.scale.set(1.22, 1, 0.82)
        rug.position.set(0, 0.013, 0.15)
        rug.receiveShadow = true
        scene.add(rug)

        const rugBorder = new THREE.Mesh(
          track(new THREE.RingGeometry(2.05, 2.28, 48)),
          track(new THREE.MeshStandardMaterial({ color: '#d8b4bc', roughness: 0.92 })),
        )
        rugBorder.rotation.x = -Math.PI / 2
        rugBorder.scale.set(1.22, 0.82, 1)
        rugBorder.position.set(0, 0.028, 0.15)
        scene.add(rugBorder)

        const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(13, 6.8)), ivoryWallMat)
        backWall.position.set(0, 3.1, -1.45)
        backWall.receiveShadow = true
        scene.add(backWall)

        // Wainscoting chair rail + baseboard + decorative panels
        const baseboard = new THREE.Mesh(track(new THREE.BoxGeometry(13, 0.18, 0.05)), creamTrimMat)
        baseboard.position.set(0, 0.09, -1.42)
        const chairRail = new THREE.Mesh(track(new THREE.BoxGeometry(13, 0.06, 0.06)), creamTrimMat)
        chairRail.position.set(0, 1.15, -1.42)
        scene.add(baseboard, chairRail)

        for (const px of [-3.3, -1.65, 0, 1.65, 3.3]) {
          const panelFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 0.72, 0.025)), creamTrimMat)
          panelFrame.position.set(px, 0.64, -1.43)
          scene.add(panelFrame)
        }
        for (const px of [0, 1.95]) {
          const upperMolding = new THREE.Mesh(track(new THREE.BoxGeometry(1.72, 2.25, 0.025)), creamTrimMat)
          upperMolding.position.set(px, 2.48, -1.43)
          scene.add(upperMolding)
        }

        // Tall snow window on left with draped velvet curtains
        const winGroup = new THREE.Group()
        winGroup.position.set(-2.65, 2.38, -1.4)
        const nightPane = new THREE.Mesh(
          track(new THREE.PlaneGeometry(1.35, 2.55)),
          track(new THREE.MeshBasicMaterial({ color: '#1b2742' })),
        )
        winGroup.add(nightPane)
        const winFrameOuter = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.7, 0.06)), creamTrimMat)
        winFrameOuter.position.z = -0.02
        winGroup.add(winFrameOuter)
        for (const mx of [-0.34, 0.34]) {
          const mullionV = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 2.55, 0.03)), creamTrimMat)
          mullionV.position.set(mx, 0, 0.015)
          winGroup.add(mullionV)
        }
        for (const my of [-0.42, 0.42]) {
          const mullionH = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 0.035, 0.03)), creamTrimMat)
          mullionH.position.set(0, my, 0.015)
          winGroup.add(mullionH)
        }
        const curtainRod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 1.95, 12)), brassMat)
        curtainRod.rotation.z = Math.PI / 2
        curtainRod.position.set(0, 1.44, 0.1)
        winGroup.add(curtainRod)

        // Pleated curtain panels
        for (const side of [-1, 1]) {
          for (let f = 0; f < 4; f++) {
            const pleat = new THREE.Mesh(
              track(new THREE.CylinderGeometry(0.075, 0.095, 3.05, 12)),
              roseVelvetMat,
            )
            pleat.position.set(side * (0.64 + f * 0.095), -0.08, 0.1 + (f % 2) * 0.025)
            pleat.castShadow = true
            winGroup.add(pleat)
          }
        }
        scene.add(winGroup)

        // Snowfall specks outside left window
        const snowPositions = new Float32Array(70 * 3)
        for (let i = 0; i < 70; i++) {
          snowPositions[i * 3] = -3.3 + Math.random() * 1.3
          snowPositions[i * 3 + 1] = 1.1 + Math.random() * 2.5
          snowPositions[i * 3 + 2] = -1.36
        }
        const snowGeo = track(new THREE.BufferGeometry())
        snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3))
        const snowMat = track(
          new THREE.PointsMaterial({ color: '#ffffff', size: 0.045, map: glowTex, transparent: true, opacity: 0.85, depthWrite: false }),
        )
        const snowPoints = new THREE.Points(snowGeo, snowMat)
        scene.add(snowPoints)

        // Partial luxury Christmas tree on right side (organic bough rings, NOT primitive stacked cones)
        const treeGroup = new THREE.Group()
        treeGroup.position.set(2.58, 0, -0.78)
        const treePot = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.28, 0.22, 0.36, 18)),
          wineVelvetMat,
        )
        treePot.position.y = 0.18
        treeGroup.add(treePot)
        const treeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 10)), walnutMat)
        treeTrunk.position.y = 0.9
        treeGroup.add(treeTrunk)
        const boughGeo = track(new THREE.SphereGeometry(0.22, 10, 8))
        for (let tier = 0; tier < 6; tier++) {
          const y = 0.65 + tier * 0.34
          const radius = 0.64 - tier * 0.095
          const boughs = 9 - Math.floor(tier * 0.8)
          for (let b = 0; b < boughs; b++) {
            const a = (b / boughs) * Math.PI * 2 + tier * 0.4
            const sprig = new THREE.Mesh(boughGeo, b % 2 === 0 ? pineMat : pineLightMat)
            sprig.scale.set(1.25 - tier * 0.08, 0.42, 0.85)
            sprig.position.set(Math.cos(a) * radius * 0.72, y, Math.sin(a) * radius * 0.72)
            sprig.rotation.set(0.26, -a, 0)
            treeGroup.add(sprig)
            if (b % 2 === 0 && tier < 5) {
              const bauble = new THREE.Mesh(
                track(new THREE.SphereGeometry(0.045, 10, 10)),
                b % 4 === 0 ? champagneMat : wineVelvetMat,
              )
              bauble.position.set(Math.cos(a) * radius * 0.98, y - 0.04, Math.sin(a) * radius * 0.98)
              treeGroup.add(bauble)
            }
          }
        }
        scene.add(treeGroup)

        // CABRIOLE IVORY SATIN VANITY DESK
        const vanityGroup = new THREE.Group()
        vanityGroup.position.set(0, 0, -0.36)

        // Curved front apron tabletop + marble inlay slab
        const topBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.84, 0.075, 1.02)), ivorySatinMat)
        topBase.position.set(0, 0.98, 0)
        topBase.castShadow = true
        topBase.receiveShadow = true
        vanityGroup.add(topBase)

        const topMarble = new THREE.Mesh(track(new THREE.BoxGeometry(2.68, 0.024, 0.88)), marbleMat)
        topMarble.position.set(0, 1.028, 0)
        topMarble.receiveShadow = true
        vanityGroup.add(topMarble)

        // Drawer apron & 3 real carved drawer fronts with brass ring pulls
        const apron = new THREE.Mesh(track(new THREE.BoxGeometry(2.66, 0.2, 0.92)), ivorySatinMat)
        apron.position.set(0, 0.85, 0)
        apron.castShadow = true
        vanityGroup.add(apron)

        for (const dx of [-0.84, 0, 0.84]) {
          const drawerFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.145, 0.03)), creamTrimMat)
          drawerFront.position.set(dx, 0.85, 0.468)
          const pullPlate = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 12)), brassMat)
          pullPlate.rotation.x = Math.PI / 2
          pullPlate.position.set(dx, 0.85, 0.486)
          const pullRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.024, 0.006, 8, 16)), brassMat)
          pullRing.position.set(dx, 0.835, 0.495)
          vanityGroup.add(drawerFront, pullPlate, pullRing)
        }

        // Turned LatheGeometry cabriole legs resting on the rug
        const legPts = [
          new THREE.Vector2(0.024, 0),
          new THREE.Vector2(0.036, 0.1),
          new THREE.Vector2(0.026, 0.28),
          new THREE.Vector2(0.052, 0.56),
          new THREE.Vector2(0.062, 0.78),
        ]
        const legGeo = track(new THREE.LatheGeometry(legPts, 16))
        for (const [lx, lz] of [
          [-1.24, 0.39],
          [1.24, 0.39],
          [-1.24, -0.39],
          [1.24, -0.39],
        ] as Array<[number, number]>) {
          const leg = new THREE.Mesh(legGeo, ivorySatinMat)
          leg.position.set(lx, 0.025, lz)
          leg.castShadow = true
          const footCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.025, 0.045, 12)), brassMat)
          footCap.position.set(lx, 0.048, lz)
          vanityGroup.add(leg, footCap)
        }
        scene.add(vanityGroup)

        // DUSTY ROSE VELVET TUFTED BENCH (slightly angled at front-left for clear sightlines)
        const benchGroup = new THREE.Group()
        benchGroup.position.set(-1.12, 0.025, 0.68)
        benchGroup.rotation.y = 0.32
        const cushion = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.14, 0.48)), roseVelvetMat)
        cushion.position.y = 0.51
        cushion.castShadow = true
        benchGroup.add(cushion)
        const piping = new THREE.Mesh(track(new THREE.BoxGeometry(0.94, 0.025, 0.5)), brassMat)
        piping.position.y = 0.435
        benchGroup.add(piping)
        const benchLegGeo = track(new THREE.CylinderGeometry(0.032, 0.02, 0.42, 12))
        for (const [bx, bz] of [
          [-0.38, 0.18],
          [0.38, 0.18],
          [-0.38, -0.18],
          [0.38, -0.18],
        ] as Array<[number, number]>) {
          const bLeg = new THREE.Mesh(benchLegGeo, ivorySatinMat)
          bLeg.position.set(bx, 0.21, bz)
          benchGroup.add(bLeg)
        }
        scene.add(benchGroup)

        // ORNATE BRASS OVAL MIRROR WITH PHYSICAL STAND & LAYERED REFLECTION GLASS
        const mirrorStandBase = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.055, 0.24)), ivorySatinMat)
        mirrorStandBase.position.set(0, 1.065, -0.56)
        scene.add(mirrorStandBase)

        for (const sx of [-0.48, 0.48]) {
          const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.034, 0.36, 12)), brassMat)
          pillar.position.set(sx, 1.24, -0.56)
          const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 12, 10)), brassMat)
          finial.position.set(sx, 1.43, -0.56)
          scene.add(pillar, finial)
        }

        const mirrorGroup = new THREE.Group()
        mirrorGroup.position.set(0, 2.02, -0.56)

        // Soft warm backlight halo behind mirror frame
        const backGlow = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#ffe4b4',
              transparent: true,
              opacity: 0.48,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        backGlow.scale.set(2.35, 3.0, 1)
        backGlow.position.z = -0.09
        mirrorGroup.add(backGlow)

        // Brass frame outer molding + beaded inner fillet + crown crest
        const outerBezel = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.058, 18, 64)), brassMat)
        outerBezel.scale.set(0.95, 1.26, 0.85)
        outerBezel.castShadow = true
        mirrorGroup.add(outerBezel)

        const innerFillet = new THREE.Mesh(track(new THREE.TorusGeometry(0.695, 0.022, 12, 64)), champagneMat)
        innerFillet.scale.set(0.95, 1.26, 1)
        innerFillet.position.z = 0.024
        mirrorGroup.add(innerFillet)

        // Ornate top brass crest bow
        const crestArch = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.022, 10, 24, Math.PI)), brassMat)
        crestArch.position.set(0, 0.99, 0.02)
        const crestPearl = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 12, 10)), champagneMat)
        crestPearl.position.set(0, 1.07, 0.03)
        mirrorGroup.add(crestArch, crestPearl)

        // Layered mirror glass: reflected depth artwork + physical silvered glass glaze
        const reflectionTex = track(createMirrorReflectionTexture())
        const mirrorDepth = new THREE.Mesh(
          track(new THREE.CircleGeometry(0.69, 56)),
          track(
            new THREE.MeshStandardMaterial({
              map: reflectionTex,
              roughness: 0.14,
              metalness: 0.42,
              envMapIntensity: 1.5,
            }),
          ),
        )
        mirrorDepth.scale.set(0.95, 1.26, 1)
        mirrorDepth.position.z = -0.008
        mirrorGroup.add(mirrorDepth)

        const mirrorGlassCoat = new THREE.Mesh(
          track(new THREE.CircleGeometry(0.688, 56)),
          track(
            new THREE.MeshPhysicalMaterial({
              color: '#fffaf7',
              transparent: true,
              opacity: 0.24,
              roughness: 0.04,
              metalness: 0.15,
              clearcoat: 1.0,
              clearcoatRoughness: 0.05,
              reflectivity: 0.95,
              envMapIntensity: 1.9,
            }),
          ),
        )
        mirrorGlassCoat.scale.set(0.95, 1.26, 1)
        mirrorGlassCoat.position.z = 0.012
        mirrorGroup.add(mirrorGlassCoat)

        // NATURAL PINE GARLAND ARCHED AROUND MIRROR RIM (without blocking the glass)
        const garlandLights: THREE.Mesh[] = []
        const garlandSteps = 22
        for (let i = 0; i < garlandSteps; i++) {
          const t = -Math.PI * 0.88 + (i / (garlandSteps - 1)) * (Math.PI * 0.76) // top & upper sides
          const gx = Math.cos(t + Math.PI / 2) * 0.77
          const gy = Math.sin(t + Math.PI / 2) * 1.01
          const sprigCluster = new THREE.Mesh(
            track(new THREE.DodecahedronGeometry(0.068, 1)),
            i % 2 === 0 ? pineMat : pineLightMat,
          )
          sprigCluster.scale.set(1.25, 0.78, 0.75)
          sprigCluster.position.set(gx, gy, 0.052)
          sprigCluster.rotation.set(0.3, 0.2 * (i % 3), t)
          mirrorGroup.add(sprigCluster)

          if (i % 4 === 1) {
            const bauble = new THREE.Mesh(
              track(new THREE.SphereGeometry(0.036, 12, 10)),
              i % 8 === 1 ? wineVelvetMat : champagneMat,
            )
            bauble.position.set(gx * 1.03, gy - 0.045, 0.088)
            mirrorGroup.add(bauble)
          }
          if (i % 5 === 2) {
            // Micro white winter blossom
            const bloom = new THREE.Mesh(
              track(new THREE.SphereGeometry(0.026, 8, 8)),
              creamTrimMat,
            )
            bloom.position.set(gx * 0.96, gy + 0.02, 0.092)
            mirrorGroup.add(bloom)
          }
          if (i % 2 === 0) {
            const bulb = new THREE.Mesh(
              track(new THREE.SphereGeometry(0.017, 8, 8)),
              track(
                new THREE.MeshStandardMaterial({
                  color: '#fff2cf',
                  emissive: '#ffcf76',
                  emissiveIntensity: 1.8,
                }),
              ),
            )
            bulb.position.set(gx, gy, 0.1)
            mirrorGroup.add(bulb)
            garlandLights.push(bulb)
          }
        }
        // Two velvet ribbon bows on upper-left & upper-right of the garland
        for (const side of [-1, 1]) {
          const bow = new THREE.Group()
          bow.position.set(side * 0.64, 0.62, 0.09)
          bow.rotation.z = side * -0.45
          const loopGeo = track(new THREE.TorusGeometry(0.042, 0.014, 8, 16))
          const l1 = new THREE.Mesh(loopGeo, wineVelvetMat)
          l1.position.x = -0.04
          const l2 = new THREE.Mesh(loopGeo, wineVelvetMat)
          l2.position.x = 0.04
          const knot = new THREE.Mesh(track(new THREE.SphereGeometry(0.02, 8, 8)), wineVelvetMat)
          bow.add(l1, l2, knot)
          mirrorGroup.add(bow)
        }

        scene.add(mirrorGroup)

        // 6 BESPOKE CRYSTAL & BRASS STAR ORNAMENTS MOUNTED AROUND MIRROR FRAME
        const starShape = createStarShape(0.072, 0.032, 5)
        const starGeo = track(
          new THREE.ExtrudeGeometry(starShape, {
            depth: 0.022,
            bevelEnabled: true,
            bevelSize: 0.008,
            bevelThickness: 0.008,
            bevelSegments: 2,
          }),
        )
        starGeo.center()

        const starNodes: Array<{
          id: number
          mesh: THREE.Mesh
          mat: THREE.MeshStandardMaterial
          halo: THREE.Sprite
          basePos: THREE.Vector3
        }> = []
        const interactiveMeshes: THREE.Object3D[] = []

        // Carefully placed along the brass bezel perimeter (3 left, 3 right / arch) so none float awkwardly
        const rimAngles = [2.46, 3.04, 3.68, 0.68, 0.1, -0.54]
        DAY_17_DATA.stars.forEach((st, idx) => {
          const ang = rimAngles[idx] ?? st.angleRad
          const sx = Math.cos(ang) * 0.77
          const sy = Math.sin(ang) * 0.99

          // Brass clasp connecting ornament onto the mirror bezel
          const clasp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 8)), brassMat)
          clasp.position.set(sx * 0.95, sy * 0.95, 0.05)
          clasp.rotation.z = ang + Math.PI / 2
          mirrorGroup.add(clasp)

          const sMat = track(
            new THREE.MeshStandardMaterial({
              color: '#f7d996',
              emissive: '#f5b952',
              emissiveIntensity: 0.42,
              roughness: 0.2,
              metalness: 0.68,
            }),
          )
          const starMesh = new THREE.Mesh(starGeo, sMat)
          starMesh.position.set(sx, sy, 0.078)
          starMesh.userData.starId = st.id

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: '#ffe5a8',
                transparent: true,
                opacity: 0.35,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.scale.set(0.32, 0.32, 1)
          starMesh.add(halo)

          mirrorGroup.add(starMesh)
          starNodes.push({ id: st.id, mesh: starMesh, mat: sMat, halo, basePos: starMesh.position.clone() })
          interactiveMeshes.push(starMesh)
        })

        // TABLETOP HERO ACCESSORIES
        const tableY = 1.04

        // 1. Porcelain Tulip Vase + 5 Fresh Sculpted Pink/Cream Tulips (Left)
        const vasePts = [
          new THREE.Vector2(0.06, 0),
          new THREE.Vector2(0.11, 0.08),
          new THREE.Vector2(0.085, 0.22),
          new THREE.Vector2(0.055, 0.3),
          new THREE.Vector2(0.072, 0.34),
        ]
        const vase = new THREE.Mesh(track(new THREE.LatheGeometry(vasePts, 20)), ivorySatinMat)
        vase.position.set(-0.98, tableY, -0.34)
        vase.castShadow = true
        scene.add(vase)

        const stemMat = track(new THREE.MeshStandardMaterial({ color: '#45764c', roughness: 0.66 }))
        for (const [tx, ty, tz, tiltX, tiltZ, col1, col2] of [
          [-0.98, tableY + 0.5, -0.34, 0.05, 0.05, '#e895ac', '#fbe0e8'],
          [-1.06, tableY + 0.45, -0.29, 0.2, 0.25, '#f4bccb', '#fff5f8'],
          [-0.9, tableY + 0.46, -0.3, 0.16, -0.22, '#e2809b', '#f8cad6'],
          [-1.03, tableY + 0.44, -0.4, -0.2, 0.18, '#fdf3ef', '#f2b8c6'],
          [-0.93, tableY + 0.42, -0.39, -0.18, -0.18, '#eca2b7', '#fde4eb'],
        ] as Array<[number, number, number, number, number, string, string]>) {
          const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.01, 0.24, 8)), stemMat)
          stem.position.set(tx, ty - 0.11, tz)
          stem.rotation.set(tiltX * 0.6, 0, tiltZ * 0.6)
          scene.add(stem)
          const tulip = buildBotanicalFlower('tulipan', col1, col2, track)
          tulip.scale.setScalar(0.56)
          tulip.position.set(tx, ty, tz)
          tulip.rotation.set(tiltX, 0, tiltZ)
          scene.add(tulip)
        }

        // 2. Sculpted Brass Candlesticks & Textured Wax Candles with Flames (Both sides)
        const candleFlames: THREE.Mesh[] = []
        const waxMat = track(new THREE.MeshStandardMaterial({ color: '#fbf4ea', roughness: 0.55 }))
        const holderGeo = track(
          new THREE.LatheGeometry(
            [new THREE.Vector2(0.06, 0), new THREE.Vector2(0.02, 0.04), new THREE.Vector2(0.018, 0.11), new THREE.Vector2(0.045, 0.13)],
            16,
          ),
        )
        for (const [cx, cz, ch] of [
          [-1.16, -0.08, 0.17],
          [1.16, -0.12, 0.19],
          [0.92, -0.44, 0.13],
        ] as Array<[number, number, number]>) {
          const holder = new THREE.Mesh(holderGeo, brassMat)
          holder.position.set(cx, tableY, cz)
          scene.add(holder)
          const wax = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.03, ch, 14)), waxMat)
          wax.position.set(cx, tableY + 0.13 + ch / 2, cz)
          scene.add(wax)
          const flame = new THREE.Mesh(
            track(new THREE.ConeGeometry(0.014, 0.048, 10)),
            track(new THREE.MeshStandardMaterial({ color: '#fff4cb', emissive: '#ff9d3b', emissiveIntensity: 2.2 })),
          )
          flame.position.set(cx, tableY + 0.15 + ch + 0.02, cz)
          scene.add(flame)
          candleFlames.push(flame)
        }

        // 3. Faceted Luxury Perfume Bottles + Velvet Jewelry Tray + Rose Crystal Heart + Folded Letter + Framed Photo
        for (const [px, pz, col, h] of [
          [0.72, -0.16, '#f2c4cf', 0.16],
          [0.88, -0.08, '#e8d7ae', 0.13],
        ] as Array<[number, number, string, number]>) {
          const bottle = new THREE.Mesh(
            track(new THREE.CylinderGeometry(0.055, 0.062, h, 8)),
            track(
              new THREE.MeshPhysicalMaterial({
                color: col,
                transparent: true,
                opacity: 0.78,
                roughness: 0.08,
                clearcoat: 1,
                envMapIntensity: 1.5,
              }),
            ),
          )
          bottle.position.set(px, tableY + h / 2, pz)
          const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.024, 0.032, 10)), brassMat)
          collar.position.set(px, tableY + h + 0.016, pz)
          const cap = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.032, 0)), champagneMat)
          cap.position.set(px, tableY + h + 0.05, pz)
          scene.add(bottle, collar, cap)
        }

        // Brass jewelry tray + crystal heart paperweight
        const tray = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.16, 0.018, 24)), brassMat)
        tray.scale.set(1.25, 1, 0.85)
        tray.position.set(-0.56, tableY + 0.009, -0.05)
        scene.add(tray)

        const crystalHeartMat = track(
          new THREE.MeshPhysicalMaterial({
            color: '#f2b1c2',
            transparent: true,
            opacity: 0.82,
            roughness: 0.08,
            clearcoat: 1,
            envMapIntensity: 1.6,
          }),
        )
        const miniHeart = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.06, 1)), crystalHeartMat)
        miniHeart.position.set(-0.56, tableY + 0.065, -0.06)
        scene.add(miniHeart)

        // Small velvet-ribbon letter on vanity center-front
        const letterCard = new THREE.Mesh(track(new THREE.BoxGeometry(0.3, 0.012, 0.2)), creamTrimMat)
        letterCard.position.set(0.02, tableY + 0.006, 0.16)
        letterCard.rotation.y = -0.14
        const letterRibbon = new THREE.Mesh(track(new THREE.BoxGeometry(0.31, 0.015, 0.026)), wineVelvetMat)
        letterRibbon.position.set(0.02, tableY + 0.008, 0.16)
        letterRibbon.rotation.y = -0.14
        const waxSeal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 12)), wineVelvetMat)
        waxSeal.position.set(0.02, tableY + 0.018, 0.16)
        scene.add(letterCard, letterRibbon, waxSeal)

        // Framed real photo (DAY_17_DATA.photo) resting proudly on right of vanity
        const photoFrameGroup = new THREE.Group()
        photoFrameGroup.position.set(0.62, tableY + 0.17, -0.34)
        photoFrameGroup.rotation.y = -0.38
        photoFrameGroup.rotation.x = -0.1
        const pFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.34, 0.024)), brassMat)
        photoFrameGroup.add(pFrame)
        const texLoader = new THREE.TextureLoader()
        const photoUrl = DAY_17_DATA.photo.url
        if (photoUrl) {
          const coupleTex = track(texLoader.load(photoUrl))
          coupleTex.colorSpace = THREE.SRGBColorSpace
          const pPhoto = new THREE.Mesh(
            track(new THREE.PlaneGeometry(0.22, 0.28)),
            track(new THREE.MeshBasicMaterial({ map: coupleTex })),
          )
          pPhoto.position.z = 0.014
          photoFrameGroup.add(pPhoto)
        }
        scene.add(photoFrameGroup)

        // TWO LUXURY "PARA GABI" GIFT BOXES BESIDE VANITY BASE ON THE RUG
        const labelTex = track(createGiftLabelTexture('Para Gabi'))
        for (const [gx, gz, gw, gh, gd, rotY, boxMat, ribMat, hasTag] of [
          [1.62, 0.28, 0.44, 0.32, 0.38, -0.24, ivorySatinMat, wineVelvetMat, true],
          [1.82, -0.16, 0.34, 0.26, 0.32, 0.28, wineVelvetMat, champagneMat, false],
        ] as Array<[number, number, number, number, number, number, THREE.Material, THREE.Material, boolean]>) {
          const gBox = new THREE.Group()
          gBox.position.set(gx, 0.025, gz)
          gBox.rotation.y = rotY
          const body = new THREE.Mesh(track(new THREE.BoxGeometry(gw, gh, gd)), boxMat)
          body.position.y = gh / 2
          body.castShadow = true
          const lid = new THREE.Mesh(track(new THREE.BoxGeometry(gw + 0.024, 0.055, gd + 0.024)), boxMat)
          lid.position.y = gh + 0.012
          const ribA = new THREE.Mesh(track(new THREE.BoxGeometry(gw + 0.03, gh + 0.04, 0.045)), ribMat)
          ribA.position.y = gh / 2 + 0.01
          const ribB = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, gh + 0.04, gd + 0.03)), ribMat)
          ribB.position.y = gh / 2 + 0.01
          gBox.add(body, lid, ribA, ribB)
          if (hasTag) {
            const card = new THREE.Mesh(
              track(new THREE.PlaneGeometry(0.24, 0.12)),
              track(new THREE.MeshBasicMaterial({ map: labelTex, side: THREE.DoubleSide })),
            )
            card.position.set(0, gh + 0.045, gd * 0.28)
            card.rotation.x = -0.78
            gBox.add(card)
          }
          scene.add(gBox)
        }

        // Raycasting for clicking 3D stars on the mirror bezel
        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          if (!propsRef.current.started) return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(interactiveMeshes, false)
          if (hits.length > 0) {
            const id = hits[0].object.userData.starId as number | undefined
            if (typeof id === 'number') {
              propsRef.current.onSelectStar(id)
            }
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { started, discoveredStarIds, activeStarId, allDone } = propsRef.current
            const portrait = isPortrait()

            // Snowfall outside window
            const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute
            for (let i = 0; i < 70; i++) {
              let sy = posAttr.getY(i) - 0.008
              if (sy < 1.1) sy = 3.55
              posAttr.setY(i, sy)
            }
            posAttr.needsUpdate = true

            // Gentle candle flame & garland twinkle
            candleFlames.forEach((f, i) => {
              const flick = 0.92 + Math.sin(elapsed * 9.5 + i * 2.1) * 0.14
              f.scale.set(1, flick, 1)
            })
            candleLightL.intensity = 1.08 + Math.sin(elapsed * 7.2) * 0.12
            candleLightR.intensity = 1.05 + Math.cos(elapsed * 6.8) * 0.12
            garlandLights.forEach((b, i) => {
              const m = b.material as THREE.MeshStandardMaterial
              m.emissiveIntensity = 1.15 + Math.sin(elapsed * 2.6 + i * 0.9) * 0.65
            })

            // Update star ornament luminosity
            const discovered = new Set(discoveredStarIds)
            starNodes.forEach((sn, idx) => {
              const isLit = discovered.has(sn.id)
              const isActive = activeStarId === sn.id
              sn.mat.emissiveIntensity = isActive ? 2.4 : isLit ? 1.35 : 0.42 + Math.sin(elapsed * 2.2 + idx) * 0.16
              sn.mat.color.set(isLit || isActive ? '#ffe69f' : '#e8c57c')
              sn.halo.material.opacity = isActive ? 0.92 : isLit ? 0.62 : 0.28
              const targetScale = isActive ? 1.28 : isLit ? 1.1 : 0.98
              sn.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14)
              sn.mesh.rotation.z = Math.sin(elapsed * 1.4 + idx) * 0.08
            })

            mirrorHaloLight.intensity = allDone ? 1.45 : started ? 1.05 : 0.72
            backGlow.material.opacity = allDone ? 0.75 : 0.42 + Math.sin(elapsed * 1.5) * 0.08

            // Responsive camera framing (wide room establishing view -> warm close-up of mirror & vanity)
            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.25) * 0.18, portrait ? 1.98 : 1.92, portrait ? 5.35 : 4.25)
              desiredLook.set(0, portrait ? 1.48 : 1.52, -0.35)
            } else {
              desiredCam.set(Math.sin(elapsed * 0.28) * 0.08, portrait ? 1.94 : 1.96, portrait ? 3.82 : 2.92)
              desiredLook.set(0, portrait ? 1.72 : 1.76, -0.52)
            }
            camera.position.lerp(desiredCam, 0.055)
            lookAtTarget.lerp(desiredLook, 0.055)
            camera.lookAt(lookAtTarget)
          },
        }
      }}
    />
  )
}
