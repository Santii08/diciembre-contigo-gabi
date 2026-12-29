import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_23_DATA, type Day23HeartLight } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createHeartShape2D,
  createMarbleTexture,
  createRadialGlowTexture,
  createStarShape,
} from '../shared/WebGLStageShell'

interface Heart3DSceneProps {
  started: boolean
  litIds: number[]
  activeId: number | null
  pulseNonce: number
  finalBeatsActive: boolean
  allDone: boolean
  onToggleLight: (id: number) => void
}

function buildCrystalHeartGeometry(track: <T extends { dispose: () => void }>(d: T) => T): THREE.BufferGeometry {
  const shape = createHeartShape2D(0.92)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSize: 0.14,
    bevelThickness: 0.16,
    bevelSegments: 8,
    curveSegments: 32,
  })
  geo.center()
  // Softly puff and sculpt front/back vertices for a curved organic crystal heart silhouette
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.min(1, Math.hypot(x * 1.15, y * 1.1))
    const bulge = Math.sqrt(Math.max(0, 1 - r * r * 0.72))
    pos.setZ(i, z * (0.65 + bulge * 0.68))
  }
  geo.computeVertexNormals()
  return track(geo)
}

function buildEmotionEmblem(
  kind: Day23HeartLight['symbolKind'],
  mat: THREE.Material,
  brassMat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
): THREE.Group {
  const g = new THREE.Group()
  switch (kind) {
    case 'dove_halo': {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.014, 8, 22)), brassMat)
      const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 16, 14)), mat)
      g.add(ring, orb)
      break
    }
    case 'spark_gem': {
      const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.105, 0)), mat)
      gem.scale.set(0.85, 1.35, 0.85)
      const girdle = new THREE.Mesh(track(new THREE.TorusGeometry(0.095, 0.01, 6, 18)), brassMat)
      girdle.rotation.x = Math.PI / 2
      g.add(gem, girdle)
      break
    }
    case 'crown_star': {
      const starG = track(
        new THREE.ExtrudeGeometry(createStarShape(0.105, 0.044, 5), {
          depth: 0.024,
          bevelEnabled: true,
          bevelSize: 0.008,
          bevelThickness: 0.008,
        }),
      )
      starG.center()
      const starM = new THREE.Mesh(starG, mat)
      const arc = new THREE.Mesh(track(new THREE.TorusGeometry(0.125, 0.012, 8, 22, Math.PI)), brassMat)
      arc.position.y = -0.02
      g.add(starM, arc)
      break
    }
    case 'sunburst': {
      const core = new THREE.Mesh(track(new THREE.SphereGeometry(0.072, 16, 14)), mat)
      g.add(core)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2
        const ray = new THREE.Mesh(track(new THREE.ConeGeometry(0.018, 0.065, 6)), brassMat)
        ray.position.set(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0)
        ray.rotation.z = a - Math.PI / 2
        g.add(ray)
      }
      break
    }
    case 'blossom_heart': {
      const fl = buildBotanicalFlower('rosa', '#f7b2c7', '#ffe8ef', track)
      fl.scale.setScalar(0.58)
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.115, 0.012, 8, 22)), brassMat)
      g.add(fl, ring)
      break
    }
    case 'infinity_ring': {
      const loop1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.072, 0.016, 10, 22)), mat)
      loop1.position.x = -0.045
      const loop2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.072, 0.016, 10, 22)), brassMat)
      loop2.position.x = 0.045
      g.add(loop1, loop2)
      break
    }
  }
  return g
}

