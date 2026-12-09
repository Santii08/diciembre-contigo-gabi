import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { Day7LanternReason } from '../../data/day7Lanterns'

export type VelitasStage =
  | 'initial'
  | 'releasing'
  | 'skyFill'
  | 'explore'
  | 'heart'
  | 'gaby'
  | 'lastLantern'
  | 'lastTriggered'
  | 'letter'
  | 'calmView'

interface Velitas3DSceneProps {
  stage: VelitasStage
  specialLanterns: Day7LanternReason[]
  discoveredIds: number[]
  focusedLanternId: number | null
  onSelectSpecialLantern?: (lantern: Day7LanternReason) => void
  onTouchLastLantern?: () => void
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255, 245, 210, 1)')
  grad.addColorStop(0.28, 'rgba(255, 195, 105, 0.72)')
  grad.addColorStop(0.62, 'rgba(240, 120, 62, 0.24)')
  grad.addColorStop(1, 'rgba(240, 120, 62, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createLanternPaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, 0, 128)
  grad.addColorStop(0, '#c8603a')
  grad.addColorStop(0.45, '#f6a856')
  grad.addColorStop(0.82, '#ffe194')
  grad.addColorStop(1, '#fff6cf')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)

  // Delicate subtle paper rib lines
  ctx.strokeStyle = 'rgba(130, 50, 22, 0.22)'
  ctx.lineWidth = 2
  for (let i = 1; i < 6; i++) {
    const x = (i / 6) * 128
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, 128)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Sample clean 3D volumetric Heart target points (parametric curve + layered inner glow) */
function generateHeartTargets(count: number): THREE.Vector3[] {
  const targets: THREE.Vector3[] = []
  const cx = 0
  const cy = 5.0
  const cz = -11.4

  for (let i = 0; i < count; i++) {
    // 78% form the luminous sculpted 3D heart; 22% float gently around it
    if (i < Math.floor(count * 0.78)) {
      const t = (i / Math.floor(count * 0.78)) * Math.PI * 2 + (Math.random() - 0.5) * 0.04
      const ringScale = 0.76 + (i % 5) * 0.065
      const hx = 16 * Math.pow(Math.sin(t), 3)
      const hy =
        13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      const depthZ = Math.sin(t * 2 + (i % 3)) * 0.55 + (Math.random() - 0.5) * 0.35
      targets.push(
        new THREE.Vector3(
          cx + hx * 0.21 * ringScale,
          cy + hy * 0.21 * ringScale,
          cz + depthZ,
        ),
      )
    } else {
      targets.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 16,
          1.4 + Math.random() * 8.2,
          -6.5 - Math.random() * 14,
        ),
      )
    }
  }
  return targets
}

/** Sample crisp 3D point trajectories forming "G A B Y" across the sky */
function generateGabyTargets(count: number): THREE.Vector3[] {
  type Seg = [number, number, number, number]
  // Normalized letter strokes in local [0..1] x [-1..1]
  const letters: Array<{ offsetX: number; segs: Seg[] }> = [
    {
      offsetX: -3.9,
      segs: [
        [0.95, 0.75, 0.25, 1.0],
        [0.25, 1.0, 0.0, 0.5],
        [0.0, 0.5, 0.0, -0.5],
        [0.0, -0.5, 0.25, -1.0],
        [0.25, -1.0, 0.95, -0.85],
        [0.95, -0.85, 0.95, -0.05],
        [0.95, -0.05, 0.5, -0.05],
      ],
    },
    {
      offsetX: -1.45,
      segs: [
        [0.0, -1.0, 0.5, 1.0],
        [0.5, 1.0, 1.0, -1.0],
        [0.2, -0.18, 0.8, -0.18],
      ],
    },
    {
      offsetX: 1.0,
      segs: [
        [0.0, -1.0, 0.0, 1.0],
        [0.0, 1.0, 0.72, 1.0],
        [0.72, 1.0, 0.95, 0.6],
        [0.95, 0.6, 0.72, 0.05],
        [0.72, 0.05, 0.0, 0.05],
        [0.72, 0.05, 1.0, -0.45],
        [1.0, -0.45, 0.75, -1.0],
        [0.75, -1.0, 0.0, -1.0],
      ],
    },
    {
      offsetX: 3.35,
      segs: [
        [0.0, 1.0, 0.5, 0.0],
        [1.0, 1.0, 0.5, 0.0],
        [0.5, 0.0, 0.5, -1.0],
      ],
    },
  ]

  const strokeSamples: THREE.Vector3[] = []
  const letterWidth = 1.65
  const letterHeight = 1.85
  const baseY = 5.15
  const baseZ = -11.2

  for (const letter of letters) {
    for (const [x1, y1, x2, y2] of letter.segs) {
      const len = Math.hypot(x2 - x1, y2 - y1)
      const steps = Math.max(8, Math.round(len * 22))
      for (let s = 0; s <= steps; s++) {
        const u = s / steps
        const lx = THREE.MathUtils.lerp(x1, x2, u) * letterWidth + letter.offsetX - 0.55
        const ly = THREE.MathUtils.lerp(y1, y2, u) * letterHeight + baseY
        strokeSamples.push(new THREE.Vector3(lx, ly, baseZ))
      }
    }
  }

  const targets: THREE.Vector3[] = []
  const letterCount = Math.floor(count * 0.78)
  for (let i = 0; i < count; i++) {
    if (i < letterCount) {
      const basePt = strokeSamples[i % strokeSamples.length]
      targets.push(
        new THREE.Vector3(
          basePt.x + (Math.random() - 0.5) * 0.14,
          basePt.y + (Math.random() - 0.5) * 0.14,
          basePt.z + (Math.random() - 0.5) * 0.6,
        ),
      )
    } else {
      targets.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          1.4 + Math.random() * 8.5,
          -6.5 - Math.random() * 15,
        ),
      )
    }
  }
  return targets
}

