import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_18_DATA } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createMarbleTexture,
  createRadialGlowTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Garden3DSceneProps {
  started: boolean
  plantedIds: number[]
  wateredIds: number[]
  wateringId: number | null
  activeSeedId: number | null
  allDone: boolean
  onPlantSeed3D: (id: number) => void
  onSelectPlot: (id: number) => void
}

const BED_LAYOUT: Array<{ x: number; z: number; rotY: number }> = [
  { x: -1.55, z: 0.72, rotY: 0.25 },
  { x: -1.92, z: -0.35, rotY: -0.2 },
  { x: -1.25, z: -1.35, rotY: 0.4 },
  { x: 1.55, z: 0.68, rotY: -0.3 },
  { x: 1.9, z: -0.38, rotY: 0.18 },
  { x: 1.25, z: -1.35, rotY: -0.4 },
]

export function Garden3DScene(props: Garden3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Jardín botánico europeo en 3D con fuente de piedra, pérgola, camino curvo y seis flores"
      fallbackTitle={DAY_18_DATA.title}
      fallbackBody="Planta y riega cada semilla para ver crecer todas las flores de nuestro jardín."
      bgClass="bg-[#efe4db]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#f4dfd2')
        scene.fog = new THREE.FogExp2('#f4dfd2', 0.032)

        camera.position.set(0, 3.25, 5.4)
        const lookAtTarget = new THREE.Vector3(0, 0.55, -0.4)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 250, 228, 1)', 'rgba(246, 206, 134, 0.45)'))
        const stoneTex = track(createMarbleTexture('#dfd5ca', '#b8ab9e'))
        stoneTex.repeat.set(2, 2)
        const woodTex = track(createWoodGrainTexture('#694534', '#492c1e'))

        // Golden-hour garden lighting
        scene.add(new THREE.HemisphereLight('#fff4de', '#55754f', 1.12))

        const sunLight = new THREE.DirectionalLight('#ffd7a1', 1.55)
        sunLight.position.set(3.8, 5.4, 3.4)
        sunLight.castShadow = true
        sunLight.shadow.mapSize.set(1024, 1024)
        sunLight.shadow.bias = -0.0008
        scene.add(sunLight)

        const pergolaRim = new THREE.PointLight('#ffe4b8', 0.95, 8, 1.5)
        pergolaRim.position.set(0, 2.35, -2.55)
        scene.add(pergolaRim)

        // Materials
        const lawnMat = track(new THREE.MeshStandardMaterial({ color: '#648957', roughness: 0.94 }))
        const mossMat = track(new THREE.MeshStandardMaterial({ color: '#4c7143', roughness: 0.92 }))
        const soilMat = track(new THREE.MeshStandardMaterial({ color: '#462c20', roughness: 0.96 }))
        const stoneMat = track(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.78 }))
        const ironMat = track(new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.42, metalness: 0.72 }))
        const woodMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.55 }))
        const terracottaMat = track(new THREE.MeshStandardMaterial({ color: '#b7684b', roughness: 0.74 }))
        const copperMat = track(
          new THREE.MeshStandardMaterial({ color: '#d08857', roughness: 0.25, metalness: 0.85, envMapIntensity: 1.4 }),
        )
        const waterMat = track(
          new THREE.MeshPhysicalMaterial({
            color: '#9ad3dc',
            transparent: true,
            opacity: 0.76,
            roughness: 0.08,
            clearcoat: 1,
            envMapIntensity: 1.6,
          }),
        )
        const stemMat = track(new THREE.MeshStandardMaterial({ color: '#3b6d41', roughness: 0.72 }))
        const leafMat = track(new THREE.MeshStandardMaterial({ color: '#4a8551', roughness: 0.65, side: THREE.DoubleSide }))

        // Contoured garden meadow terrain
        const terrainGeo = track(new THREE.PlaneGeometry(18, 15, 28, 24))
        terrainGeo.rotateX(-Math.PI / 2)
        const pos = terrainGeo.attributes.position as THREE.BufferAttribute
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i)
          const z = pos.getZ(i)
          const distFromCenter = Math.hypot(x * 0.75, z + 0.3)
          const gentleHill = Math.max(0, distFromCenter - 2.6) * 0.14 + Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.045
          pos.setY(i, gentleHill)
        }
        terrainGeo.computeVertexNormals()
        const lawn = new THREE.Mesh(terrainGeo, lawnMat)
        lawn.receiveShadow = true
        scene.add(lawn)

        // Manicured garden hedges & cypress backdrop
        for (const [hx, hz, w, h, d, ry] of [
          [-3.8, -1.6, 2.2, 1.15, 0.75, 0.35],
          [3.8, -1.6, 2.2, 1.15, 0.75, -0.35],
          [-2.8, -3.4, 2.6, 1.25, 0.85, 0.15],
          [2.8, -3.4, 2.6, 1.25, 0.85, -0.15],
        ] as Array<[number, number, number, number, number, number]>) {
          const hedge = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.6, 1)), mossMat)
          hedge.scale.set(w, h, d)
          hedge.position.set(hx, 0.45, hz)
          hedge.rotation.y = ry
          hedge.castShadow = true
          scene.add(hedge)
        }

        // Natural curved stone walkway down the center
        for (let i = 0; i < 12; i++) {
          const t = i / 11
          const pz = 2.4 - t * 4.2
          const px = Math.sin(t * Math.PI * 1.4) * 0.24
          const stone = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.35, 0.055, 7)), stoneMat)
          stone.scale.set(1.22, 1, 0.76)
          stone.position.set(px, 0.028, pz)
          stone.rotation.y = i * 0.7
          stone.receiveShadow = true
          scene.add(stone)
        }

        // TIERED CLASSICAL STONE WATER FOUNTAIN (Center focal point behind path)
        const fountainGroup = new THREE.Group()
        fountainGroup.position.set(0, 0, -2.1)
        const poolWall = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.02, 0.26, 28)), stoneMat)
        poolWall.position.y = 0.13
        poolWall.castShadow = true
        poolWall.receiveShadow = true
        const poolWater = new THREE.Mesh(track(new THREE.CylinderGeometry(0.86, 0.86, 0.05, 28)), waterMat)
        poolWater.position.y = 0.23
        const colPts = [
          new THREE.Vector2(0.24, 0),
          new THREE.Vector2(0.18, 0.15),
          new THREE.Vector2(0.12, 0.48),
          new THREE.Vector2(0.46, 0.62),
          new THREE.Vector2(0.48, 0.68),
          new THREE.Vector2(0.11, 0.74),
          new THREE.Vector2(0.08, 0.96),
          new THREE.Vector2(0.14, 1.04),
        ]
        const fountainCol = new THREE.Mesh(track(new THREE.LatheGeometry(colPts, 24)), stoneMat)
        fountainCol.position.y = 0.12
        fountainCol.castShadow = true
        const topBowlWater = new THREE.Mesh(track(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 20)), waterMat)
        topBowlWater.position.y = 0.79
        fountainGroup.add(poolWall, poolWater, fountainCol, topBowlWater)

        // Shimmering water droplets arching from fountain top
        const fountainDrops: THREE.Mesh[] = []
        const dropGeo = track(new THREE.SphereGeometry(0.018, 6, 6))
        for (let i = 0; i < 16; i++) {
          const drop = new THREE.Mesh(dropGeo, waterMat)
          drop.userData.phase = (i / 16) * Math.PI * 2
          fountainGroup.add(drop)
          fountainDrops.push(drop)
        }
        scene.add(fountainGroup)

        // WROUGHT-IRON ARCHED FLORAL PERGOLA AT GARDEN BACKDROP
        const pergolaGroup = new THREE.Group()
        pergolaGroup.position.set(0, 0, -2.95)
        for (const px of [-1.25, 1.25]) {
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.045, 2.05, 10)), ironMat)
          post.position.set(px, 1.02, 0)
          post.castShadow = true
          pergolaGroup.add(post)
        }
        const arch = new THREE.Mesh(track(new THREE.TorusGeometry(1.25, 0.042, 10, 32, Math.PI)), ironMat)
        arch.position.set(0, 2.04, 0)
        pergolaGroup.add(arch)
        // Climbing vines & soft pink blooms along the archway
        for (let i = 0; i < 13; i++) {
          const t = (i / 12) * Math.PI
          const vx = Math.cos(t) * 1.26
          const vy = 2.04 + Math.sin(t) * 1.26
          const vineLeaf = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.09, 0)), mossMat)
          vineLeaf.position.set(vx, vy, (i % 2 === 0 ? 1 : -1) * 0.05)
          pergolaGroup.add(vineLeaf)
          if (i % 2 === 0) {
            const rose = buildBotanicalFlower('rosa', '#eb93ab', '#fae1e9', track)
            rose.scale.setScalar(0.55)
            rose.position.set(vx, vy, 0.08)
            pergolaGroup.add(rose)
          }
        }
        scene.add(pergolaGroup)

        // WROUGHT-IRON & WOOD GARDEN BENCH (Left foreground edge) + TERRACOTTA PLANTERS
        const bench = new THREE.Group()
        bench.position.set(-2.65, 0.02, 1.25)
        bench.rotation.y = 0.85
        for (const sy of [0.36, 0.42]) {
          const slat = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.035, 0.36)), woodMat)
          slat.position.set(0, sy, 0)
          bench.add(slat)
        }
        const backRest = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.28, 0.04)), woodMat)
        backRest.position.set(0, 0.66, -0.17)
        backRest.rotation.x = -0.14
        bench.add(backRest)
        for (const bx of [-0.46, 0.46]) {
          const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.72, 0.38)), ironMat)
          leg.position.set(bx, 0.36, 0)
          bench.add(leg)
        }
        scene.add(bench)

        // Two terracotta pots flanking the archway path with decorative mini-tulips
        for (const [tx, tz] of [
          [-0.88, -1.75],
          [0.88, -1.75],
        ] as Array<[number, number]>) {
          const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.11, 0.24, 14)), terracottaMat)
          pot.position.set(tx, 0.12, tz)
          pot.castShadow = true
          scene.add(pot)
          const fl = buildBotanicalFlower('tulipan', '#f2a4b8', '#fde4eb', track)
          fl.scale.setScalar(0.62)
          fl.position.set(tx, 0.32, tz)
          scene.add(fl)
        }

        // SIX ORGANIC STONE-BORDERED FLOWERBEDS & MULTI-PETAL BOTANICAL FLOWERS
        const flowerPlots: Array<{
          id: number
          group: THREE.Group
          soilMound: THREE.Mesh
          sproutGroup: THREE.Group
          bloomGroup: THREE.Group
          halo: THREE.Sprite
          worldPos: THREE.Vector3
        }> = []
        const interactiveMeshes: THREE.Object3D[] = []

        const leafShape = new THREE.Shape()
        leafShape.moveTo(0, 0)
        leafShape.bezierCurveTo(-0.08, 0.08, -0.06, 0.22, 0, 0.3)
        leafShape.bezierCurveTo(0.06, 0.22, 0.08, 0.08, 0, 0)
        const leafGeo = track(new THREE.ShapeGeometry(leafShape))

        DAY_18_DATA.seeds.forEach((seed, idx) => {
          const lay = BED_LAYOUT[idx]
          const g = new THREE.Group()
          g.position.set(lay.x, 0, lay.z)
          g.rotation.y = lay.rotY

          // Organic irregular cobblestone ring border
          for (let s = 0; s < 11; s++) {
            const a = (s / 11) * Math.PI * 2
            const r = 0.44 + (s % 2) * 0.03
            const borderRock = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.09, 0)), stoneMat)
            borderRock.scale.set(1.25, 0.62, 0.9)
            borderRock.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.86)
            borderRock.rotation.y = a
            g.add(borderRock)
          }

          const soilMound = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 16, 10)), soilMat)
          soilMound.scale.set(1, 0.26, 0.86)
          soilMound.position.y = 0.04
          soilMound.receiveShadow = true
          soilMound.userData.plotId = seed.id
          g.add(soilMound)
          interactiveMeshes.push(soilMound)

          // Seedling sprout group
          const sproutGroup = new THREE.Group()
          const sStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.18, 8)), stemMat)
          sStem.position.y = 0.12
          sproutGroup.add(sStem)
          for (const side of [-1, 1]) {
            const sl = new THREE.Mesh(leafGeo, leafMat)
            sl.scale.setScalar(0.55)
            sl.position.set(0, 0.16, 0)
            sl.rotation.set(0.75 * side, side * 0.4, side * 0.6)
            sproutGroup.add(sl)
          }
          sproutGroup.scale.setScalar(0.001)
          g.add(sproutGroup)

          // Full botanical bloom group (tall curved stem + leaves + sculpted main blossom + companion bud)
          const bloomGroup = new THREE.Group()
          const stemCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.06, 0),
            new THREE.Vector3(0.03, 0.34, 0.02),
            new THREE.Vector3(0, 0.62, 0),
          ])
          const stemTube = new THREE.Mesh(track(new THREE.TubeGeometry(stemCurve, 12, 0.022, 8, false)), stemMat)
          stemTube.castShadow = true
          bloomGroup.add(stemTube)

          for (const [ang, h] of [
            [0.3, 0.2],
            [-2.4, 0.3],
            [1.9, 0.24],
          ]) {
            const l = new THREE.Mesh(leafGeo, leafMat)
            l.position.set(0, h, 0)
            l.rotation.set(0.95, ang, 0.25)
            bloomGroup.add(l)
          }

          const head = buildBotanicalFlower(seed.flowerKind, seed.petalColor, seed.secondaryColor, track)
          head.scale.setScalar(1.48)
          head.position.set(0, 0.62, 0)
          head.userData.plotId = seed.id
          bloomGroup.add(head)

          // Companion smaller blossom beside main flower so beds feel lush & natural
          const companion = buildBotanicalFlower(seed.flowerKind, seed.secondaryColor, seed.petalColor, track)
          companion.scale.setScalar(0.78)
          companion.position.set(0.14, 0.38, 0.08)
          companion.rotation.z = -0.25
          bloomGroup.add(companion)

          interactiveMeshes.push(head)

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: seed.petalColor,
                transparent: true,
                opacity: 0,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.position.set(0, 0.66, 0)
          halo.scale.set(0.85, 0.85, 1)
          bloomGroup.add(halo)

          bloomGroup.scale.setScalar(0.001)
          g.add(bloomGroup)

          scene.add(g)
          flowerPlots.push({
            id: seed.id,
            group: g,
            soilMound,
            sproutGroup,
            bloomGroup,
            halo,
            worldPos: new THREE.Vector3(lay.x, 0, lay.z),
          })
        })

        // COPPER & BRASS VINTAGE WATERING CAN + STREAMING DROPLETS
        const canGroup = new THREE.Group()
        const canBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.145, 0.24, 18)), copperMat)
        canBody.castShadow = true
        const canCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.014, 8, 18)), copperMat)
        canCollar.rotation.x = Math.PI / 2
        canCollar.position.y = 0.12
        const canSpout = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.028, 0.26, 10)), copperMat)
        canSpout.position.set(0.18, 0.06, 0)
        canSpout.rotation.z = -0.82
        const canRose = new THREE.Mesh(track(new THREE.ConeGeometry(0.042, 0.045, 12)), copperMat)
        canRose.position.set(0.28, 0.15, 0)
        canRose.rotation.z = -2.35
        const canHandle = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.016, 8, 18, Math.PI * 1.25)), copperMat)
        canHandle.position.set(-0.08, 0.08, 0)
        canHandle.rotation.z = 0.8
        canGroup.add(canBody, canCollar, canSpout, canRose, canHandle)
        canGroup.position.set(2.45, 0.14, 1.38)
        scene.add(canGroup)

        // Animated watering stream
        const pourDrops: THREE.Mesh[] = []
        for (let i = 0; i < 8; i++) {
          const d = new THREE.Mesh(dropGeo, waterMat)
          d.visible = false
          scene.add(d)
          pourDrops.push(d)
        }

        // ANIMATED BUTTERFLIES + WARM SUNLIT POLLEN PARTICLES
        const butterflies: Array<{ group: THREE.Group; lWing: THREE.Mesh; rWing: THREE.Mesh; phase: number; center: THREE.Vector3 }> = []
        const wingShape = new THREE.Shape()
        wingShape.moveTo(0, 0)
        wingShape.bezierCurveTo(0.05, 0.06, 0.1, 0.04, 0.08, 0)
        wingShape.bezierCurveTo(0.07, -0.05, 0.02, -0.04, 0, 0)
        const wingGeo = track(new THREE.ShapeGeometry(wingShape))
        const wingMat = track(
          new THREE.MeshStandardMaterial({
            color: '#f5cb78',
            emissive: '#e59a45',
            emissiveIntensity: 0.45,
            side: THREE.DoubleSide,
          }),
        )
        for (let i = 0; i < 4; i++) {
          const bg = new THREE.Group()
          const lWing = new THREE.Mesh(wingGeo, wingMat)
          lWing.rotation.x = Math.PI / 2
          const rWing = new THREE.Mesh(wingGeo, wingMat)
          rWing.rotation.x = Math.PI / 2
          rWing.scale.x = -1
          bg.add(lWing, rWing)
          scene.add(bg)
          butterflies.push({
            group: bg,
            lWing,
            rWing,
            phase: i * 1.5,
            center: new THREE.Vector3((i % 2 === 0 ? -1 : 1) * (1.1 + i * 0.2), 1.05 + i * 0.12, 0.4 - i * 0.5),
          })
        }

        const dustGeo = track(new THREE.BufferGeometry())
        const dustCount = 55
        const dustPos = new Float32Array(dustCount * 3)
        for (let i = 0; i < dustCount; i++) {
          dustPos[i * 3] = (Math.random() - 0.5) * 6.5
          dustPos[i * 3 + 1] = 0.25 + Math.random() * 2.4
          dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5.2
        }
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
        const dustPts = new THREE.Points(
          dustGeo,
          track(new THREE.PointsMaterial({ color: '#fff3c4', size: 0.08, map: glowTex, transparent: true, opacity: 0.72, depthWrite: false })),
        )
        scene.add(dustPts)

        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          if (!propsRef.current.started) return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(interactiveMeshes, true)
          if (hits.length > 0) {
            let cur: THREE.Object3D | null = hits[0].object
            while (cur && cur.userData.plotId === undefined) cur = cur.parent
            const id = cur?.userData.plotId as number | undefined
            if (typeof id === 'number') {
              if (!propsRef.current.plantedIds.includes(id)) propsRef.current.onPlantSeed3D(id)
              else propsRef.current.onSelectPlot(id)
            }
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { started, plantedIds, wateredIds, wateringId, activeSeedId, allDone } = propsRef.current
            const portrait = isPortrait()
            const planted = new Set(plantedIds)
            const watered = new Set(wateredIds)

            // Fountain droplets animation
            fountainDrops.forEach((drop, idx) => {
              const cycle = ((elapsed * 1.15 + idx / 16) % 1)
              const ang = (idx / 16) * Math.PI * 2
              const r = 0.08 + cycle * 0.68
              const h = 1.05 + cycle * 0.35 - cycle * cycle * 1.15
              drop.position.set(Math.cos(ang) * r, Math.max(0.24, h), Math.sin(ang) * r)
            })

            // Plots growth & active highlight
            flowerPlots.forEach((p, idx) => {
              const isPlanted = planted.has(p.id)
              const isWatered = watered.has(p.id)
              const isActive = activeSeedId === p.id

              const targetSprout = isPlanted && !isWatered ? 1 : 0.001
              const targetBloom = isWatered ? 1.06 : 0.001
              const curS = THREE.MathUtils.lerp(p.sproutGroup.scale.x, targetSprout, 0.1)
              const curB = THREE.MathUtils.lerp(p.bloomGroup.scale.x, targetBloom, 0.08)
              p.sproutGroup.scale.setScalar(curS)
              p.bloomGroup.scale.setScalar(curB)

              p.bloomGroup.rotation.z = Math.sin(elapsed * 1.5 + idx) * 0.045
              p.halo.material.opacity = isActive ? 0.8 : isWatered ? 0.34 : 0
            })

            // Watering can swoop + droplet pour
            if (wateringId !== null) {
              const targetPlot = flowerPlots.find((f) => f.id === wateringId)
              if (targetPlot) {
                canGroup.position.lerp(
                  new THREE.Vector3(targetPlot.worldPos.x - 0.36, 0.88, targetPlot.worldPos.z + 0.14),
                  0.12,
                )
                canGroup.rotation.z = THREE.MathUtils.lerp(canGroup.rotation.z, -0.58, 0.12)
                pourDrops.forEach((d, idx) => {
                  d.visible = true
                  const c = (elapsed * 2.4 + idx * 0.12) % 1
                  d.position.set(
                    targetPlot.worldPos.x - 0.04 + Math.sin(idx) * 0.06,
                    0.82 - c * 0.65,
                    targetPlot.worldPos.z + 0.08 + Math.cos(idx) * 0.05,
                  )
                })
              }
            } else {
              canGroup.position.lerp(new THREE.Vector3(2.45, 0.14, 1.38), 0.1)
              canGroup.rotation.z = THREE.MathUtils.lerp(canGroup.rotation.z, 0, 0.1)
              pourDrops.forEach((d) => {
                d.visible = false
              })
            }

            // Butterflies fluttering above bloomed flowers
            butterflies.forEach((b, i) => {
              b.group.visible = wateredIds.length > 0
              if (!b.group.visible) return
              const flap = Math.sin(elapsed * 14 + b.phase) * 0.85
              b.lWing.rotation.z = flap
              b.rWing.rotation.z = -flap
              b.group.position.set(
                b.center.x + Math.sin(elapsed * 0.8 + b.phase) * 0.55,
                b.center.y + Math.sin(elapsed * 1.9 + i) * 0.14,
                b.center.z + Math.cos(elapsed * 0.7 + b.phase) * 0.45,
              )
              b.group.rotation.y = elapsed * 0.8 + b.phase
            })

            dustPts.rotation.y = elapsed * 0.03

            // Panoramic camera choreography
            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.25) * 0.35, portrait ? 3.35 : 2.95, portrait ? 6.25 : 5.05)
              desiredLook.set(0, 0.62, -0.55)
            } else if (allDone) {
              desiredCam.set(Math.sin(elapsed * 0.28) * 1.35, portrait ? 3.1 : 2.55, portrait ? 5.95 : 4.65)
              desiredLook.set(0, 0.65, -0.65)
            } else {
              desiredCam.set(Math.sin(elapsed * 0.2) * 0.22, portrait ? 3.2 : 2.65, portrait ? 5.7 : 4.35)
              desiredLook.set(0, 0.48, -0.35)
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
