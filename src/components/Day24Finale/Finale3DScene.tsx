import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_24_DATA } from '../../data/days17to24'
import {
  WebGLStageShell,
  createMarbleTexture,
  createRadialGlowTexture,
  createStarShape,
  createVelvetTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Finale3DSceneProps {
  started: boolean
  discoveredOrnaments: number[]
  allOrnamentsLit: boolean
  boxOpened: boolean
  finaleCompleted: boolean
  onSelectOrnament: (dayRef: number) => void
  onTapGiftBox: () => void
}

function createParaGabiTagTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fcf6eb'
  ctx.fillRect(0, 0, 256, 128)
  ctx.strokeStyle = '#c89b52'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 240, 112)
  ctx.fillStyle = '#6d1e35'
  ctx.font = 'italic 600 34px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('Para Gabi', 128, 66)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Finale3DScene(props: Finale3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Sala europea navideña en 3D con chimenea encendida, árbol de Navidad orgánico y caja de regalo Para Gabi"
      fallbackTitle={DAY_24_DATA.title}
      fallbackBody="Enciende los ocho adornos de nuestro árbol y toca la caja de regalo para descubrir tu carta de Navidad."
      bgClass="bg-[#28171f]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#23151c')
        scene.fog = new THREE.FogExp2('#23151c', 0.028)

        camera.position.set(0, 2.25, 5.4)
        const lookAtTarget = new THREE.Vector3(0, 1.32, -0.4)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 248, 224, 1)', 'rgba(238, 186, 108, 0.48)'))
        const woodTex = track(createWoodGrainTexture('#5e3b2c', '#3c2116'))
        woodTex.repeat.set(3, 3)
        const marbleTex = track(createMarbleTexture('#f7efe5', '#d5c2b8'))
        const wineVelvetTex = track(createVelvetTexture('#6e1e36'))
        const roseVelvetTex = track(createVelvetTexture('#c98798'))

        // Multi-layer Cozy Christmas Evening Lighting
        scene.add(new THREE.HemisphereLight('#ffe9cf', '#4b2a34', 0.95))

        const warmRoomLight = new THREE.DirectionalLight('#ffe4ba', 1.15)
        warmRoomLight.position.set(2.2, 4.6, 3.6)
        warmRoomLight.castShadow = true
        warmRoomLight.shadow.mapSize.set(1024, 1024)
        warmRoomLight.shadow.bias = -0.0008
        scene.add(warmRoomLight)

        const hearthFireLight = new THREE.PointLight('#ff9440', 1.95, 6.5, 1.45)
        hearthFireLight.position.set(-1.95, 0.72, -0.95)
        scene.add(hearthFireLight)

        const treeLight = new THREE.PointLight('#ffde9e', 1.35, 6.5, 1.4)
        treeLight.position.set(0, 1.9, -0.35)
        scene.add(treeLight)

        const boxHaloLight = new THREE.PointLight('#ffe7b3', 0.2, 4.5, 1.4)
        boxHaloLight.position.set(0.32, 0.65, 1.05)
        scene.add(boxHaloLight)

        // Materials
        const floorMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.48 }))
        const creamWallMat = track(new THREE.MeshStandardMaterial({ color: '#f5ebe1', roughness: 0.85 }))
        const trimMat = track(new THREE.MeshStandardMaterial({ color: '#fff8ef', roughness: 0.62 }))
        const marbleMat = track(new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.26, metalness: 0.05 }))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#ddb66d', roughness: 0.2, metalness: 0.88, envMapIntensity: 1.45 }),
        )
        const wineVelvetMat = track(new THREE.MeshStandardMaterial({ map: wineVelvetTex, roughness: 0.88 }))
        const roseVelvetMat = track(new THREE.MeshStandardMaterial({ map: roseVelvetTex, roughness: 0.9 }))
        const pineDarkMat = track(new THREE.MeshStandardMaterial({ color: '#244831', roughness: 0.84 }))
        const pineMidMat = track(new THREE.MeshStandardMaterial({ color: '#315c3f', roughness: 0.8 }))

        // ROOM ARCHITECTURE: HARDWOOD FLOOR, AREA RUG, CREAM WAINSCOTING WALLS
        const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(15, 12)), floorMat)
        floor.rotation.x = -Math.PI / 2
        floor.receiveShadow = true
        scene.add(floor)

        const rug = new THREE.Mesh(
          track(new THREE.BoxGeometry(5.6, 0.025, 3.6)),
          track(new THREE.MeshStandardMaterial({ color: '#efe2dc', roughness: 0.95 })),
        )
        rug.position.set(0, 0.013, 0.25)
        rug.receiveShadow = true
        scene.add(rug)

        const rugInnerBorder = new THREE.Mesh(
          track(new THREE.BoxGeometry(5.2, 0.028, 3.2)),
          track(new THREE.MeshStandardMaterial({ color: '#8a394e', roughness: 0.92 })),
        )
        rugInnerBorder.position.set(0, 0.015, 0.25)
        scene.add(rugInnerBorder)
        const rugCenterCream = new THREE.Mesh(
          track(new THREE.BoxGeometry(4.95, 0.03, 2.95)),
          track(new THREE.MeshStandardMaterial({ color: '#f5eae2', roughness: 0.95 })),
        )
        rugCenterCream.position.set(0, 0.016, 0.25)
        scene.add(rugCenterCream)

        const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(14, 7)), creamWallMat)
        backWall.position.set(0, 3.2, -1.85)
        backWall.receiveShadow = true
        scene.add(backWall)

        const baseboard = new THREE.Mesh(track(new THREE.BoxGeometry(14, 0.2, 0.06)), trimMat)
        baseboard.position.set(0, 0.1, -1.82)
        scene.add(baseboard)

        // CLASSICAL MARBLE FIREPLACE (Left back) WITH FLICKERING FLAMES, GARLAND & STOCKINGS
        const fpGroup = new THREE.Group()
        fpGroup.position.set(-2.05, 0, -1.48)
        fpGroup.rotation.y = 0.24

        const fpSurround = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 1.48, 0.56)), marbleMat)
        fpSurround.position.y = 0.74
        fpSurround.castShadow = true
        const fpHearth = new THREE.Mesh(track(new THREE.BoxGeometry(2.02, 0.08, 0.76)), marbleMat)
        fpHearth.position.set(0, 0.04, 0.08)
        const fpMantel = new THREE.Mesh(track(new THREE.BoxGeometry(1.98, 0.1, 0.68)), marbleMat)
        fpMantel.position.set(0, 1.52, 0.05)
        const fpFirebox = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.95, 0.88, 0.36)),
          track(new THREE.MeshStandardMaterial({ color: '#211314', roughness: 0.95 })),
        )
        fpFirebox.position.set(0, 0.48, 0.14)
        fpGroup.add(fpSurround, fpHearth, fpMantel, fpFirebox)

        // Flickering fire flames & logs
        const flames: THREE.Mesh[] = []
        for (const [fx, fh, col] of [
          [-0.14, 0.34, '#ff7d26'],
          [0.02, 0.42, '#ffb642'],
          [0.16, 0.3, '#ff6d1f'],
        ] as Array<[number, number, string]>) {
          const fl = new THREE.Mesh(
            track(new THREE.ConeGeometry(0.11, fh, 10)),
            track(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2 })),
          )
          fl.position.set(fx, 0.28 + fh / 2, 0.22)
          fpGroup.add(fl)
          flames.push(fl)
        }

        // Mantel pine garland + 2 Christmas stockings
        for (let i = 0; i < 9; i++) {
          const sprig = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.08, 0)), pineMidMat)
          sprig.scale.set(1.4, 0.7, 0.7)
          sprig.position.set(-0.78 + i * 0.195, 1.62, 0.24)
          fpGroup.add(sprig)
        }
        for (const sx of [-0.52, 0.52]) {
          const sock = new THREE.Mesh(track(new THREE.BoxGeometry(0.15, 0.28, 0.05)), wineVelvetMat)
          sock.position.set(sx, 1.32, 0.32)
          const cuff = new THREE.Mesh(track(new THREE.BoxGeometry(0.17, 0.07, 0.06)), trimMat)
          cuff.position.set(sx, 1.44, 0.32)
          fpGroup.add(sock, cuff)
        }
        scene.add(fpGroup)

        // TALL SNOWY WINDOW WITH VELVET DRAPERY (Right back)
        const winGroup = new THREE.Group()
        winGroup.position.set(2.25, 2.05, -1.78)
        const winSky = new THREE.Mesh(
          track(new THREE.PlaneGeometry(1.45, 2.35)),
          track(new THREE.MeshBasicMaterial({ color: '#182440' })),
        )
        const winFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.6, 2.5, 0.05)), trimMat)
        winFrame.position.z = -0.02
        winGroup.add(winSky, winFrame)
        for (const mx of [-0.36, 0.36]) {
          const mv = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 2.35, 0.03)), trimMat)
          mv.position.set(mx, 0, 0.015)
          winGroup.add(mv)
        }
        for (const side of [-1, 1]) {
          for (let f = 0; f < 3; f++) {
            const curtain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.09, 2.75, 10)), wineVelvetMat)
            curtain.position.set(side * (0.68 + f * 0.09), -0.1, 0.08)
            winGroup.add(curtain)
          }
        }
        scene.add(winGroup)

        // Snowfall outside right window + subtle floating warmth particles inside room
        const snowPos = new Float32Array(70 * 3)
        for (let i = 0; i < 70; i++) {
          snowPos[i * 3] = 1.55 + Math.random() * 1.4
          snowPos[i * 3 + 1] = 0.9 + Math.random() * 2.3
          snowPos[i * 3 + 2] = -1.74
        }
        const snowGeo = track(new THREE.BufferGeometry())
        snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3))
        scene.add(
          new THREE.Points(
            snowGeo,
            track(new THREE.PointsMaterial({ color: '#ffffff', size: 0.05, map: glowTex, transparent: true, opacity: 0.85, depthWrite: false })),
          ),
        )

        // PLUSH VELVET SOFA WITH PILLOWS & COFFEE TABLE (Right-side lounge area)
        const sofaGroup = new THREE.Group()
        sofaGroup.position.set(2.05, 0.025, 0.45)
        sofaGroup.rotation.y = -0.82
        const sSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.28, 0.72)), roseVelvetMat)
        sSeat.position.y = 0.24
        sSeat.castShadow = true
        const sBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 0.56, 0.2)), roseVelvetMat)
        sBack.position.set(0, 0.54, -0.26)
        const sPillowL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.26, 0.12)), trimMat)
        sPillowL.position.set(-0.46, 0.48, -0.06)
        sPillowL.rotation.z = 0.18
        const sPillowR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.26, 0.12)), wineVelvetMat)
        sPillowR.position.set(0.46, 0.48, -0.06)
        sPillowR.rotation.z = -0.18
        sofaGroup.add(sSeat, sBack, sPillowL, sPillowR)
        scene.add(sofaGroup)

        // Coffee table with sweet platter & candles in front-left lounge
        const coffeeTable = new THREE.Group()
        coffeeTable.position.set(-1.55, 0.025, 0.92)
        const ctTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 24)), marbleMat)
        ctTop.position.y = 0.36
        const ctStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.18, 0.34, 16)), brassMat)
        ctStem.position.y = 0.18
        const tray = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.018, 20)), brassMat)
        tray.position.y = 0.39
        const candle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12)), trimMat)
        candle.position.set(-0.06, 0.46, 0)
        coffeeTable.add(ctTop, ctStem, tray, candle)
        scene.add(coffeeTable)

        // TRUE MULTI-BRANCH ORGANIC CHRISTMAS TREE (NO stacked cones!)
        const treeGroup = new THREE.Group()
        treeGroup.position.set(0, 0.025, -0.58)

        const treeSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.86, 0.92, 0.03, 32)), wineVelvetMat)
        treeSkirt.position.y = 0.015
        const treeStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 0.22, 14)), brassMat)
        treeStand.position.y = 0.11
        const treeTrunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.12, 2.35, 12)), track(new THREE.MeshStandardMaterial({ color: '#472a1c', roughness: 0.88 })))
        treeTrunk.position.y = 1.25
        treeGroup.add(treeSkirt, treeStand, treeTrunk)

        // Multi-branch organic bough tiers + string fairy lights + velvet bows
        const branchGeo = track(new THREE.DodecahedronGeometry(0.26, 1))
        const fairyLights: THREE.Mesh[] = []
        for (let tier = 0; tier < 8; tier++) {
          const y = 0.48 + tier * 0.28
          const r = 1.02 - tier * 0.115
          const boughs = 11 - Math.floor(tier * 0.7)
          for (let b = 0; b < boughs; b++) {
            const a = (b / boughs) * Math.PI * 2 + tier * 0.42
            const bough = new THREE.Mesh(branchGeo, (b + tier) % 2 === 0 ? pineDarkMat : pineMidMat)
            bough.scale.set(1.38 - tier * 0.09, 0.4, 0.82)
            bough.position.set(Math.cos(a) * r * 0.68, y, Math.sin(a) * r * 0.68)
            bough.rotation.set(0.24, -a, 0)
            bough.castShadow = true
            treeGroup.add(bough)

            if (b % 2 === 0 && tier < 7) {
              const bulb = new THREE.Mesh(
                track(new THREE.SphereGeometry(0.022, 8, 8)),
                track(new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcc69', emissiveIntensity: 1.6 })),
              )
              bulb.position.set(Math.cos(a + 0.12) * r * 0.94, y - 0.03, Math.sin(a + 0.12) * r * 0.94)
              treeGroup.add(bulb)
              fairyLights.push(bulb)
            }
          }
        }

        // Golden Star Topper crowning the Christmas tree
        const topperGeo = track(
          new THREE.ExtrudeGeometry(createStarShape(0.2, 0.085, 5), {
            depth: 0.04,
            bevelEnabled: true,
            bevelSize: 0.012,
            bevelThickness: 0.012,
          }),
        )
        topperGeo.center()
        const topperMat = track(
          new THREE.MeshStandardMaterial({
            color: '#ffe49e',
            emissive: '#f7b94c',
            emissiveIntensity: 1.25,
            roughness: 0.18,
            metalness: 0.8,
          }),
        )
        const starTopper = new THREE.Mesh(topperGeo, topperMat)
        starTopper.position.set(0, 2.76, 0)
        const starHalo = new THREE.Sprite(
          track(new THREE.SpriteMaterial({ map: glowTex, color: '#ffe5a3', transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })),
        )
        starHalo.scale.set(0.85, 0.85, 1)
        starTopper.add(starHalo)
        treeGroup.add(starTopper)

        // 8 INTERACTIVE ORNAMENTS (Days 17-24) NESTLED ON FRONT-FACING BRANCHES
        const ornamentNodes: Array<{
          dayRef: number
          mesh: THREE.Mesh
          mat: THREE.MeshStandardMaterial
          halo: THREE.Sprite
        }> = []
        const interactiveObjects: THREE.Object3D[] = []

        const ornOffsets: Array<[number, number, number]> = [
          [-0.64, 0.84, 0.56],
          [0.64, 0.88, 0.55],
          [-0.48, 1.32, 0.58],
          [0.02, 1.18, 0.74],
          [0.52, 1.36, 0.54],
          [-0.36, 1.82, 0.44],
          [0.36, 1.86, 0.42],
          [0.02, 2.26, 0.34],
        ]

        DAY_24_DATA.ornaments.forEach((orn, idx) => {
          const [ox, oy, oz] = ornOffsets[idx]
          const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.03, 10)), brassMat)
          cap.position.set(ox, oy + 0.095, oz)
          treeGroup.add(cap)

          const mat = track(
            new THREE.MeshStandardMaterial({
              color: orn.color,
              emissive: orn.color,
              emissiveIntensity: 0.32,
              roughness: 0.2,
              metalness: 0.55,
              envMapIntensity: 1.4,
            }),
          )
          const bauble = new THREE.Mesh(track(new THREE.SphereGeometry(0.092, 18, 16)), mat)
          bauble.position.set(ox, oy, oz)
          bauble.userData.ornDay = orn.dayRef

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: orn.color,
                transparent: true,
                opacity: 0.28,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.scale.set(0.36, 0.36, 1)
          bauble.add(halo)

          treeGroup.add(bauble)
          ornamentNodes.push({ dayRef: orn.dayRef, mesh: bauble, mat, halo })
          interactiveObjects.push(bauble)
        })

        scene.add(treeGroup)

        // CENTRAL SCULPTED VELVET GIFT BOX ("Para Gabi") UNDER TREE ON RUG
        const giftGroup = new THREE.Group()
        giftGroup.position.set(0.28, 0.032, 0.92)
        giftGroup.rotation.y = -0.18

        const boxBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.42, 0.58)), wineVelvetMat)
        boxBody.position.y = 0.21
        boxBody.castShadow = true
        boxBody.userData.isGrandGift = true
        const ribA = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.43, 0.075)), brassMat)
        ribA.position.y = 0.21
        const ribB = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.43, 0.6)), brassMat)
        ribB.position.y = 0.21

        // "Para Gabi" calligraphed gift tag tucked gracefully on front
        const paraTag = new THREE.Mesh(
          track(new THREE.PlaneGeometry(0.26, 0.13)),
          track(new THREE.MeshBasicMaterial({ map: track(createParaGabiTagTexture()), side: THREE.DoubleSide })),
        )
        paraTag.position.set(0.18, 0.28, 0.305)
        paraTag.rotation.z = -0.12

        // Hinged velvet lid + bow loops
        const boxLidPivot = new THREE.Group()
        boxLidPivot.position.set(0, 0.42, -0.29)
        const lidMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.085, 0.62)), wineVelvetMat)
        lidMesh.position.set(0, 0.035, 0.29)
        lidMesh.castShadow = true
        lidMesh.userData.isGrandGift = true

        const bowGroup = new THREE.Group()
        bowGroup.position.set(0, 0.11, 0.29)
        const knot = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 12, 10)), brassMat)
        const loop1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.085, 0.024, 10, 20)), brassMat)
        loop1.position.x = -0.085
        loop1.rotation.y = 0.35
        const loop2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.085, 0.024, 10, 20)), brassMat)
        loop2.position.x = 0.085
        loop2.rotation.y = -0.35
        bowGroup.add(knot, loop1, loop2)

        boxLidPivot.add(lidMesh, bowGroup)
        giftGroup.add(boxBody, ribA, ribB, paraTag, boxLidPivot)

        // Glowing golden particles rising out of open box!
        const boxParticlesGeo = track(new THREE.BufferGeometry())
        const boxPartPos = new Float32Array(36 * 3)
        for (let i = 0; i < 36; i++) {
          boxPartPos[i * 3] = (Math.random() - 0.5) * 0.45
          boxPartPos[i * 3 + 1] = 0.45 + Math.random() * 0.9
          boxPartPos[i * 3 + 2] = (Math.random() - 0.5) * 0.4
        }
        boxParticlesGeo.setAttribute('position', new THREE.BufferAttribute(boxPartPos, 3))
        const boxParticles = new THREE.Points(
          boxParticlesGeo,
          track(new THREE.PointsMaterial({ color: '#ffeaaf', size: 0.085, map: glowTex, transparent: true, opacity: 0, depthWrite: false })),
        )
        giftGroup.add(boxParticles)

        scene.add(giftGroup)
        interactiveObjects.push(boxBody, lidMesh)

        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          if (!propsRef.current.started) return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(interactiveObjects, false)
          if (hits.length === 0) return
          const obj = hits[0].object
          if (typeof obj.userData.ornDay === 'number') {
            propsRef.current.onSelectOrnament(obj.userData.ornDay as number)
          } else if (obj.userData.isGrandGift) {
            propsRef.current.onTapGiftBox()
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { started, discoveredOrnaments, allOrnamentsLit, boxOpened, finaleCompleted } = propsRef.current
            const portrait = isPortrait()
            const ornSet = new Set(discoveredOrnaments)

            // Snowfall outside right window
            const sAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute
            for (let i = 0; i < 70; i++) {
              let sy = sAttr.getY(i) - 0.008
              if (sy < 0.9) sy = 3.2
              sAttr.setY(i, sy)
            }
            sAttr.needsUpdate = true

            // Fireplace flames & hearth glow
            flames.forEach((f, idx) => {
              f.scale.set(1, 0.88 + Math.sin(elapsed * 9 + idx * 1.7) * 0.22, 1)
            })
            hearthFireLight.intensity = 1.85 + Math.sin(elapsed * 8.2) * 0.25

            // Tree fairy light twinkle
            fairyLights.forEach((b, i) => {
              const m = b.material as THREE.MeshStandardMaterial
              m.emissiveIntensity = allOrnamentsLit
                ? 2.1 + Math.sin(elapsed * 3.5 + i) * 0.55
                : 1.15 + Math.sin(elapsed * 2.4 + i) * 0.55
            })

            // Interactive 8 tree ornaments glow
            ornamentNodes.forEach((n, idx) => {
              const isLit = ornSet.has(n.dayRef)
              n.mat.emissiveIntensity = isLit ? 1.85 : 0.28 + Math.sin(elapsed * 2.2 + idx) * 0.14
              n.halo.material.opacity = isLit ? 0.84 : 0.22
              const sc = isLit ? 1.18 : 0.98
              n.mesh.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14)
            })

            starTopper.rotation.y = Math.sin(elapsed * 0.6) * 0.18
            topperMat.emissiveIntensity = allOrnamentsLit ? 2.2 : 1.1

            // Gift box bow untie + velvet lid opening + golden glow particles
            boxLidPivot.rotation.x = THREE.MathUtils.lerp(boxLidPivot.rotation.x, boxOpened ? -1.45 : 0, 0.08)
            bowGroup.scale.setScalar(THREE.MathUtils.lerp(bowGroup.scale.x, boxOpened ? 0.45 : allOrnamentsLit ? 1.12 : 1.0, 0.08))
            boxHaloLight.intensity = THREE.MathUtils.lerp(
              boxHaloLight.intensity,
              boxOpened ? 1.8 : allOrnamentsLit ? 0.95 + Math.sin(elapsed * 3) * 0.2 : 0.2,
              0.08,
            )
            const partMat = boxParticles.material as THREE.PointsMaterial
            partMat.opacity = THREE.MathUtils.lerp(partMat.opacity, boxOpened ? 0.88 : 0, 0.08)
            boxParticles.rotation.y = elapsed * 0.4

            // Camera choreography
            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.2) * 0.25, portrait ? 2.25 : 2.02, portrait ? 5.95 : 4.65)
              desiredLook.set(0, 1.32, -0.45)
            } else if (finaleCompleted) {
              desiredCam.set(Math.sin(elapsed * 0.22) * 0.42, portrait ? 2.22 : 1.98, portrait ? 5.85 : 4.55)
              desiredLook.set(0, 1.38, -0.45)
            } else if (boxOpened) {
              desiredCam.set(0.32, portrait ? 1.65 : 1.48, portrait ? 3.45 : 2.65)
              desiredLook.set(0.24, 0.62, 0.72)
            } else if (allOrnamentsLit) {
              desiredCam.set(0.26, portrait ? 1.72 : 1.56, portrait ? 3.85 : 2.95)
              desiredLook.set(0.22, 0.68, 0.58)
            } else {
              desiredCam.set(Math.sin(elapsed * 0.18) * 0.16, portrait ? 2.08 : 1.88, portrait ? 5.15 : 4.05)
              desiredLook.set(0, 1.42, -0.48)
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