export function Velitas3DScene({
  stage,
  specialLanterns,
  discoveredIds,
  focusedLanternId,
  onSelectSpecialLantern,
  onTouchLastLantern,
}: Velitas3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  const stageRef = useRef<VelitasStage>(stage)
  const discoveredRef = useRef<number[]>(discoveredIds)
  const focusedRef = useRef<number | null>(focusedLanternId)
  const selectSpecialRef = useRef(onSelectSpecialLantern)
  const touchLastRef = useRef(onTouchLastLantern)

  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  useEffect(() => {
    discoveredRef.current = discoveredIds
  }, [discoveredIds])

  useEffect(() => {
    focusedRef.current = focusedLanternId
  }, [focusedLanternId])

  useEffect(() => {
    selectSpecialRef.current = onSelectSpecialLantern
    touchLastRef.current = onTouchLastLantern
  }, [onSelectSpecialLantern, onTouchLastLantern])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420)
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
    scene.fog = new THREE.FogExp2('#1d0f28', 0.011)

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 640) / (container.clientHeight || 420),
      0.1,
      120,
    )
    camera.position.set(0.15, 2.35, 9.2)
    const camLookTarget = new THREE.Vector3(0, 1.85, -8.0)
    camera.lookAt(camLookTarget)

    // Resources for clean disposal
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

    const glowTex = createSoftGlowTexture()
    const paperTex = createLanternPaperTexture()
    textures.push(glowTex, paperTex)

    // === 1. SUNSET-TO-TWILIGHT SHADER SKY DOME ===
    const skyUniforms = {
      uTime: { value: 0 },
      uDuskMix: { value: 0.05 },
    }
    const skyMat = trackMat(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: skyUniforms,
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldDir = normalize(worldPos.xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vWorldDir;
          uniform float uTime;
          uniform float uDuskMix;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          void main() {
            float h = clamp(vWorldDir.y, -0.15, 1.0);
            float t = smoothstep(-0.02, 0.85, h);

            vec3 horizonDay = vec3(1.0, 0.72, 0.38);
            vec3 horizonDusk = vec3(0.84, 0.41, 0.34);
            vec3 horizonCol = mix(horizonDay, horizonDusk, uDuskMix);

            vec3 midRose = mix(vec3(0.84, 0.34, 0.48), vec3(0.42, 0.17, 0.38), uDuskMix);
            vec3 topSky = mix(vec3(0.11, 0.06, 0.22), vec3(0.04, 0.02, 0.11), uDuskMix);

            vec3 col = mix(horizonCol, midRose, smoothstep(0.0, 0.28, t));
            col = mix(col, topSky, smoothstep(0.22, 0.82, t));

            // Setting sun atmospheric glow near horizon center
            vec3 sunDir = normalize(vec3(0.0, 0.055, -1.0));
            float sunDot = max(dot(normalize(vWorldDir), sunDir), 0.0);
            float sunDisc = smoothstep(0.9965, 0.9992, sunDot);
            float sunHalo = pow(sunDot, 14.0) * mix(0.68, 0.28, uDuskMix);
            col += vec3(1.0, 0.78, 0.42) * (sunHalo + sunDisc * 1.15);

            // Soft twinkling evening stars overhead
            vec2 starUv = vWorldDir.xz / (abs(vWorldDir.y) + 0.35) * 42.0;
            vec2 cell = floor(starUv);
            vec2 f = fract(starUv) - 0.5;
            float rnd = hash(cell);
            if (rnd > 0.965 && h > 0.16) {
              float d = length(f);
              float twinkle = 0.55 + 0.45 * sin(uTime * 2.4 + rnd * 60.0);
              float star = smoothstep(0.18, 0.0, d) * twinkle * smoothstep(0.16, 0.48, h) * (0.4 + 0.6 * uDuskMix);
              col += vec3(1.0, 0.93, 0.85) * star;
            }

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    )
    const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(70, 32, 24)), skyMat)
    scene.add(skyDome)

    // === 2. ANIMATED REFLECTING SUNSET LAKE WATER SHADER ===
    const waterUniforms = {
      uTime: { value: 0 },
      uDuskMix: { value: 0.05 },
      uHeroLantern: { value: new THREE.Vector3(-0.3, 2.0, 3.0) },
      uHeroGlow: { value: 0.9 },
      uSwarmGlow: { value: 0.0 },
      uFormationGlow: { value: 0.0 },
    }
    const waterMat = trackMat(
      new THREE.ShaderMaterial({
        uniforms: waterUniforms,
        vertexShader: `
          varying vec3 vWorldPos;
          uniform float uTime;
          void main() {
            vec3 pos = position;
            float w = sin(pos.x * 0.45 + uTime * 1.15) * 0.035 +
                      cos(pos.y * 0.62 - uTime * 0.95) * 0.025;
            pos.z += w;
            vec4 worldPos = modelMatrix * vec4(pos, 1.0);
            vWorldPos = worldPos.xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vWorldPos;
          uniform float uTime;
          uniform float uDuskMix;
          uniform vec3 uHeroLantern;
          uniform float uHeroGlow;
          uniform float uSwarmGlow;
          uniform float uFormationGlow;

          void main() {
            vec2 p = vWorldPos.xz;
            // Multi-layered gentle ripples for organic normal perturbation
            float nx = cos(p.x * 2.1 + uTime * 1.4) * 0.045 + sin(p.y * 3.6 - uTime * 1.1) * 0.03;
            float nz = sin(p.y * 2.9 + uTime * 1.25) * 0.055 + cos(p.x * 1.7 + p.y * 2.2 - uTime * 0.9) * 0.028;
            vec3 normal = normalize(vec3(nx, 1.0, nz));

            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

            vec3 deepWater = mix(vec3(0.08, 0.05, 0.16), vec3(0.03, 0.02, 0.09), uDuskMix);
            vec3 skyTint = mix(vec3(0.88, 0.42, 0.46), vec3(0.32, 0.16, 0.34), uDuskMix);
            vec3 col = mix(deepWater, skyTint, fresnel * 0.85);

            // Setting sun glitter column on the water
            vec3 sunReflectDir = normalize(vec3(0.0, 0.06, -1.0));
            vec3 refl = reflect(-viewDir, normal);
            float sunSpec = pow(max(dot(refl, sunReflectDir), 0.0), 38.0);
            float sunPath = exp(-abs(p.x + nx * 16.0) * 0.24) * smoothstep(8.0, -35.0, p.y);
            col += vec3(1.0, 0.72, 0.38) * (sunSpec * 0.9 + sunPath * 0.28) * mix(1.0, 0.45, uDuskMix);

            // Active hero / final lantern warm mirror shimmer on water
            float dHero = length(p - uHeroLantern.xz + vec2(nx * 5.0, nz * 5.0));
            float heroRefl = exp(-dHero * 0.42) * (0.55 + 0.45 * sin(p.y * 6.0 - uTime * 3.0)) * uHeroGlow;
            col += vec3(1.0, 0.72, 0.36) * heroRefl * 0.62;

            // Ambient golden sky-lanterns reflection shimmering across lake
            float swarmWave = 0.5 + 0.5 * sin(p.x * 3.1 + nz * 24.0 + uTime * 1.8) * cos(p.y * 4.2 - nx * 24.0);
            float farBand = smoothstep(8.5, -24.0, p.y);
            col += vec3(0.98, 0.62, 0.28) * uSwarmGlow * swarmWave * farBand * 0.38;

            // Extra center shimmer beneath 3D Heart & GABY formation
            float formColumn = exp(-abs(p.x + nx * 10.0) * 0.28) * farBand * uFormationGlow;
            col += vec3(1.0, 0.76, 0.42) * formColumn * (0.45 + 0.55 * swarmWave);

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    )
    const waterPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(110, 100, 72, 72)), waterMat)
    waterPlane.rotation.x = -Math.PI / 2
    waterPlane.position.set(0, 0, -24)
    scene.add(waterPlane)

    // Lighting for 3D boat, couple, and paper lanterns
    const ambientLight = new THREE.AmbientLight('#ffd9c8', 0.48)
    scene.add(ambientLight)

    const sunsetBackLight = new THREE.DirectionalLight('#ff9a5a', 1.35)
    sunsetBackLight.position.set(0, 3.0, -18)
    scene.add(sunsetBackLight)

    const warmLanternPoint = new THREE.PointLight('#ffbd66', 2.4, 16, 1.5)
    warmLanternPoint.position.set(-0.3, 2.0, 3.0)
    scene.add(warmLanternPoint)

    // === 3. FOREGROUND 3D WOODEN BOAT & EMBRACING COUPLE ===
    const boatGroup = new THREE.Group()
    boatGroup.position.set(-1.15, 0.02, 4.15)
    boatGroup.rotation.y = 0.32
    scene.add(boatGroup)

    const boatWoodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#3b1e14', roughness: 0.76, metalness: 0.08 }),
    )
    const darkTrimMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#24110b', roughness: 0.85, metalness: 0.06 }),
    )

    // Boat curved hull (layered tapered hull + keel + thwarts)
    const hullMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.36, 2.55)), boatWoodMat)
    hullMain.position.y = 0.14
    boatGroup.add(hullMain)

    const bowTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.58, 0.92, 4)), boatWoodMat)
    bowTip.rotation.x = -Math.PI / 2
    bowTip.rotation.z = Math.PI / 4
    bowTip.scale.set(1.0, 1.0, 0.48)
    bowTip.position.set(0, 0.18, -1.72)
    boatGroup.add(bowTip)

    const sternBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.02, 0.38, 0.16)), darkTrimMat)
    sternBack.position.set(0, 0.18, 1.24)
    boatGroup.add(sternBack)

    const gunwaleL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.1, 2.6)), darkTrimMat)
    gunwaleL.position.set(-0.58, 0.35, 0)
    const gunwaleR = gunwaleL.clone()
    gunwaleR.position.x = 0.58
    const seatBench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.06, 0.34)), darkTrimMat)
    seatBench.position.set(0, 0.29, 0.15)
    boatGroup.add(gunwaleL, gunwaleR, seatBench)

    // Small warm brass lantern perched gently on the boat bow
    const bowPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.45, 8)),
      darkTrimMat,
    )
    bowPost.position.set(0.32, 0.48, -0.95)
    const bowLanternGlow = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.06, 12, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: '#ffcf73' })),
    )
    bowLanternGlow.position.set(0.32, 0.68, -0.95)
    const bowSprite = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffb95e',
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    bowSprite.scale.set(0.75, 0.75, 1)
    bowSprite.position.copy(bowLanternGlow.position)
    boatGroup.add(bowPost, bowLanternGlow, bowSprite)

    // Stylized embracing couple seated together gazing toward sunset/lanterns
    const coupleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#200e18',
        roughness: 0.65,
        metalness: 0.05,
        emissive: '#3a1420',
        emissiveIntensity: 0.24,
      }),
    )

    const coupleGroup = new THREE.Group()
    coupleGroup.position.set(0, 0.33, 0.14)
    boatGroup.add(coupleGroup)

    // Person A (left, arm tenderly draped around Person B)
    const torsoA = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.16, 0.36, 8, 12)), coupleMat)
    torsoA.position.set(-0.16, 0.26, 0)
    torsoA.rotation.z = -0.14
    const headA = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 18, 18)), coupleMat)
    headA.position.set(-0.1, 0.64, -0.02)

    const armWrap = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.055, 0.32, 6, 10)), coupleMat)
    armWrap.position.set(0.08, 0.36, 0.12)
    armWrap.rotation.z = Math.PI / 2 - 0.18

    // Person B (Gabi, nestled gently against shoulder)
    const torsoB = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.145, 0.34, 8, 12)), coupleMat)
    torsoB.position.set(0.14, 0.24, 0.02)
    torsoB.rotation.z = 0.18
    const headB = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 18, 18)), coupleMat)
    headB.position.set(0.06, 0.59, 0.0)
    coupleGroup.add(torsoA, headA, armWrap, torsoB, headB)

    // === 4. HERO FIRST PAPER LANTERN & FINAL RADIANT LANTERN ===
    function buildHeroLanternMesh(scale = 1, glowColor = '#ffb85c') {
      const grp = new THREE.Group()
      const shellMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: paperTex,
          emissive: '#ff8a36',
          emissiveIntensity: 1.05,
          roughness: 0.6,
          transparent: true,
          opacity: 0.96,
        }),
      )
      const bodyGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.18, 0.52, 8, 1, false))
      const bodyMesh = new THREE.Mesh(bodyGeo, shellMat)
      grp.add(bodyMesh)

      const rimMesh = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.18, 0.014, 8, 16)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#4d2215' })),
      )
      rimMesh.rotation.x = Math.PI / 2
      rimMesh.position.y = -0.255
      grp.add(rimMesh)

      const flameMesh = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.075, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#fff3c4' })),
      )
      flameMesh.position.y = -0.18
      grp.add(flameMesh)

      const halo = new THREE.Sprite(
        trackMat(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: glowColor,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      )
      halo.scale.set(1.9, 2.2, 1)
      grp.add(halo)

      grp.scale.setScalar(scale)
      return { grp, shellMat, halo, flameMesh }
    }

    const heroLantern = buildHeroLanternMesh(1.05, '#ffbe66')
    heroLantern.grp.position.set(-0.35, 1.85, 3.0)
    scene.add(heroLantern.grp)

    const lastLantern = buildHeroLanternMesh(1.65, '#ffe08a')
    lastLantern.grp.position.set(0, 12, -8)
    lastLantern.grp.visible = false
    const lastHitMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.85, 12, 12)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    )
    lastHitMesh.userData = { isLastLantern: true }
    lastLantern.grp.add(lastHitMesh)
    scene.add(lastLantern.grp)

    // Golden sparkle burst particles around Final Lantern & atmosphere
    const sparkleCount = 110
    const sparkleGeo = trackGeo(new THREE.BufferGeometry())
    const sparklePositions = new Float32Array(sparkleCount * 3)
    const sparkleOffsets: Array<{ r: number; ang: number; speed: number; yOff: number }> = []
    for (let i = 0; i < sparkleCount; i++) {
      const r = 0.45 + Math.random() * 2.2
      const ang = Math.random() * Math.PI * 2
      sparkleOffsets.push({
        r,
        ang,
        speed: 0.4 + Math.random() * 0.9,
        yOff: (Math.random() - 0.5) * 2.0,
      })
      sparklePositions[i * 3] = Math.cos(ang) * r
      sparklePositions[i * 3 + 1] = sparkleOffsets[i].yOff
      sparklePositions[i * 3 + 2] = Math.sin(ang) * r
    }
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3))
    const sparklePoints = new THREE.Points(
      sparkleGeo,
      trackMat(
        new THREE.PointsMaterial({
          map: glowTex,
          color: '#ffe59c',
          size: 0.16,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    )
    scene.add(sparklePoints)

    // === 5. INSTANCED 1,000+ SKY LANTERNS (2 DRAW CALLS TOTAL!) ===
    const lanternCount = (container.clientWidth || 640) < 600 ? 780 : 1080
    const instBodyGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.095, 0.28, 6, 1, false))
    const instBodyMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: paperTex,
        transparent: true,
        opacity: 0,
      }),
    )
    const bodyInstanced = new THREE.InstancedMesh(instBodyGeo, instBodyMat, lanternCount)
    bodyInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    scene.add(bodyInstanced)

    const instHaloGeo = trackGeo(new THREE.PlaneGeometry(0.75, 0.85))
    const instHaloMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: glowTex,
        color: '#ffb764',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const haloInstanced = new THREE.InstancedMesh(instHaloGeo, instHaloMat, lanternCount)
    haloInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    scene.add(haloInstanced)

    const heartTargets = generateHeartTargets(lanternCount)
    const gabyTargets = generateGabyTargets(lanternCount)

    interface SkyParticle {
      pos: THREE.Vector3
      homePos: THREE.Vector3
      driftSpeed: number
      swayAmp: number
      swayFreq: number
      phase: number
      scale: number
    }

    const skyParticles: SkyParticle[] = []
    for (let i = 0; i < lanternCount; i++) {
      // Distribute naturally from distant horizon across full sky dome
      const z = -2.5 - Math.pow(Math.random(), 0.72) * 30
      const spreadX = (Math.abs(z) * 0.78 + 4.5) * (Math.random() - 0.5) * 1.85
      const y = 0.65 + Math.random() * 10.5
      const pos = new THREE.Vector3(spreadX, y, z)
      skyParticles.push({
        pos: pos.clone(),
        homePos: pos,
        driftSpeed: 0.14 + Math.random() * 0.28,
        swayAmp: 0.08 + Math.random() * 0.22,
        swayFreq: 0.4 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        scale: 0.62 + Math.random() * 0.78,
      })
    }

    // === 6. SIX SPECIAL INTERACTIVE GLOWING LANTERNS ===
    interface SpecialLanternObj {
      data: Day7LanternReason
      grp: THREE.Group
      shellMat: THREE.MeshStandardMaterial
      halo: THREE.Sprite
      ringMat: THREE.MeshBasicMaterial
      hitMesh: THREE.Mesh
      basePos: THREE.Vector3
      isHovered: boolean
    }

    const interactiveHitTargets: THREE.Object3D[] = [lastHitMesh]
    const specialObjs: SpecialLanternObj[] = specialLanterns.map((item, idx) => {
      const built = buildHeroLanternMesh(1.38, '#ffd28e')
      built.grp.position.set(item.position[0], item.position[1], item.position[2])
      built.grp.visible = false

      // Subtle golden filigree aura ring to gently distinguish each of the 6 special wishes
      const ringMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: '#ffdf9e',
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
        }),
      )
      const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.42, 0.48, 28)), ringMat)
      ring.rotation.x = Math.PI / 2 - 0.35
      built.grp.add(ring)

      // Large touch-friendly hit sphere for mobile & mouse raycasting
      const hitMesh = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(1.1, 12, 12)),
        trackMat(new THREE.MeshBasicMaterial({ visible: false })),
      )
      hitMesh.userData = { specialLanternId: item.id }
      built.grp.add(hitMesh)
      interactiveHitTargets.push(hitMesh)

      scene.add(built.grp)
      return {
        data: item,
        grp: built.grp,
        shellMat: built.shellMat,
        halo: built.halo,
        ringMat,
        hitMesh,
        basePos: new THREE.Vector3(
          item.position[0],
          item.position[1] + (idx % 2) * 0.25,
          item.position[2],
        ),
        isHovered: false,
      }
    })

    // === 7. RAYCASTING FOR SPECIAL LANTERNS & LAST LANTERN ===
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2()

    const updatePointer = (e: PointerEvent | MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    }

    const handlePointerMove = (e: PointerEvent) => {
      const st = stageRef.current
      updatePointer(e)
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(interactiveHitTargets, false)

      let hoveredAny = false
      specialObjs.forEach((s) => {
        s.isHovered = false
      })

      if (st === 'explore' || st === 'calmView') {
        for (const h of hits) {
          const sid = h.object.userData?.specialLanternId as number | undefined
          if (sid !== undefined) {
            const found = specialObjs.find((s) => s.data.id === sid)
            if (found) {
              found.isHovered = true
              hoveredAny = true
              break
            }
          }
        }
      } else if (st === 'lastLantern') {
        if (hits.some((h) => h.object.userData?.isLastLantern)) {
          hoveredAny = true
        }
      }

      renderer.domElement.style.cursor = hoveredAny ? 'pointer' : 'default'
    }

    const handleClick = (e: MouseEvent) => {
      const st = stageRef.current
      updatePointer(e)
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(interactiveHitTargets, false)
      if (!hits.length) return

      if (st === 'explore' || st === 'calmView') {
        for (const h of hits) {
          const sid = h.object.userData?.specialLanternId as number | undefined
          if (sid !== undefined) {
            const match = specialLanterns.find((s) => s.id === sid)
            if (match) {
              selectSpecialRef.current?.(match)
              return
            }
          }
        }
      } else if (st === 'lastLantern') {
        if (hits.some((h) => h.object.userData?.isLastLantern)) {
          touchLastRef.current?.()
        }
      }
    }

    renderer.domElement.addEventListener('pointermove', handlePointerMove)
    renderer.domElement.addEventListener('click', handleClick)

    // === 8. RESPONSIVE RESIZE ===
    let resizeRaf = 0
    const handleResize = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      resizeRaf = window.requestAnimationFrame(() => {
        if (!container) return
        const w = container.clientWidth || 640
        const h = container.clientHeight || 420
        const aspect = w / h
        camera.aspect = aspect
        camera.fov = aspect < 0.85 ? 54 : 46
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      })
    }
    const ro = new ResizeObserver(handleResize)
    ro.observe(container)
    handleResize()

    // === 9. CINEMATIC RENDER LOOP ===
    let rafId = 0
    const clock = new THREE.Clock()
    const dummy = new THREE.Object3D()
    const desiredCamPos = new THREE.Vector3()
    const desiredLook = new THREE.Vector3()

    let duskMix = 0.05
    let swarmOpacity = 0.0
    let specialReveal = 0.0
    let heartMorph = 0.0
    let gabyMorph = 0.0
    let lastLanternReveal = 0.0
    let releaseProgress = 0.0
    let lastTriggeredBoost = 0.0

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()

      const st = stageRef.current
      const discovered = discoveredRef.current
      const focusedId = focusedRef.current
      const aspect = camera.aspect || 1.5
      const portraitOffsetZ = aspect < 0.9 ? 2.4 : 0

      // Smooth state target weights
      const targetDusk =
        st === 'initial'
          ? 0.08
          : st === 'releasing'
            ? 0.25
            : st === 'skyFill' || st === 'explore'
              ? 0.56
              : 0.78
      duskMix += (targetDusk - duskMix) * 0.035

      const targetSwarmOpacity =
        st === 'initial' || st === 'releasing'
          ? 0.0
          : st === 'lastLantern' || st === 'lastTriggered' || st === 'letter'
            ? 0.14
            : 0.96
      swarmOpacity += (targetSwarmOpacity - swarmOpacity) * 0.035

      const targetSpecialReveal = st === 'explore' || st === 'calmView' ? 1.0 : 0.0
      specialReveal += (targetSpecialReveal - specialReveal) * 0.065

      const targetHeartMorph = st === 'heart' ? 1.0 : 0.0
      const targetGabyMorph = st === 'gaby' ? 1.0 : 0.0
      heartMorph += (targetHeartMorph - heartMorph) * (st === 'heart' ? 0.032 : 0.06)
      gabyMorph += (targetGabyMorph - gabyMorph) * (st === 'gaby' ? 0.035 : 0.06)

      const targetLastReveal = st === 'lastLantern' || st === 'lastTriggered' ? 1.0 : 0.0
      lastLanternReveal += (targetLastReveal - lastLanternReveal) * 0.06

      if (st === 'initial') {
        releaseProgress = 0.0
      } else if (st === 'releasing') {
        releaseProgress = Math.min(1.0, releaseProgress + dt * 0.26)
      } else {
        releaseProgress = 1.0
      }

      if (st === 'lastTriggered') {
        lastTriggeredBoost = Math.min(1.0, lastTriggeredBoost + dt * 0.52)
      } else {
        lastTriggeredBoost = Math.max(0.0, lastTriggeredBoost - dt * 0.9)
      }

      // Update shaders
      skyUniforms.uTime.value = elapsed
      skyUniforms.uDuskMix.value = duskMix
      waterUniforms.uTime.value = elapsed
      waterUniforms.uDuskMix.value = duskMix
      waterUniforms.uSwarmGlow.value = swarmOpacity * (1.0 - heartMorph * 0.35 - gabyMorph * 0.35)
      waterUniforms.uFormationGlow.value = Math.max(heartMorph, gabyMorph)

      // Boat gentle buoyancy synced with water ripples
      boatGroup.position.y = 0.03 + Math.sin(elapsed * 1.15) * 0.035
      boatGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.025
      boatGroup.rotation.x = Math.cos(elapsed * 1.05) * 0.018

      // Hero first lantern trajectory (resting gently beside boat -> rises smoothly to sky)
      if (st === 'initial' || st === 'releasing' || st === 'skyFill') {
        heroLantern.grp.visible = true
        const startPos = new THREE.Vector3(-0.35, 1.85 + Math.sin(elapsed * 1.7) * 0.08, 3.0)
        const midSkyPos = new THREE.Vector3(
          Math.sin(elapsed * 0.5) * 0.22,
          5.3 + Math.sin(elapsed * 0.9) * 0.14,
          -6.2,
        )
        const ease = 1 - Math.pow(1 - releaseProgress, 2.2)
        heroLantern.grp.position.lerpVectors(startPos, midSkyPos, ease)
        heroLantern.grp.rotation.z = Math.sin(elapsed * 1.4) * 0.06
        heroLantern.shellMat.emissiveIntensity = 1.0 + Math.sin(elapsed * 7.5) * 0.12
        waterUniforms.uHeroLantern.value.copy(heroLantern.grp.position)
        waterUniforms.uHeroGlow.value = st === 'skyFill' ? 0.65 : 1.05
        warmLanternPoint.position.copy(heroLantern.grp.position)
      } else {
        heroLantern.grp.visible = false
        waterUniforms.uHeroLantern.value.copy(lastLantern.grp.position)
        waterUniforms.uHeroGlow.value = lastLanternReveal * 1.35
      }

      // Last Radiant Lantern ("Hay un último deseo...")
      if (lastLanternReveal > 0.02) {
        lastLantern.grp.visible = true
        const baseY = 2.15 + Math.sin(elapsed * 1.4) * 0.1 + lastTriggeredBoost * 2.1
        const baseZ = 1.65 - lastTriggeredBoost * 1.4
        lastLantern.grp.position.lerp(new THREE.Vector3(0, baseY, baseZ), 0.1)
        lastLantern.grp.rotation.y = elapsed * 0.35
        lastLantern.shellMat.emissiveIntensity =
          1.25 + lastTriggeredBoost * 1.6 + Math.sin(elapsed * 9) * 0.15
        lastLantern.halo.scale.setScalar(2.4 + lastTriggeredBoost * 2.1 + Math.sin(elapsed * 3) * 0.15)
        warmLanternPoint.position.copy(lastLantern.grp.position)
      } else {
        lastLantern.grp.visible = false
      }

      // Orbiting golden particles around active focal lantern / calm evening atmosphere
      const sparkAttr = sparkleGeo.getAttribute('position') as THREE.BufferAttribute
      const sparkleAnchor =
        lastLanternReveal > 0.15
          ? lastLantern.grp.position
          : new THREE.Vector3(0, 3.4, -4.5)
      for (let i = 0; i < sparkleCount; i++) {
        const s = sparkleOffsets[i]
        const ang = s.ang + elapsed * s.speed * (0.45 + lastTriggeredBoost * 1.1)
        const rad = s.r * (lastLanternReveal > 0.15 ? 0.72 + lastTriggeredBoost * 0.9 : 2.6)
        sparkAttr.setXYZ(
          i,
          sparkleAnchor.x + Math.cos(ang) * rad,
          sparkleAnchor.y + s.yOff + Math.sin(elapsed * 1.3 + i) * 0.35 + lastTriggeredBoost * 0.9,
          sparkleAnchor.z + Math.sin(ang) * rad,
        )
      }
      sparkAttr.needsUpdate = true

      // Update Instanced 1,000+ Sky Lanterns
      instBodyMat.opacity = swarmOpacity * 0.92
      instHaloMat.opacity = swarmOpacity * 0.72

      for (let i = 0; i < lanternCount; i++) {
        const p = skyParticles[i]
        if (swarmOpacity > 0.01) {
          p.homePos.y += dt * p.driftSpeed
          if (p.homePos.y > 12.2) {
            p.homePos.y = 0.55
          }
          const swayX = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp
          const freePosX = p.homePos.x + swayX
          const freePosY = p.homePos.y
          const freePosZ = p.homePos.z

          let tx = freePosX
          let ty = freePosY
          let tz = freePosZ

          const ht = heartTargets[i]
          const gt = gabyTargets[i]

          if (gabyMorph > 0.01 || heartMorph > 0.01) {
            const hX = ht.x + swayX * 0.25
            const hY = ht.y + Math.sin(elapsed * 1.4 + p.phase) * 0.06
            const hZ = ht.z
            const gX = gt.x + swayX * 0.16
            const gY = gt.y + Math.sin(elapsed * 1.5 + p.phase) * 0.05
            const gZ = gt.z

            if (gabyMorph >= heartMorph) {
              const blendFromHeart = heartMorph / Math.max(0.01, gabyMorph + heartMorph)
              const midX = THREE.MathUtils.lerp(freePosX, hX, Math.min(1, heartMorph * 2))
              const midY = THREE.MathUtils.lerp(freePosY, hY, Math.min(1, heartMorph * 2))
              const midZ = THREE.MathUtils.lerp(freePosZ, hZ, Math.min(1, heartMorph * 2))
              tx = THREE.MathUtils.lerp(
                blendFromHeart > 0.1 ? midX : freePosX,
                gX,
                gabyMorph,
              )
              ty = THREE.MathUtils.lerp(
                blendFromHeart > 0.1 ? midY : freePosY,
                gY,
                gabyMorph,
              )
              tz = THREE.MathUtils.lerp(
                blendFromHeart > 0.1 ? midZ : freePosZ,
                gZ,
                gabyMorph,
              )
            } else {
              tx = THREE.MathUtils.lerp(freePosX, hX, heartMorph)
              ty = THREE.MathUtils.lerp(freePosY, hY, heartMorph)
              tz = THREE.MathUtils.lerp(freePosZ, hZ, heartMorph)
            }
          }

          p.pos.lerp(new THREE.Vector3(tx, ty, tz), 0.11)
        }

        const effectiveScale =
          swarmOpacity < 0.02
            ? 0.0001
            : p.scale * (heartMorph > 0.3 || gabyMorph > 0.3 ? 0.85 : 1.0)

        dummy.position.copy(p.pos)
        dummy.rotation.set(0, p.phase + elapsed * 0.2, Math.sin(elapsed + p.phase) * 0.06)
        dummy.scale.setScalar(effectiveScale)
        dummy.updateMatrix()
        bodyInstanced.setMatrixAt(i, dummy.matrix)

        dummy.quaternion.copy(camera.quaternion)
        dummy.scale.setScalar(effectiveScale)
        dummy.updateMatrix()
        haloInstanced.setMatrixAt(i, dummy.matrix)
      }
      bodyInstanced.instanceMatrix.needsUpdate = true
      haloInstanced.instanceMatrix.needsUpdate = true

      // Update the 6 Special Interactive Lanterns
      specialObjs.forEach((obj, idx) => {
        if (specialReveal < 0.03) {
          obj.grp.visible = false
          return
        }
        obj.grp.visible = true
        const isDone = discovered.includes(obj.data.id)
        const isFocus = focusedId === obj.data.id

        const bobY = Math.sin(elapsed * 1.15 + idx * 1.3) * 0.16
        const bobX = Math.cos(elapsed * 0.75 + idx * 1.7) * 0.12
        obj.grp.position.set(obj.basePos.x + bobX, obj.basePos.y + bobY, obj.basePos.z)
        obj.grp.rotation.y = elapsed * 0.25 + idx

        const hoverBoost = obj.isHovered ? 0.18 : 0.0
        const focusBoost = isFocus ? 0.28 : 0.0
        obj.grp.scale.setScalar((1.35 + hoverBoost + focusBoost) * specialReveal)

        if (isDone) {
          // Tranquil warm pearlescent-emerald tint when already discovered
          obj.shellMat.emissive.set('#62c49e')
          obj.shellMat.emissiveIntensity = isFocus ? 1.45 : 0.92
          obj.halo.material.color.set('#9ef0cb')
          obj.ringMat.color.set('#a8f5d3')
          obj.ringMat.opacity = 0.58
        } else {
          // Radiant rose-gold wish aura waiting to be touched
          const pulse = 1.05 + Math.sin(elapsed * 3.1 + idx) * 0.22
          obj.shellMat.emissive.set('#ff8f52')
          obj.shellMat.emissiveIntensity = (isFocus ? 1.75 : pulse) + (obj.isHovered ? 0.45 : 0)
          obj.halo.material.color.set(obj.isHovered ? '#fff1b8' : '#ffb872')
          obj.ringMat.color.set('#ffe29c')
          obj.ringMat.opacity = obj.isHovered ? 0.85 : 0.45
        }
      })

      // Dynamic Camera Framing across acts
      const gentleDriftX = Math.sin(elapsed * 0.24) * 0.26
      const gentleDriftY = Math.cos(elapsed * 0.2) * 0.08

      if (focusedId !== null && (st === 'explore' || st === 'calmView')) {
        const targetObj = specialObjs.find((s) => s.data.id === focusedId)
        if (targetObj) {
          desiredCamPos.set(
            targetObj.grp.position.x * 0.58,
            targetObj.grp.position.y - 0.15,
            targetObj.grp.position.z + 5.6 + portraitOffsetZ * 0.5,
          )
          desiredLook.copy(targetObj.grp.position)
        }
      } else if (st === 'initial') {
        desiredCamPos.set(0.35 + gentleDriftX * 0.5, 2.25 + gentleDriftY, 8.8 + portraitOffsetZ)
        desiredLook.set(-0.2, 1.8, -6.5)
      } else if (st === 'releasing') {
        desiredCamPos.set(0.15 + gentleDriftX * 0.5, 2.55, 8.6 + portraitOffsetZ)
        desiredLook.set(
          heroLantern.grp.position.x * 0.4,
          Math.max(2.0, heroLantern.grp.position.y * 0.85),
          -8.0,
        )
      } else if (st === 'heart' || st === 'gaby') {
        desiredCamPos.set(0.3 + gentleDriftX * 0.65, 2.5 + gentleDriftY, 10.6 + portraitOffsetZ)
        desiredLook.set(0, 4.15, -11.4)
      } else if (st === 'lastLantern' || st === 'lastTriggered') {
        desiredCamPos.set(gentleDriftX * 0.35, 2.35 + lastTriggeredBoost * 0.7, 7.9 + portraitOffsetZ * 0.7)
        desiredLook.set(0, 2.2 + lastTriggeredBoost * 1.4, -2.5)
      } else if (st === 'letter') {
        desiredCamPos.set(gentleDriftX * 0.4, 2.4, 9.6 + portraitOffsetZ)
        desiredLook.set(0, 3.8, -12.0)
      } else {
        // Explore / skyFill / calmView
        desiredCamPos.set(gentleDriftX, 2.65 + gentleDriftY, 9.4 + portraitOffsetZ)
        desiredLook.set(0, 4.35, -10.0)
      }

      camera.position.lerp(desiredCamPos, 0.042)
      camLookTarget.lerp(desiredLook, 0.048)
      camera.lookAt(camLookTarget)

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', handlePointerMove)
      renderer.domElement.removeEventListener('click', handleClick)
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    }
  }, [specialLanterns])

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(180deg,#1B0D2C_0%,#85324E_48%,#F08A4B_85%,#29132E_100%)] text-center text-[#FFF8F0]">
        <p className="font-letter text-lg italic">Noche de las Velitas junto al lago ♡</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full touch-pan-y"
      aria-label="Escena 3D interactiva al atardecer sobre el lago con faroles voladores"
    />
  )
}
