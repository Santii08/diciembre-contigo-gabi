import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_19_DATA } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createHeartShape2D,
  createMarbleTexture,
  createRadialGlowTexture,
  createStarShape,
  createVelvetTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Boutique3DSceneProps {
  started: boolean
  openedBoxIds: number[]
  activeBoxId: number | null
  allDone: boolean
  onOpenBox: (id: number) => void
}

function createBoutiqueSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 140
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#4e1a2c'
  ctx.fillRect(0, 0, 512, 140)
  ctx.strokeStyle = '#dfbd79'
  ctx.lineWidth = 4
  ctx.strokeRect(10, 10, 492, 120)
  ctx.fillStyle = '#fff3d6'
  ctx.font = 'italic 600 34px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('La Boutique de Nosotros', 256, 56)
  ctx.fillStyle = '#dfbd79'
  ctx.font = '500 18px Georgia, serif'
  ctx.fillText('REGALOS QUE SOLO NACEN DEL CORAZÓN', 256, 98)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createClockFaceTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff8ec'
  ctx.beginPath()
  ctx.arc(64, 64, 60, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#b48844'
  ctx.lineWidth = 5
  ctx.stroke()
  ctx.strokeStyle = '#3e2723'
  ctx.lineWidth = 3.5
  ctx.beginPath()
  ctx.moveTo(64, 64)
  ctx.lineTo(64, 30)
  ctx.moveTo(64, 64)
  ctx.lineTo(88, 72)
  ctx.stroke()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Boutique3DScene(props: Boutique3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Boutique parisina navideña en 3D con mostrador de mármol y cinco regalos únicos"
      fallbackTitle={DAY_19_DATA.title}
      fallbackBody="Toca cada caja sobre el mostrador para abrirla y descubrir qué guarda adentro."
      bgClass="bg-[#f3e6e5]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#eedad7')
        scene.fog = new THREE.FogExp2('#eedad7', 0.028)

        camera.position.set(0, 2.35, 5.2)
        const lookAtTarget = new THREE.Vector3(0, 1.38, -0.3)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 246, 214, 1)', 'rgba(232, 184, 114, 0.45)'))
        const marbleTex = track(createMarbleTexture('#faf4ee', '#d4c0b6'))
        marbleTex.repeat.set(3, 2)
        const walnutTex = track(createWoodGrainTexture('#5c3a2b', '#3b2217'))

        scene.add(new THREE.HemisphereLight('#fff5e6', '#8d5b68', 1.05))
        const warmSpot = new THREE.DirectionalLight('#ffedd4', 1.3)
        warmSpot.position.set(1.5, 4.6, 3.5)
        warmSpot.castShadow = true
        warmSpot.shadow.mapSize.set(1024, 1024)
        warmSpot.shadow.bias = -0.0008
        scene.add(warmSpot)

        const shelfGlowL = new THREE.PointLight('#ffdca2', 1.1, 6, 1.5)
        shelfGlowL.position.set(-1.95, 2.25, -1.25)
        scene.add(shelfGlowL)
        const shelfGlowR = new THREE.PointLight('#ffdca2', 1.1, 6, 1.5)
        shelfGlowR.position.set(1.95, 2.25, -1.25)
        scene.add(shelfGlowR)
        const counterSpot = new THREE.PointLight('#ffe5b8', 1.25, 6, 1.4)
        counterSpot.position.set(0, 2.35, 0.65)
        scene.add(counterSpot)

        // Parisian Boutique Materials
        const wallCreamMat = track(new THREE.MeshStandardMaterial({ color: '#f8efe8', roughness: 0.8 }))
        const marbleMat = track(new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.2, metalness: 0.06 }))
        const walnutMat = track(new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.42 }))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#d8b26b', roughness: 0.22, metalness: 0.88, envMapIntensity: 1.4 }),
        )
        const wineVelvetMat = track(new THREE.MeshStandardMaterial({ map: track(createVelvetTexture('#6e2036')), roughness: 0.88 }))
        const pineMat = track(new THREE.MeshStandardMaterial({ color: '#2b5239', roughness: 0.82 }))
        const glassMat = track(
          new THREE.MeshPhysicalMaterial({
            color: '#fffdf9',
            transparent: true,
            opacity: 0.34,
            roughness: 0.06,
            clearcoat: 1,
            envMapIntensity: 1.6,
          }),
        )

        // Marble Floor + Paneled Boutique Wall + Cornice
        const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 11)), marbleMat)
        floor.rotation.x = -Math.PI / 2
        floor.receiveShadow = true
        scene.add(floor)

        const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(13, 7)), wallCreamMat)
        backWall.position.set(0, 3.1, -1.8)
        backWall.receiveShadow = true
        scene.add(backWall)

        // Boutique brass wall frames & central Atelier sign
        const signMesh = new THREE.Mesh(
          track(new THREE.PlaneGeometry(2.5, 0.68)),
          track(new THREE.MeshBasicMaterial({ map: track(createBoutiqueSignTexture()) })),
        )
        signMesh.position.set(0, 2.86, -1.75)
        scene.add(signMesh)

        // Two Backlit Walnut Display Shelving Units (left & right of sign)
        for (const sx of [-2.25, 2.25]) {
          const shelfBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.68, 2.8, 0.36)), walnutMat)
          shelfBack.position.set(sx, 1.45, -1.58)
          shelfBack.castShadow = true
          scene.add(shelfBack)

          for (const sy of [0.85, 1.55, 2.25]) {
            const ledge = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.05, 0.42)), brassMat)
            ledge.position.set(sx, sy, -1.48)
            scene.add(ledge)
            // Small boutique display hatboxes & glass bells on shelves
            const hatBox = new THREE.Mesh(
              track(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 18)),
              sy === 1.55 ? wineVelvetMat : wallCreamMat,
            )
            hatBox.position.set(sx - 0.38, sy + 0.1, -1.44)
            const goldDecanter = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.11, 1)), glassMat)
            goldDecanter.position.set(sx + 0.34, sy + 0.14, -1.44)
            scene.add(hatBox, goldDecanter)
          }
        }

        // Pine garland arched lightly under the Boutique Sign + white winter florals
        for (let i = 0; i < 15; i++) {
          const t = (i / 14) * 2 - 1
          const sprig = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.075, 1)), pineMat)
          sprig.scale.set(1.3, 0.72, 0.75)
          sprig.position.set(t * 1.45, 2.38 - (1 - t * t) * 0.14, -1.68)
          scene.add(sprig)
          if (i % 3 === 1) {
            const bloom = buildBotanicalFlower('rosa', '#fff7f0', '#e7c688', track)
            bloom.scale.setScalar(0.42)
            bloom.position.set(t * 1.45, 2.36 - (1 - t * t) * 0.14, -1.61)
            scene.add(bloom)
          }
        }

        // ARCHITECTURAL MARBLE & WALNUT CURVED BOUTIQUE COUNTER
        const counterGroup = new THREE.Group()
        counterGroup.position.set(0, 0, -0.08)

        const counterBase = new THREE.Mesh(track(new THREE.BoxGeometry(4.45, 0.96, 1.15)), walnutMat)
        counterBase.position.y = 0.48
        counterBase.castShadow = true
        counterBase.receiveShadow = true
        counterGroup.add(counterBase)

        for (const px of [-1.45, 0, 1.45]) {
          const panel = new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.66, 0.03)), wallCreamMat)
          panel.position.set(px, 0.48, 0.58)
          const pull = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10)), brassMat)
          pull.rotation.z = Math.PI / 2
          pull.position.set(px, 0.74, 0.61)
          counterGroup.add(panel, pull)
        }

        const marbleSlab = new THREE.Mesh(track(new THREE.BoxGeometry(4.65, 0.07, 1.3)), marbleMat)
        marbleSlab.position.y = 0.995
        marbleSlab.castShadow = true
        marbleSlab.receiveShadow = true
        counterGroup.add(marbleSlab)

        const brassEdge = new THREE.Mesh(track(new THREE.BoxGeometry(4.67, 0.02, 1.32)), brassMat)
        brassEdge.position.y = 0.96
        counterGroup.add(brassEdge)

        // Small boutique vase with tulips & brass candle on right edge of counter
        const counterVase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 0.22, 16)), brassMat)
        counterVase.position.set(-2.02, 1.14, -0.35)
        counterGroup.add(counterVase)
        for (const [tx, tz] of [
          [-2.04, -0.36],
          [-1.99, -0.33],
        ]) {
          const t = buildBotanicalFlower('tulipan', '#e98da6', '#fbe0e8', track)
          t.scale.setScalar(0.55)
          t.position.set(tx, 1.34, tz)
          counterGroup.add(t)
        }

        scene.add(counterGroup)

        // 5 LUXURY BESPOKE GIFT BOXES + CUSTOM REVEALED OBJECTS ON COUNTER
        const surfaceY = 1.03
        const boxPosX = [-1.58, -0.79, 0, 0.79, 1.58]
        const boxPosZ = [0.12, -0.02, 0.06, -0.02, 0.12]
        const interactiveMeshes: THREE.Object3D[] = []

        const boxesCtrl: Array<{
          id: number
          lidPivot: THREE.Group
          giftGroup: THREE.Group
          halo: THREE.Sprite
          isVitrine: boolean
        }> = []

        const clockFaceTex = track(createClockFaceTexture())
        const heartGeo = track(
          new THREE.ExtrudeGeometry(createHeartShape2D(0.24), {
            depth: 0.08,
            bevelEnabled: true,
            bevelSize: 0.024,
            bevelThickness: 0.024,
            bevelSegments: 4,
          }),
        )
        heartGeo.center()
        const starGeo = track(
          new THREE.ExtrudeGeometry(createStarShape(0.14, 0.06, 5), {
            depth: 0.036,
            bevelEnabled: true,
            bevelSize: 0.012,
            bevelThickness: 0.012,
            bevelSegments: 3,
          }),
        )
        starGeo.center()

        DAY_19_DATA.boxes.forEach((box, idx) => {
          const bx = boxPosX[idx]
          const bz = boxPosZ[idx]
          const g = new THREE.Group()
          g.position.set(bx, surfaceY, bz)

          const isVitrine = box.objectKind === 'star'
          const boxMat = track(
            new THREE.MeshStandardMaterial({
              map: idx === 0 || idx === 3 ? track(createVelvetTexture(box.boxColor)) : idx === 2 ? walnutTex : null,
              color: idx === 0 || idx === 3 ? '#ffffff' : box.boxColor,
              roughness: idx === 2 ? 0.36 : 0.78,
              metalness: idx === 2 ? 0.1 : 0.04,
            }),
          )
          const ribMat = track(
            new THREE.MeshStandardMaterial({ color: box.ribbonColor, roughness: 0.32, metalness: 0.38 }),
          )

          const lidPivot = new THREE.Group()
          if (isVitrine) {
            // Luxury circular brass pedestal + removable crystal dome vitrine
            const baseDisk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.25, 0.27, 0.06, 24)), brassMat)
            baseDisk.position.y = 0.03
            baseDisk.userData.boxId = box.id
            g.add(baseDisk)
            interactiveMeshes.push(baseDisk)

            const dome = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.22, 0.34, 24)), glassMat)
            dome.position.y = 0.22
            dome.userData.boxId = box.id
            const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.035, 12, 10)), brassMat)
            finial.position.y = 0.4
            lidPivot.add(dome, finial)
            interactiveMeshes.push(dome)
            g.add(lidPivot)
          } else {
            const w = idx === 2 ? 0.48 : 0.46
            const h = idx === 0 ? 0.28 : 0.3
            const d = 0.44
            const body = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), boxMat)
            body.position.y = h / 2
            body.castShadow = true
            body.userData.boxId = box.id
            g.add(body)
            interactiveMeshes.push(body)

            const ribV = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, h + 0.008, d + 0.012)), ribMat)
            ribV.position.y = h / 2
            const ribH = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.012, h + 0.008, 0.055)), ribMat)
            ribH.position.y = h / 2
            g.add(ribV, ribH)

            lidPivot.position.set(0, h, -d / 2)
            const lid = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.03, 0.065, d + 0.03)), boxMat)
            lid.position.set(0, 0.025, d / 2)
            lid.userData.boxId = box.id
            const bowKnot = new THREE.Mesh(track(new THREE.SphereGeometry(0.038, 10, 10)), ribMat)
            bowKnot.position.set(0, 0.072, d / 2)
            const l1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.055, 0.016, 8, 16)), ribMat)
            l1.position.set(-0.055, 0.075, d / 2)
            l1.rotation.y = 0.3
            const l2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.055, 0.016, 8, 16)), ribMat)
            l2.position.set(0.055, 0.075, d / 2)
            l2.rotation.y = -0.3
            lidPivot.add(lid, bowKnot, l1, l2)
            interactiveMeshes.push(lid)
            g.add(lidPivot)
          }

          // BESPOKE REVEALED GIFT OBJECT INSIDE EACH BOX
          const giftGroup = new THREE.Group()
          giftGroup.position.y = 0.2

          if (box.objectKind === 'cloud') {
            // Crystal decorative cloud
            const crystalMat = track(
              new THREE.MeshPhysicalMaterial({
                color: '#f2f7ff',
                transparent: true,
                opacity: 0.85,
                roughness: 0.06,
                clearcoat: 1,
                envMapIntensity: 1.7,
              }),
            )
            for (const [cx, cy, r] of [
              [-0.08, 0.02, 0.075],
              [0, 0.06, 0.095],
              [0.085, 0.025, 0.072],
            ] as Array<[number, number, number]>) {
              const puff = new THREE.Mesh(track(new THREE.SphereGeometry(r, 16, 14)), crystalMat)
              puff.position.set(cx, cy, 0)
              giftGroup.add(puff)
            }
          } else if (box.objectKind === 'globe') {
            // Detailed brass & ocean terrestrial globe
            const globeStand = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.012, 8, 28, Math.PI)), brassMat)
            globeStand.rotation.z = -Math.PI / 2
            const globeSphere = new THREE.Mesh(
              track(new THREE.SphereGeometry(0.115, 22, 18)),
              track(new THREE.MeshStandardMaterial({ color: '#5b8ba8', roughness: 0.35, metalness: 0.15 })),
            )
            const continentMat = track(new THREE.MeshStandardMaterial({ color: '#c8a66e', roughness: 0.5 }))
            for (const [la, lo, r] of [
              [0.3, 0.5, 0.055],
              [-0.4, 2.1, 0.06],
              [0.5, -1.6, 0.052],
            ] as Array<[number, number, number]>) {
              const patch = new THREE.Mesh(track(new THREE.SphereGeometry(r, 10, 10)), continentMat)
              patch.scale.set(1, 0.7, 0.3)
              patch.position.setFromSphericalCoords(0.095, Math.PI / 2 - la, lo)
              globeSphere.add(patch)
            }
            giftGroup.add(globeStand, globeSphere)
          } else if (box.objectKind === 'clock') {
            // Classical antique gold timepiece
            const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 24)), brassMat)
            rim.rotation.x = Math.PI / 2
            const dial = new THREE.Mesh(
              track(new THREE.CircleGeometry(0.125, 24)),
              track(new THREE.MeshBasicMaterial({ map: clockFaceTex })),
            )
            dial.position.z = 0.028
            const bellRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.008, 8, 14)), brassMat)
            bellRing.position.y = 0.165
            giftGroup.add(rim, dial, bellRing)
          } else if (box.objectKind === 'plush_heart') {
            // Soft dusty-rose velvet plush heart
            const plushMat = track(
              new THREE.MeshStandardMaterial({
                map: track(createVelvetTexture('#e27a96')),
                roughness: 0.92,
                emissive: '#75253d',
                emissiveIntensity: 0.25,
              }),
            )
            const heartMesh = new THREE.Mesh(heartGeo, plushMat)
            heartMesh.scale.setScalar(0.95)
            giftGroup.add(heartMesh)
          } else {
            // Glowing champagne-gold sculpted star
            const starMat = track(
              new THREE.MeshStandardMaterial({
                color: '#ffe399',
                emissive: '#f5b84d',
                emissiveIntensity: 1.5,
                roughness: 0.18,
                metalness: 0.72,
              }),
            )
            const starMesh = new THREE.Mesh(starGeo, starMat)
            giftGroup.add(starMesh)
          }

          giftGroup.scale.setScalar(0.001)
          g.add(giftGroup)

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: '#ffe2aa',
                transparent: true,
                opacity: 0,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.position.y = 0.44
          halo.scale.set(0.68, 0.68, 1)
          g.add(halo)

          scene.add(g)
          boxesCtrl.push({ id: box.id, lidPivot, giftGroup, halo, isVitrine })
        })

        // Warm dust sparkles in boutique
        const dustCount = 45
        const dustPos = new Float32Array(dustCount * 3)
        for (let i = 0; i < dustCount; i++) {
          dustPos[i * 3] = (Math.random() - 0.5) * 5.2
          dustPos[i * 3 + 1] = 0.9 + Math.random() * 2.1
          dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.6
        }
        const dustGeo = track(new THREE.BufferGeometry())
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
        const dust = new THREE.Points(
          dustGeo,
          track(new THREE.PointsMaterial({ color: '#ffefc2', size: 0.065, map: glowTex, transparent: true, opacity: 0.68, depthWrite: false })),
        )
        scene.add(dust)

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
            const id = hits[0].object.userData.boxId as number | undefined
            if (typeof id === 'number') propsRef.current.onOpenBox(id)
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { started, openedBoxIds, activeBoxId, allDone } = propsRef.current
            const portrait = isPortrait()
            const opened = new Set(openedBoxIds)

            boxesCtrl.forEach((ctrl, idx) => {
              const isOpen = opened.has(ctrl.id)
              const isActive = activeBoxId === ctrl.id
              if (ctrl.isVitrine) {
                ctrl.lidPivot.position.y = THREE.MathUtils.lerp(ctrl.lidPivot.position.y, isOpen ? 0.56 : 0, 0.1)
                ctrl.lidPivot.position.z = THREE.MathUtils.lerp(ctrl.lidPivot.position.z, isOpen ? -0.35 : 0, 0.1)
              } else {
                ctrl.lidPivot.rotation.x = THREE.MathUtils.lerp(ctrl.lidPivot.rotation.x, isOpen ? -1.48 : 0, 0.1)
              }

              const targetScale = isOpen ? (isActive ? 1.18 : 1.0) : 0.001
              const curS = THREE.MathUtils.lerp(ctrl.giftGroup.scale.x, targetScale, 0.1)
              ctrl.giftGroup.scale.setScalar(curS)
              ctrl.giftGroup.position.y = isOpen ? 0.44 + Math.sin(elapsed * 2 + idx) * 0.032 : 0.18
              ctrl.giftGroup.rotation.y = elapsed * 0.55 + idx
              ctrl.halo.material.opacity = isActive ? 0.84 : isOpen ? 0.36 : 0
            })

            dust.rotation.y = elapsed * 0.025

            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.22) * 0.22, portrait ? 2.28 : 2.15, portrait ? 5.65 : 4.45)
              desiredLook.set(0, 1.38, -0.35)
            } else if (activeBoxId !== null) {
              const idx = Math.max(0, activeBoxId - 1)
              const tx = boxPosX[idx]
              desiredCam.set(tx * 0.55, portrait ? 2.12 : 1.98, portrait ? 4.25 : 3.25)
              desiredLook.set(tx * 0.72, 1.32, 0.05)
            } else if (allDone) {
              desiredCam.set(Math.sin(elapsed * 0.26) * 0.5, portrait ? 2.24 : 2.05, portrait ? 5.1 : 3.95)
              desiredLook.set(0, 1.38, -0.1)
            } else {
              desiredCam.set(Math.sin(elapsed * 0.2) * 0.18, portrait ? 2.22 : 2.05, portrait ? 5.15 : 3.9)
              desiredLook.set(0, 1.3, 0.02)
            }
            camera.position.lerp(desiredCam, 0.06)
            lookAtTarget.lerp(desiredLook, 0.06)
            camera.lookAt(lookAtTarget)
          },
        }
      }}
    />
  )
}
