import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_20_DATA } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createMarbleTexture,
  createRadialGlowTexture,
  createStarShape,
  createVelvetTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Sky3DSceneProps {
  started: boolean
  inTelescopeView: boolean
  discoveredStarIds: number[]
  activeStarId: number | null
  allDone: boolean
  onEnterTelescope: () => void
  onSelectStar: (id: number) => void
}

export function Sky3DScene(props: Sky3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Mirador nocturno en la montaña con telescopio dorado y ocho constelaciones"
      fallbackTitle={DAY_20_DATA.title}
      fallbackBody="Usa el telescopio del mirador para descubrir cada estrella y su deseo."
      bgClass="bg-[#121629]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#0c1225')
        scene.fog = new THREE.FogExp2('#101730', 0.022)

        camera.position.set(0, 2.25, 4.9)
        const lookAtTarget = new THREE.Vector3(0, 1.35, -1.2)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 250, 224, 1)', 'rgba(220, 185, 118, 0.48)'))
        const stoneTex = track(createMarbleTexture('#706b70', '#4f4a50'))
        stoneTex.repeat.set(3, 2)
        const woodTex = track(createWoodGrainTexture('#613d2c', '#3e2316'))
        const wineVelvetTex = track(createVelvetTexture('#752239'))

        // Moonlight + warm terrace lantern lighting
        scene.add(new THREE.HemisphereLight('#7894cc', '#2c222a', 0.72))

        const moonLight = new THREE.DirectionalLight('#bfd5ff', 0.85)
        moonLight.position.set(-4.5, 5.2, -5.0)
        scene.add(moonLight)

        const lanternLight = new THREE.PointLight('#ffbd69', 1.65, 6.5, 1.5)
        lanternLight.position.set(-1.18, 1.25, 0.68)
        lanternLight.castShadow = true
        scene.add(lanternLight)

        // Materials
        const stoneFloorMat = track(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.84 }))
        const ironMat = track(new THREE.MeshStandardMaterial({ color: '#242730', roughness: 0.42, metalness: 0.75 }))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#dfb86e', roughness: 0.22, metalness: 0.88, envMapIntensity: 1.4 }),
        )
        const woodMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.5 }))
        const wineMat = track(new THREE.MeshStandardMaterial({ map: wineVelvetTex, roughness: 0.9 }))
        const ivoryMat = track(new THREE.MeshStandardMaterial({ color: '#f5ece4', roughness: 0.5 }))

        // Ambient night starfield dome + luminous crescent/full moon
        const bgStarGeo = track(new THREE.BufferGeometry())
        const bgCount = 260
        const bgPos = new Float32Array(bgCount * 3)
        for (let i = 0; i < bgCount; i++) {
          bgPos[i * 3] = (Math.random() - 0.5) * 28
          bgPos[i * 3 + 1] = 1.6 + Math.random() * 11
          bgPos[i * 3 + 2] = -7 - Math.random() * 12
        }
        bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3))
        const bgStars = new THREE.Points(
          bgStarGeo,
          track(new THREE.PointsMaterial({ color: '#e8efff', size: 0.1, map: glowTex, transparent: true, opacity: 0.82, depthWrite: false })),
        )
        scene.add(bgStars)

        const moon = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.68, 24, 20)),
          track(new THREE.MeshBasicMaterial({ color: '#fff7e0' })),
        )
        moon.position.set(-4.2, 5.2, -11.5)
        const moonHalo = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#ffe9bc',
              transparent: true,
              opacity: 0.48,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        moonHalo.scale.set(4.8, 4.8, 1)
        moon.add(moonHalo)
        scene.add(moon)

        // Layered Mountain Silhouettes below the overlook terrace
        for (const [mx, my, mz, mw, mh, col] of [
          [-4.8, -0.4, -7.2, 5.2, 2.5, '#19223c'],
          [1.6, -0.5, -7.8, 6.2, 2.8, '#151d36'],
          [5.5, -0.4, -7.0, 4.8, 2.2, '#1b2440'],
          [-1.5, -0.6, -5.8, 5.8, 1.9, '#202a46'],
          [2.8, -0.7, -5.6, 5.0, 1.8, '#232e4a'],
        ] as Array<[number, number, number, number, number, string]>) {
          const mnt = new THREE.Mesh(
            track(new THREE.ConeGeometry(mw * 0.6, mh, 7)),
            track(new THREE.MeshStandardMaterial({ color: col, roughness: 0.96 })),
          )
          mnt.position.set(mx, my, mz)
          scene.add(mnt)
        }

        // TERRACE PLATFORM & WROUGHT-IRON BALUSTRADE
        const terraceFloor = new THREE.Mesh(track(new THREE.CylinderGeometry(3.4, 3.6, 0.36, 36)), stoneFloorMat)
        terraceFloor.position.set(0, -0.18, 0.3)
        terraceFloor.receiveShadow = true
        scene.add(terraceFloor)

        // Curved front-overlook wrought-iron balustrade along Z < 0 rim
        const railGroup = new THREE.Group()
        railGroup.position.set(0, 0, 0.3)
        const handrail = new THREE.Mesh(track(new THREE.TorusGeometry(3.25, 0.035, 10, 42, Math.PI * 0.92)), ironMat)
        handrail.rotation.x = Math.PI / 2
        handrail.rotation.z = Math.PI * 0.04
        handrail.position.y = 0.86
        railGroup.add(handrail)

        for (let i = 0; i <= 18; i++) {
          const a = Math.PI + (i / 18) * Math.PI
          const bx = Math.cos(a) * 3.25
          const bz = Math.sin(a) * 3.25
          const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 0.86, 8)), ironMat)
          post.position.set(bx, 0.43, bz)
          railGroup.add(post)
          if (i % 6 === 0) {
            const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 10)), brassMat)
            finial.position.set(bx, 0.9, bz)
            railGroup.add(finial)
          }
        }
        scene.add(railGroup)

        // ROMANTIC DATE NOOK: WOODEN TABLE, TWO CHAIRS, FOLDED BLANKET, LANTERN, STEAMING CUP, TULIPS
        const tableGroup = new THREE.Group()
        tableGroup.position.set(-1.18, 0, 0.65)
        const tableTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.045, 24)), woodMat)
        tableTop.position.y = 0.68
        tableTop.castShadow = true
        tableTop.receiveShadow = true
        const tableStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.66, 12)), ironMat)
        tableStem.position.y = 0.33
        const tableBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 18)), ironMat)
        tableBase.position.y = 0.02
        tableGroup.add(tableTop, tableStem, tableBase)

        // Glowing brass lantern on table
        const lanternBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 0.04, 12)), brassMat)
        lanternBase.position.set(-0.08, 0.72, 0)
        const lanternGlass = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.068, 0.068, 0.16, 12)),
          track(new THREE.MeshStandardMaterial({ color: '#ffe5aa', emissive: '#ffad44', emissiveIntensity: 1.85 })),
        )
        lanternGlass.position.set(-0.08, 0.82, 0)
        const lanternCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.095, 0.06, 12)), brassMat)
        lanternCap.position.set(-0.08, 0.93, 0)
        tableGroup.add(lanternBase, lanternGlass, lanternCap)

        // Steaming warm mug + tiny vase with 2 pink tulips
        const mug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.038, 0.08, 12)), ivoryMat)
        mug.position.set(0.14, 0.74, 0.12)
        const budVase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.048, 0.12, 12)), ivoryMat)
        budVase.position.set(0.12, 0.76, -0.14)
        const tulip = buildBotanicalFlower('tulipan', '#ee93ac', '#fce3eb', track)
        tulip.scale.setScalar(0.45)
        tulip.position.set(0.12, 0.9, -0.14)
        tableGroup.add(mug, budVase, tulip)
        scene.add(tableGroup)

        // Two Bistro Chairs flanking the table (one draped with burgundy velvet blanket)
        for (const [cx, cz, ry, hasBlanket] of [
          [-1.88, 0.88, 0.95, true],
          [-0.68, 1.18, -0.65, false],
        ] as Array<[number, number, number, boolean]>) {
          const ch = new THREE.Group()
          ch.position.set(cx, 0, cz)
          ch.rotation.y = ry
          const seat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 18)), woodMat)
          seat.position.y = 0.44
          const back = new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.02, 8, 18, Math.PI)), ironMat)
          back.position.set(0, 0.64, -0.22)
          for (const [lx, lz] of [
            [-0.16, 0.14],
            [0.16, 0.14],
            [-0.16, -0.14],
            [0.16, -0.14],
          ] as Array<[number, number]>) {
            const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 8)), ironMat)
            leg.position.set(lx, 0.22, lz)
            ch.add(leg)
          }
          if (hasBlanket) {
            const blanket = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.08, 0.28)), wineMat)
            blanket.position.set(0, 0.49, 0.02)
            blanket.rotation.z = 0.08
            ch.add(blanket)
          }
          ch.add(seat, back)
          scene.add(ch)
        }

        // INTERACTIVE BRASS TELESCOPE ON MAHOGANY TRIPOD (Right side of terrace overlooking sky)
        const telescopeGroup = new THREE.Group()
        telescopeGroup.position.set(1.05, 0, -0.78)
        telescopeGroup.rotation.y = 0.32
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2
          const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.014, 1.18, 10)), woodMat)
          leg.position.set(Math.cos(a) * 0.26, 0.56, Math.sin(a) * 0.26)
          leg.rotation.z = Math.cos(a) * 0.26
          leg.rotation.x = -Math.sin(a) * 0.26
          leg.userData.isTelescope = true
          telescopeGroup.add(leg)
        }
        const mountHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 16)), brassMat)
        mountHub.position.y = 1.12
        mountHub.userData.isTelescope = true
        telescopeGroup.add(mountHub)

        const tubePivot = new THREE.Group()
        tubePivot.position.y = 1.24
        tubePivot.rotation.x = 0.48
        const barrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.095, 0.068, 0.96, 20)), brassMat)
        barrel.rotation.x = Math.PI / 2
        barrel.userData.isTelescope = true
        const brassRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.096, 0.012, 10, 22)), brassMat)
        brassRing.position.z = -0.46
        const lensGlass = new THREE.Mesh(
          track(new THREE.CircleGeometry(0.088, 20)),
          track(new THREE.MeshPhysicalMaterial({ color: '#8ac2ff', clearcoat: 1, roughness: 0.05 })),
        )
        lensGlass.position.z = -0.485
        lensGlass.rotation.y = Math.PI
        const eyepiece = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.044, 0.18, 14)), ironMat)
        eyepiece.rotation.x = Math.PI / 2
        eyepiece.position.z = 0.56
        eyepiece.userData.isTelescope = true
        tubePivot.add(barrel, brassRing, lensGlass, eyepiece)
        telescopeGroup.add(tubePivot)

        // Subtle pulse ring around telescope so user notices it is interactive
        const scopeGlow = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#ffe099',
              transparent: true,
              opacity: 0.42,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        scopeGlow.position.set(0, 1.32, 0)
        scopeGlow.scale.set(0.95, 0.95, 1)
        telescopeGroup.add(scopeGlow)
        scene.add(telescopeGroup)

        // 8 WISH CONSTELLATION STARS IN NIGHT SKY (Visible ONLY in telescope ocular view OR once already discovered!)
        const wishGroup = new THREE.Group()
        const starShape = createStarShape(0.14, 0.06, 5)
        const starGeo = track(
          new THREE.ExtrudeGeometry(starShape, {
            depth: 0.028,
            bevelEnabled: true,
            bevelSize: 0.009,
            bevelThickness: 0.009,
            bevelSegments: 2,
          }),
        )
        starGeo.center()

        const starNodes: Array<{
          id: number
          mesh: THREE.Mesh
          mat: THREE.MeshStandardMaterial
          halo: THREE.Sprite
        }> = []
        const starClickTargets: THREE.Object3D[] = []
        const telescopeClickTargets: THREE.Object3D[] = [barrel, mountHub, eyepiece]

        DAY_20_DATA.stars.forEach((st) => {
          const mat = track(
            new THREE.MeshStandardMaterial({
              color: '#b7c7eb',
              emissive: '#6e8ec4',
              emissiveIntensity: 0.45,
              roughness: 0.25,
              metalness: 0.65,
            }),
          )
          const mesh = new THREE.Mesh(starGeo, mat)
          mesh.position.set(st.x * 1.45, st.y * 1.15 + 0.85, st.z - 2.6)
          mesh.userData.starId = st.id

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: glowTex,
                color: '#ffe099',
                transparent: true,
                opacity: 0.35,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.scale.set(0.7, 0.7, 1)
          mesh.add(halo)

          wishGroup.add(mesh)
          starNodes.push({ id: st.id, mesh, mat, halo })
          starClickTargets.push(mesh)
        })

        // Constellation lines joining stars into G pattern once discovered or peeking via telescope
        const constPts = DAY_20_DATA.stars.map((s) => new THREE.Vector3(s.x * 1.45, s.y * 1.15 + 0.85, s.z - 2.6))
        const constLineGeo = track(new THREE.BufferGeometry().setFromPoints(constPts))
        const constLineMat = track(new THREE.LineBasicMaterial({ color: '#f5cf84', transparent: true, opacity: 0 }))
        const constLine = new THREE.Line(constLineGeo, constLineMat)
        wishGroup.add(constLine)
        scene.add(wishGroup)

        // Shooting star streak occasionally crossing the sky
        const shooter = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.45, 0.015, 0.015)),
          track(new THREE.MeshBasicMaterial({ color: '#fff3ce', transparent: true, opacity: 0.8 })),
        )
        shooter.rotation.z = -0.35
        scene.add(shooter)

        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          const { started, inTelescopeView } = propsRef.current
          if (!started) return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)

          if (!inTelescopeView) {
            const scopeHits = raycaster.intersectObjects(telescopeClickTargets, false)
            if (scopeHits.length > 0) {
              propsRef.current.onEnterTelescope()
              return
            }
          }

          const hits = raycaster.intersectObjects(starClickTargets, false)
          if (hits.length > 0) {
            const id = hits[0].object.userData.starId as number | undefined
            if (typeof id === 'number') {
              const isVisibleInCurrentMode = inTelescopeView || propsRef.current.discoveredStarIds.includes(id)
              if (isVisibleInCurrentMode) propsRef.current.onSelectStar(id)
            }
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (_dt, elapsed) => {
            const { started, inTelescopeView, discoveredStarIds, activeStarId, allDone } = propsRef.current
            const portrait = isPortrait()
            const discovered = new Set(discoveredStarIds)

            // Lantern flicker & shooter sweep
            lanternLight.intensity = 1.55 + Math.sin(elapsed * 7.5) * 0.16
            scopeGlow.material.opacity = !inTelescopeView && started ? 0.35 + Math.sin(elapsed * 2.5) * 0.2 : 0

            const shootCycle = elapsed % 9
            if (shootCycle < 1.2) {
              shooter.visible = true
              shooter.position.set(-4.5 + shootCycle * 7.5, 4.8 - shootCycle * 2.2, -9.5)
            } else {
              shooter.visible = false
            }

            // Star visibility logic: hidden from naked eye until telescope OR already discovered!
            starNodes.forEach((sn, idx) => {
              const isDiscovered = discovered.has(sn.id)
              const isActive = activeStarId === sn.id
              const visibleNow = inTelescopeView || isDiscovered

              sn.mesh.visible = visibleNow
              if (!visibleNow) return

              sn.mat.color.set(isActive || isDiscovered ? '#ffe9a6' : '#a8c3f5')
              sn.mat.emissive.set(isActive || isDiscovered ? '#f7ba52' : '#7098e6')
              sn.mat.emissiveIntensity = isActive ? 2.4 : isDiscovered ? 1.55 : 0.75 + Math.sin(elapsed * 2.4 + idx) * 0.2
              sn.halo.material.opacity = isActive ? 0.95 : isDiscovered ? 0.65 : 0.38
              const targetScale = isActive ? 1.4 : isDiscovered ? 1.18 : 0.92
              sn.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14)
              sn.mesh.rotation.z = Math.sin(elapsed * 1.1 + idx) * 0.12
            })

            constLineMat.opacity = inTelescopeView
              ? 0.26 + (discovered.size / DAY_20_DATA.stars.length) * 0.45
              : allDone
                ? 0.68
                : discovered.size > 1
                  ? 0.24
                  : 0

            // Camera states: Terrace overlook <-> Magnified Telescope Ocular Sky Zoom
            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.18) * 0.25, portrait ? 2.15 : 1.98, portrait ? 5.15 : 4.25)
              desiredLook.set(-0.1, 1.35, -1.6)
            } else if (inTelescopeView) {
              // Magnified ocular view zoomed right into the starry constellation canopy
              desiredCam.set(0.05, portrait ? 2.72 : 2.68, portrait ? 0.35 : -0.45)
              desiredLook.set(0.05, 2.76, -5.8)
            } else {
              // Romantic terrace overlook view
              desiredCam.set(Math.sin(elapsed * 0.18) * 0.2, portrait ? 2.1 : 1.88, portrait ? 4.85 : 3.95)
              desiredLook.set(0, allDone ? 1.92 : 1.45, -2.4)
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