export function Heart3DScene(props: Heart3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Corazón de cristal rosa sobre pedestal de mármol con seis latidos luminosos"
      fallbackTitle={DAY_23_DATA.title}
      fallbackBody="Enciende cada emoción alrededor del corazón para sentir cada latido."
      bgClass="bg-[#1b0e16]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#180c14')
        scene.fog = new THREE.FogExp2('#180c14', 0.085)

        camera.position.set(0, 2.05, 4.45)
        const lookAtTarget = new THREE.Vector3(0, 1.38, 0)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 228, 236, 1)', 'rgba(232, 114, 152, 0.5)'))
        const goldGlowTex = track(createRadialGlowTexture('rgba(255, 245, 210, 1)', 'rgba(240, 185, 108, 0.45)'))
        const darkMarbleTex = track(createMarbleTexture('#311c26', '#7b4c5e'))
        darkMarbleTex.repeat.set(2, 2)

        // Luxury moody marble & rose-gold lighting
        scene.add(new THREE.HemisphereLight('#ffdbe6', '#331722', 0.85))
        const topKey = new THREE.SpotLight('#fff0d8', 2.1, 10, Math.PI / 3.2, 0.5, 1.2)
        topKey.position.set(1.8, 4.5, 2.8)
        topKey.castShadow = true
        scene.add(topKey)

        const heartInnerLight = new THREE.PointLight('#ff79a4', 1.45, 5.5, 1.4)
        heartInnerLight.position.set(0, 1.48, 0.1)
        scene.add(heartInnerLight)

        const marbleMat = track(
          new THREE.MeshStandardMaterial({ map: darkMarbleTex, roughness: 0.22, metalness: 0.12, envMapIntensity: 1.3 }),
        )
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#dfb86e', roughness: 0.2, metalness: 0.9, envMapIntensity: 1.5 }),
        )

        // Dark reflective marble gallery floor & seamless fog horizon
        const floor = new THREE.Mesh(track(new THREE.CircleGeometry(14, 48)), marbleMat)
        floor.rotation.x = -Math.PI / 2
        floor.receiveShadow = true
        scene.add(floor)

        // Fluted Marble Pedestal (LatheGeometry)
        const pedPts = [
          new THREE.Vector2(0.56, 0),
          new THREE.Vector2(0.56, 0.12),
          new THREE.Vector2(0.42, 0.18),
          new THREE.Vector2(0.32, 0.24),
          new THREE.Vector2(0.28, 0.78),
          new THREE.Vector2(0.44, 0.88),
          new THREE.Vector2(0.46, 0.95),
          new THREE.Vector2(0, 0.95),
        ]
        const pedestal = new THREE.Mesh(track(new THREE.LatheGeometry(pedPts, 32)), marbleMat)
        pedestal.castShadow = true
        pedestal.receiveShadow = true
        scene.add(pedestal)

        const brassCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.44, 0.02, 12, 32)), brassMat)
        brassCollar.rotation.x = Math.PI / 2
        brassCollar.position.y = 0.93
        scene.add(brassCollar)

        // Artistic brass cradle prongs holding the crystal heart above pedestal
        for (const side of [-1, 1]) {
          const arm = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.016, 10, 24, Math.PI * 0.55)), brassMat)
          arm.position.set(side * 0.06, 1.14, 0)
          arm.rotation.z = side > 0 ? 0.35 : Math.PI - 0.35
          scene.add(arm)
        }

        // Delicate scattered silk rose petals & miniature roses around pedestal base
        const petalMat = track(new THREE.MeshStandardMaterial({ color: '#c4496c', roughness: 0.65, side: THREE.DoubleSide }))
        const petalGeo = track(new THREE.CircleGeometry(0.065, 8))
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + 0.2
          const r = 0.68 + (i % 3) * 0.14
          const p = new THREE.Mesh(petalGeo, petalMat)
          p.rotation.x = -Math.PI / 2
          p.rotation.z = i * 0.8
          p.scale.set(1.2, 0.78, 1)
          p.position.set(Math.cos(a) * r, 0.008, Math.sin(a) * r)
          scene.add(p)
        }

        // HERO SCULPTED TRANSLUCENT ROSE-QUARTZ CRYSTAL HEART + LUMINOUS INNER CORE
        const heartRoot = new THREE.Group()
        heartRoot.position.set(0, 1.56, 0)

        const crystalGeo = buildCrystalHeartGeometry(track)
        const crystalMat = track(
          new THREE.MeshPhysicalMaterial({
            color: '#f7b4c8',
            emissive: '#a82a54',
            emissiveIntensity: 0.22,
            roughness: 0.08,
            metalness: 0.04,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            transparent: true,
            opacity: 0.86,
            envMapIntensity: 1.9,
          }),
        )
        const crystalHeart = new THREE.Mesh(crystalGeo, crystalMat)
        crystalHeart.castShadow = true
        heartRoot.add(crystalHeart)

        // Glowing warm inner pulse core inside the translucent crystal heart
        const innerCoreMat = track(
          new THREE.MeshStandardMaterial({
            color: '#ffe5ee',
            emissive: '#ff6f9c',
            emissiveIntensity: 1.4,
            roughness: 0.2,
          }),
        )
        const innerCore = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 18, 16)), innerCoreMat)
        innerCore.position.set(0, 0.05, 0)
        heartRoot.add(innerCore)

        const heartAura = new THREE.Sprite(
          track(
            new THREE.SpriteMaterial({
              map: glowTex,
              color: '#ff96b6',
              transparent: true,
              opacity: 0.45,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            }),
          ),
        )
        heartAura.scale.set(2.15, 2.15, 1)
        heartRoot.add(heartAura)

        // Expanding radial beat shockwave ring!
        const pulseWaveMat = track(
          new THREE.MeshBasicMaterial({ color: '#ffd99e', transparent: true, opacity: 0, side: THREE.DoubleSide }),
        )
        const pulseWaveRing = new THREE.Mesh(track(new THREE.RingGeometry(0.45, 0.52, 42)), pulseWaveMat)
        heartRoot.add(pulseWaveRing)

        scene.add(heartRoot)

        // 6 SYMBOLIC EMOTION EMBLEMS IN SEMI-CIRCLE ARC AROUND HEART
        const emotionNodes: Array<{
          id: number
          group: THREE.Group
          mat: THREE.MeshStandardMaterial
          halo: THREE.Sprite
          basePos: THREE.Vector3
        }> = []
        const interactiveMeshes: THREE.Object3D[] = []

        const arcPositions: Array<[number, number, number]> = [
          [-1.32, 1.38, -0.2],
          [-0.94, 2.12, -0.35],
          [-0.36, 2.48, -0.45],
          [0.36, 2.48, -0.45],
          [0.94, 2.12, -0.35],
          [1.32, 1.38, -0.2],
        ]

        DAY_23_DATA.lights.forEach((light, idx) => {
          const [lx, ly, lz] = arcPositions[idx]
          const emMat = track(
            new THREE.MeshStandardMaterial({
              color: light.color,
              emissive: light.color,
              emissiveIntensity: 0.25,
              roughness: 0.2,
              metalness: 0.35,
            }),
          )
          const emblem = buildEmotionEmblem(light.symbolKind, emMat, brassMat, track)
          emblem.position.set(lx, ly, lz)

          // Invisible generous touch sphere for reliable mouse/mobile raycasting
          const hitSphere = new THREE.Mesh(
            track(new THREE.SphereGeometry(0.22, 10, 10)),
            track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
          )
          hitSphere.userData.emotionId = light.id
          emblem.add(hitSphere)
          interactiveMeshes.push(hitSphere)

          const halo = new THREE.Sprite(
            track(
              new THREE.SpriteMaterial({
                map: goldGlowTex,
                color: light.color,
                transparent: true,
                opacity: 0.22,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
              }),
            ),
          )
          halo.scale.set(0.55, 0.55, 1)
          emblem.add(halo)

          scene.add(emblem)
          emotionNodes.push({ id: light.id, group: emblem, mat: emMat, halo, basePos: new THREE.Vector3(lx, ly, lz) })
        })

        // Ambient rose-gold floating embers
        const emberGeo = track(new THREE.BufferGeometry())
        const emberPos = new Float32Array(55 * 3)
        for (let i = 0; i < 55; i++) {
          emberPos[i * 3] = (Math.random() - 0.5) * 4.5
          emberPos[i * 3 + 1] = 0.25 + Math.random() * 2.8
          emberPos[i * 3 + 2] = (Math.random() - 0.5) * 2.8
        }
        emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3))
        const embers = new THREE.Points(
          emberGeo,
          track(new THREE.PointsMaterial({ color: '#ffdfbe', size: 0.065, map: goldGlowTex, transparent: true, opacity: 0.65, depthWrite: false })),
        )
        scene.add(embers)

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
            const id = hits[0].object.userData.emotionId as number | undefined
            if (typeof id === 'number') propsRef.current.onToggleLight(id)
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        let lastPulseNonce = propsRef.current.pulseNonce
        let surgeTimer = 0

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (dt, elapsed) => {
            const { started, litIds, activeId, pulseNonce, finalBeatsActive, allDone } = propsRef.current
            const portrait = isPortrait()
            const litSet = new Set(litIds)

            if (pulseNonce !== lastPulseNonce) {
              lastPulseNonce = pulseNonce
              surgeTimer = 1.15
            }
            if (surgeTimer > 0) surgeTimer = Math.max(0, surgeTimer - dt)

            // Double lub-dub beat surge when pop-up closes OR continuous 6-beat finale!
            let beatAmp = 1.0 + Math.pow(Math.max(0, Math.sin(elapsed * 2.2)), 6) * 0.035
            let glowBoost = 0
            if (surgeTimer > 0) {
              const p = 1 - surgeTimer / 1.15
              const doublePulse = Math.exp(-Math.pow((p - 0.16) * 8, 2)) + 0.75 * Math.exp(-Math.pow((p - 0.42) * 8, 2))
              beatAmp += doublePulse * 0.18
              glowBoost = doublePulse
              pulseWaveRing.scale.setScalar(0.8 + p * 2.8)
              pulseWaveMat.opacity = Math.max(0, (1 - p) * 0.72)
            } else if (finalBeatsActive) {
              const rhythm = Math.pow(Math.max(0, Math.sin(elapsed * 5.2)), 4)
              beatAmp = 1.0 + rhythm * 0.2
              glowBoost = rhythm * 0.9
              pulseWaveRing.scale.setScalar(0.9 + ((elapsed * 1.4) % 1) * 2.4)
              pulseWaveMat.opacity = (1 - ((elapsed * 1.4) % 1)) * 0.65
            } else {
              pulseWaveMat.opacity = 0
            }

            const progressRatio = litSet.size / DAY_23_DATA.lights.length
            heartRoot.scale.setScalar(beatAmp)
            crystalHeart.rotation.y = Math.sin(elapsed * 0.45) * 0.16
            crystalMat.emissiveIntensity = 0.2 + progressRatio * 0.45 + glowBoost * 0.85
            innerCoreMat.emissiveIntensity = 1.2 + progressRatio * 1.2 + glowBoost * 1.8
            heartInnerLight.intensity = 1.3 + progressRatio * 1.1 + glowBoost * 2.2
            heartAura.material.opacity = 0.36 + progressRatio * 0.28 + glowBoost * 0.45

            // 6 emotion emblems glow + gentle orbit hover
            emotionNodes.forEach((n, idx) => {
              const isLit = litSet.has(n.id)
              const isAct = activeId === n.id
              n.mat.emissiveIntensity = isAct ? 1.85 : isLit ? 1.05 : 0.28
              n.halo.material.opacity = isAct ? 0.9 : isLit ? 0.56 : 0.22
              const sc = isAct ? 1.28 : isLit ? 1.1 : 0.95
              n.group.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.14)
              n.group.position.y = n.basePos.y + Math.sin(elapsed * 1.5 + idx) * 0.045
              n.group.rotation.y = elapsed * 0.4 + idx
            })

            embers.rotation.y = elapsed * 0.028

            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.22) * 0.2, portrait ? 1.98 : 1.82, portrait ? 4.85 : 3.85)
              desiredLook.set(0, 1.35, 0)
            } else if (allDone) {
              desiredCam.set(Math.sin(elapsed * 0.26) * 0.35, portrait ? 1.95 : 1.82, portrait ? 4.45 : 3.45)
              desiredLook.set(0, 1.52, 0)
            } else {
              desiredCam.set(Math.sin(elapsed * 0.18) * 0.15, portrait ? 1.95 : 1.84, portrait ? 4.4 : 3.45)
              desiredLook.set(0, 1.52, 0)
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
