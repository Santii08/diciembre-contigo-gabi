import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { DAY_21_DATA, type Day21BookPage } from '../../data/days17to24'
import {
  WebGLStageShell,
  buildBotanicalFlower,
  createHeartShape2D,
  createRadialGlowTexture,
  createStarShape,
  createVelvetTexture,
  createWoodGrainTexture,
} from '../shared/WebGLStageShell'

interface Book3DSceneProps {
  started: boolean
  bookOpened: boolean
  closingBook: boolean
  currentPage: number
  onTapBook: () => void
}

function createBookCoverTexture(title: string): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 680
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 512, 680)
  g.addColorStop(0, '#6a1b31')
  g.addColorStop(0.5, '#541225')
  g.addColorStop(1, '#3d0c1a')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 512, 680)

  // Filigree gold ornamental border
  ctx.strokeStyle = '#dfbd79'
  ctx.lineWidth = 6
  ctx.strokeRect(26, 26, 460, 628)
  ctx.lineWidth = 2
  ctx.strokeRect(42, 42, 428, 596)

  ctx.fillStyle = '#f2d99d'
  ctx.font = 'italic 600 38px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Wrap title nicely into 2 lines
  const words = title.split(' ')
  const mid = Math.ceil(words.length / 2)
  ctx.fillText(words.slice(0, mid).join(' '), 256, 260)
  ctx.fillText(words.slice(mid).join(' '), 256, 314)

  ctx.font = '500 24px Georgia, serif'
  ctx.fillText('♡', 256, 412)

  ctx.font = '500 18px Georgia, serif'
  ctx.fillStyle = '#d7b269'
  ctx.fillText('EDICIÓN PARA TI, MI AMOR', 256, 520)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createSpreadPageTexture(heading: string, isLeft: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 420
  c.height = 560
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fbf3e4'
  ctx.fillRect(0, 0, 420, 560)

  // Subtle parchment shading near spine
  const spineGrad = ctx.createLinearGradient(isLeft ? 340 : 0, 0, isLeft ? 420 : 80, 0)
  spineGrad.addColorStop(isLeft ? 0 : 1, 'rgba(130,96,70,0)')
  spineGrad.addColorStop(isLeft ? 1 : 0, 'rgba(130,96,70,0.18)')
  ctx.fillStyle = spineGrad
  ctx.fillRect(0, 0, 420, 560)

  ctx.strokeStyle = 'rgba(186,144,82,0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(22, 24, 376, 512)

  ctx.fillStyle = '#74233b'
  ctx.font = 'italic 600 24px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText(heading, 210, 78)

  ctx.strokeStyle = 'rgba(186,144,82,0.4)'
  ctx.beginPath()
  ctx.moveTo(95, 96)
  ctx.lineTo(325, 96)
  ctx.stroke()

  // Handwritten-style ruled script lines
  ctx.strokeStyle = 'rgba(110,82,68,0.16)'
  ctx.lineWidth = 1.5
  for (let y = 135; y < 480; y += 28) {
    ctx.beginPath()
    ctx.moveTo(56, y)
    ctx.lineTo(364, y)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function buildPopupSculpture(
  kind: Day21BookPage['popupKind'],
  track: <T extends { dispose: () => void }>(d: T) => T,
): THREE.Group {
  const g = new THREE.Group()
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: '#e5bf74', roughness: 0.24, metalness: 0.78, envMapIntensity: 1.3 }),
  )
  const rosePaperMat = track(new THREE.MeshStandardMaterial({ color: '#d87a96', roughness: 0.6, side: THREE.DoubleSide }))
  const creamPaperMat = track(new THREE.MeshStandardMaterial({ color: '#fbf1e3', roughness: 0.65, side: THREE.DoubleSide }))
  const winePaperMat = track(new THREE.MeshStandardMaterial({ color: '#7b2640', roughness: 0.62, side: THREE.DoubleSide }))

  const heartGeo = track(
    new THREE.ExtrudeGeometry(createHeartShape2D(0.28), {
      depth: 0.04,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    }),
  )
  heartGeo.center()

  const starGeo = track(
    new THREE.ExtrudeGeometry(createStarShape(0.22, 0.09, 5), {
      depth: 0.036,
      bevelEnabled: true,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      bevelSegments: 2,
    }),
  )
  starGeo.center()

  // Layered paper stage steps anchored to spine fold
  const stageBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.03, 0.55)), creamPaperMat)
  stageBase.position.y = 0.015
  g.add(stageBase)

  switch (kind) {
    case 'corazones': {
      const h1 = new THREE.Mesh(heartGeo, winePaperMat)
      h1.position.set(-0.14, 0.34, 0)
      h1.rotation.y = 0.2
      const h2 = new THREE.Mesh(heartGeo, rosePaperMat)
      h2.scale.setScalar(0.84)
      h2.position.set(0.16, 0.28, 0.08)
      h2.rotation.y = -0.25
      const arch = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.016, 8, 28, Math.PI)), goldMat)
      arch.position.set(0, 0.05, -0.1)
      g.add(h1, h2, arch)
      break
    }
    case 'flores': {
      for (const [fx, fz, sc, col1, col2] of [
        [-0.22, 0.06, 0.9, '#e78ca6', '#fce0e8'],
        [0, -0.04, 1.15, '#df7291', '#fff5f8'],
        [0.24, 0.06, 0.88, '#f4bccb', '#fff5f8'],
      ] as Array<[number, number, number, string, string]>) {
        const stem = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.01, 0.012, 0.34 * sc, 8)),
          track(new THREE.MeshStandardMaterial({ color: '#45764c', roughness: 0.7 })),
        )
        stem.position.set(fx, 0.17 * sc, fz)
        const fl = buildBotanicalFlower('tulipan', col1, col2, track)
        fl.scale.setScalar(0.85 * sc)
        fl.position.set(fx, 0.36 * sc, fz)
        g.add(stem, fl)
      }
      break
    }
    case 'estrella_laurel': {
      const star = new THREE.Mesh(starGeo, goldMat)
      star.position.set(0, 0.38, 0)
      const wreath = new THREE.Mesh(track(new THREE.TorusGeometry(0.34, 0.025, 8, 28, Math.PI * 1.45)), goldMat)
      wreath.rotation.z = -Math.PI * 0.22
      wreath.position.set(0, 0.32, -0.04)
      g.add(star, wreath)
      break
    }
    case 'abrazo': {
      // Interlocking sculptural crescent ribbons embracing a warm heart
      const c1 = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.032, 10, 26, Math.PI * 1.25)), rosePaperMat)
      c1.position.set(-0.08, 0.28, 0)
      c1.rotation.z = 0.6
      const c2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.032, 10, 26, Math.PI * 1.25)), winePaperMat)
      c2.position.set(0.08, 0.28, 0.05)
      c2.rotation.z = -2.5
      const centerH = new THREE.Mesh(heartGeo, goldMat)
      centerH.scale.setScalar(0.68)
      centerH.position.set(0, 0.29, 0.04)
      g.add(c1, c2, centerH)
      break
    }
    case 'sonrisa_sol': {
      const sun = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.18, 0.035, 24)), goldMat)
      sun.rotation.x = Math.PI / 2
      sun.position.set(0, 0.38, 0)
      g.add(sun)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        const ray = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.14, 0.02)), goldMat)
        ray.position.set(Math.cos(a) * 0.28, 0.38 + Math.sin(a) * 0.28, 0)
        ray.rotation.z = a + Math.PI / 2
        g.add(ray)
      }
      break
    }
    case 'casa': {
      // Pop-up romantic European paper cottage with pitched roof & heart chimney smoke
      const walls = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.28, 0.34)), creamPaperMat)
      walls.position.set(0, 0.17, 0)
      const roofL = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.025, 0.4)), winePaperMat)
      roofL.position.set(-0.14, 0.36, 0)
      roofL.rotation.z = 0.62
      const roofR = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.025, 0.4)), winePaperMat)
      roofR.position.set(0.14, 0.36, 0)
      roofR.rotation.z = -0.62
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.15, 0.03)), goldMat)
      door.position.set(0, 0.11, 0.18)
      const roofHeart = new THREE.Mesh(heartGeo, rosePaperMat)
      roofHeart.scale.setScalar(0.48)
      roofHeart.position.set(0, 0.56, 0)
      g.add(walls, roofL, roofR, door, roofHeart)
      break
    }
    case 'farol': {
      const stand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.028, 0.52, 10)), goldMat)
      stand.position.set(-0.12, 0.28, 0)
      const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.02, 0.02)), goldMat)
      arm.position.set(-0.02, 0.53, 0)
      const lanternBody = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.075, 0.06, 0.16, 6)),
        track(new THREE.MeshStandardMaterial({ color: '#ffe5a3', emissive: '#ffae42', emissiveIntensity: 1.6 })),
      )
      lanternBody.position.set(0.06, 0.42, 0)
      g.add(stand, arm, lanternBody)
      break
    }
    case 'mariposa': {
      const wingS = new THREE.Shape()
      wingS.moveTo(0, 0)
      wingS.bezierCurveTo(0.14, 0.24, 0.38, 0.18, 0.28, -0.02)
      wingS.bezierCurveTo(0.24, -0.22, 0.06, -0.18, 0, -0.04)
      const wingG = track(new THREE.ExtrudeGeometry(wingS, { depth: 0.016, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005 }))
      for (const side of [-1, 1]) {
        const w = new THREE.Mesh(wingG, rosePaperMat)
        w.position.set(0, 0.34, 0)
        w.scale.x = side
        w.rotation.y = side * -0.45
        g.add(w)
      }
      const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.018, 0.28, 10)), goldMat)
      body.position.set(0, 0.34, 0.02)
      g.add(body)
      break
    }
    case 'brujula': {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.026, 12, 32)), goldMat)
      ring.position.set(0, 0.32, 0)
      const dial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24)), creamPaperMat)
      dial.rotation.x = Math.PI / 2
      dial.position.set(0, 0.32, 0)
      const needleN = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.18, 4)), winePaperMat)
      needleN.position.set(0, 0.39, 0.02)
      needleN.rotation.z = -0.35
      const needleS = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.18, 4)), goldMat)
      needleS.position.set(0.04, 0.24, 0.02)
      needleS.rotation.z = Math.PI - 0.35
      g.add(ring, dial, needleN, needleS)
      break
    }
    case 'corona_corazon': {
      const bigH = new THREE.Mesh(heartGeo, winePaperMat)
      bigH.scale.setScalar(1.15)
      bigH.position.set(0, 0.28, 0)
      const crownRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.11, 0.07, 8)), goldMat)
      crownRing.position.set(0, 0.57, 0)
      g.add(bigH, crownRing)
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        const tip = new THREE.Mesh(track(new THREE.SphereGeometry(0.024, 8, 8)), goldMat)
        tip.position.set(Math.cos(a) * 0.13, 0.62, Math.sin(a) * 0.13)
        g.add(tip)
      }
      break
    }
  }
  return g
}

export function Book3DScene(props: Book3DSceneProps) {
  const propsRef = useRef(props)
  useEffect(() => {
    propsRef.current = props
  }, [props])

  return (
    <WebGLStageShell
      ariaLabel="Escritorio literario en 3D con libro de terciopelo burdeos y esculturas pop-up"
      fallbackTitle={DAY_21_DATA.title}
      fallbackBody="Abre el libro y pasa sus páginas para descubrir cada escultura y razón."
      bgClass="bg-[#2c1921]"
      setupScene={({ scene, camera, renderer, track, isPortrait }) => {
        scene.background = new THREE.Color('#27161e')
        scene.fog = new THREE.FogExp2('#27161e', 0.035)

        camera.position.set(0, 2.75, 4.35)
        const lookAtTarget = new THREE.Vector3(0, 0.72, 0.05)
        const desiredCam = new THREE.Vector3()
        const desiredLook = new THREE.Vector3()

        const glowTex = track(createRadialGlowTexture('rgba(255, 245, 214, 1)', 'rgba(225, 175, 108, 0.45)'))
        const woodTex = track(createWoodGrainTexture('#4e2f21', '#2c170f'))
        woodTex.repeat.set(3, 2)
        const velvetTex = track(createVelvetTexture('#641b30'))

        // Moody warm library lighting
        scene.add(new THREE.HemisphereLight('#ffe9cf', '#462632', 0.88))

        const deskLampLight = new THREE.SpotLight('#ffd89a', 2.4, 9, Math.PI / 3.4, 0.48, 1.2)
        deskLampLight.position.set(-1.35, 2.25, -0.35)
        deskLampLight.target.position.set(0, 0.52, 0.1)
        deskLampLight.castShadow = true
        deskLampLight.shadow.mapSize.set(1024, 1024)
        scene.add(deskLampLight, deskLampLight.target)

        const candleGlow = new THREE.PointLight('#ffb75e', 1.2, 5, 1.6)
        candleGlow.position.set(1.42, 1.05, -0.42)
        scene.add(candleGlow)

        // Materials
        const walnutMat = track(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42 }))
        const darkWallMat = track(new THREE.MeshStandardMaterial({ color: '#38222a', roughness: 0.88 }))
        const velvetMat = track(new THREE.MeshStandardMaterial({ map: velvetTex, roughness: 0.88 }))
        const brassMat = track(
          new THREE.MeshStandardMaterial({ color: '#ddb66d', roughness: 0.22, metalness: 0.86, envMapIntensity: 1.4 }),
        )
        const creamMat = track(new THREE.MeshStandardMaterial({ color: '#faf1e2', roughness: 0.72 }))
        const wineCurtainMat = track(new THREE.MeshStandardMaterial({ map: track(createVelvetTexture('#4f1829')), roughness: 0.9 }))

        // Dark Walnut Desk + Background Library Bookshelves + Left Velvet Curtain
        const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.16, 3.6)), walnutMat)
        deskTop.position.set(0, 0.42, 0.15)
        deskTop.receiveShadow = true
        scene.add(deskTop)

        const deskMatLeather = new THREE.Mesh(
          track(new THREE.BoxGeometry(2.9, 0.015, 1.9)),
          track(new THREE.MeshStandardMaterial({ color: '#3b1922', roughness: 0.65 })),
        )
        deskMatLeather.position.set(0, 0.506, 0.12)
        deskMatLeather.receiveShadow = true
        scene.add(deskMatLeather)

        const backWall = new THREE.Mesh(track(new THREE.PlaneGeometry(12, 6.5)), darkWallMat)
        backWall.position.set(0, 2.8, -1.7)
        scene.add(backWall)

        // Library bookshelf in soft background depth
        const shelfFrame = new THREE.Mesh(track(new THREE.BoxGeometry(4.2, 2.4, 0.35)), walnutMat)
        shelfFrame.position.set(0.35, 2.05, -1.52)
        scene.add(shelfFrame)
        for (const sy of [1.4, 2.15]) {
          const plank = new THREE.Mesh(track(new THREE.BoxGeometry(4.0, 0.05, 0.4)), walnutMat)
          plank.position.set(0.35, sy, -1.45)
          scene.add(plank)
          for (let b = 0; b < 11; b++) {
            const book = new THREE.Mesh(
              track(new THREE.BoxGeometry(0.11, 0.38 + (b % 3) * 0.06, 0.24)),
              b % 3 === 0 ? velvetMat : b % 2 === 0 ? brassMat : walnutMat,
            )
            book.position.set(-1.1 + b * 0.26, sy + 0.22, -1.42)
            scene.add(book)
          }
        }

        // Draped wine velvet curtains framing left background
        for (let f = 0; f < 4; f++) {
          const drape = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 3.6, 12)), wineCurtainMat)
          drape.position.set(-2.95 + f * 0.18, 2.1, -1.45)
          scene.add(drape)
        }

        // Brass Articulated Reading Lamp (Left of desk)
        const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 20)), brassMat)
        lampBase.position.set(-1.68, 0.53, -0.45)
        const lampPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.025, 1.05, 12)), brassMat)
        lampPole.position.set(-1.68, 1.05, -0.45)
        const lampArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.5, 10)), brassMat)
        lampArm.position.set(-1.48, 1.56, -0.35)
        lampArm.rotation.z = -1.1
        const lampShade = new THREE.Mesh(
          track(new THREE.ConeGeometry(0.24, 0.2, 20)),
          track(new THREE.MeshStandardMaterial({ color: '#1d4d38', roughness: 0.32, metalness: 0.25 })),
        )
        lampShade.position.set(-1.32, 1.52, -0.28)
        lampShade.rotation.z = -0.32
        const lampBulbGlow = new THREE.Sprite(
          track(new THREE.SpriteMaterial({ map: glowTex, color: '#ffdf9e', transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })),
        )
        lampBulbGlow.position.set(-1.3, 1.4, -0.28)
        lampBulbGlow.scale.set(0.65, 0.65, 1)
        scene.add(lampBase, lampPole, lampArm, lampShade, lampBulbGlow)

        // Candle + Dried Flowers + Fountain Pen on Right of Desk
        const candleHolder = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 14)), brassMat)
        candleHolder.position.set(1.48, 0.55, -0.42)
        const candleWax = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.052, 0.24, 14)), creamMat)
        candleWax.position.set(1.48, 0.7, -0.42)
        const candleFlame = new THREE.Mesh(
          track(new THREE.ConeGeometry(0.018, 0.06, 10)),
          track(new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ff9e3b', emissiveIntensity: 2.3 })),
        )
        candleFlame.position.set(1.48, 0.85, -0.42)
        scene.add(candleHolder, candleWax, candleFlame)

        const pen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.01, 0.38, 10)), brassMat)
        pen.rotation.set(Math.PI / 2, 0, -0.62)
        pen.position.set(1.36, 0.52, 0.42)
        scene.add(pen)

        const dryVase = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.055, 0.085, 0.24, 16)),
          track(new THREE.MeshPhysicalMaterial({ color: '#b47c4a', transparent: true, opacity: 0.72, roughness: 0.15 })),
        )
        dryVase.position.set(-1.62, 0.62, 0.32)
        scene.add(dryVase)
        for (const [fx, fz] of [
          [-1.65, 0.31],
          [-1.58, 0.35],
        ]) {
          const fl = buildBotanicalFlower('lavanda', '#d7b484', '#f3dfb9', track)
          fl.scale.setScalar(0.58)
          fl.position.set(fx, 0.84, fz)
          scene.add(fl)
        }

        // COLLECTOR VELVET BOOK WITH EMBOSSED COVER, SILK RIBBON & 10 POP-UP SCULPTURES
        const bookRoot = new THREE.Group()
        bookRoot.position.set(0, 0.52, 0.12)

        const coverTex = track(createBookCoverTexture(DAY_21_DATA.coverTitle))
        const leftPageTex = track(createSpreadPageTexture('Para ti, mi amor', true))
        const rightPageTex = track(createSpreadPageTexture('Nuestro capítulo', false))

        // Spine & two articulated halves
        const spine = new THREE.Mesh(track(new THREE.CylinderGeometry(0.068, 0.068, 1.48, 14)), velvetMat)
        spine.rotation.x = Math.PI / 2
        spine.position.y = 0.045
        bookRoot.add(spine)

        const leftPivot = new THREE.Group()
        const rightPivot = new THREE.Group()
        leftPivot.position.set(0, 0.03, 0)
        rightPivot.position.set(0, 0.03, 0)

        const coverW = 1.02
        const coverD = 1.46

        // Left board (flips open -PI to rest flat on left)
        const leftBoard = new THREE.Mesh(track(new THREE.BoxGeometry(coverW, 0.042, coverD)), velvetMat)
        leftBoard.position.set(-coverW / 2 - 0.015, 0, 0)
        leftBoard.castShadow = true
        leftBoard.userData.isBook = true
        const frontCoverArt = new THREE.Mesh(
          track(new THREE.PlaneGeometry(coverW - 0.04, coverD - 0.04)),
          track(new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.55 })),
        )
        frontCoverArt.rotation.x = -Math.PI / 2
        frontCoverArt.position.set(-coverW / 2 - 0.015, 0.023, 0)
        //Wait: when book is CLOSED, leftPivot is rotated to +PI so its TOP face faces UP over rightBoard!
        // Let's make leftBoard inner page face +Y when opened (rot=0), and frontCoverArt on -Y so when closed (rot=-PI) it faces UP!
        frontCoverArt.rotation.x = Math.PI / 2
        frontCoverArt.rotation.z = Math.PI
        frontCoverArt.position.set(-coverW / 2 - 0.015, -0.023, 0)

        const leftBlock = new THREE.Mesh(track(new THREE.BoxGeometry(coverW - 0.07, 0.072, coverD - 0.07)), creamMat)
        leftBlock.position.set(-coverW / 2 + 0.01, 0.056, 0)
        const leftPageFace = new THREE.Mesh(
          track(new THREE.PlaneGeometry(coverW - 0.09, coverD - 0.09)),
          track(new THREE.MeshStandardMaterial({ map: leftPageTex, roughness: 0.85 })),
        )
        leftPageFace.rotation.x = -Math.PI / 2
        leftPageFace.position.set(-coverW / 2 + 0.01, 0.094, 0)
        leftPivot.add(leftBoard, frontCoverArt, leftBlock, leftPageFace)

        // Right board & page stack
        const rightBoard = new THREE.Mesh(track(new THREE.BoxGeometry(coverW, 0.042, coverD)), velvetMat)
        rightBoard.position.set(coverW / 2 + 0.015, 0, 0)
        rightBoard.castShadow = true
        rightBoard.userData.isBook = true
        const rightBlock = new THREE.Mesh(track(new THREE.BoxGeometry(coverW - 0.07, 0.072, coverD - 0.07)), creamMat)
        rightBlock.position.set(coverW / 2 - 0.01, 0.056, 0)
        const rightPageFace = new THREE.Mesh(
          track(new THREE.PlaneGeometry(coverW - 0.09, coverD - 0.09)),
          track(new THREE.MeshStandardMaterial({ map: rightPageTex, roughness: 0.85 })),
        )
        rightPageFace.rotation.x = -Math.PI / 2
        rightPageFace.position.set(coverW / 2 - 0.01, 0.094, 0)
        rightPageFace.userData.isBook = true
        rightPivot.add(rightBoard, rightBlock, rightPageFace)

        // Silk ribbon bookmark extending out bottom spine
        const bookmark = new THREE.Mesh(
          track(new THREE.BoxGeometry(0.05, 0.008, 0.42)),
          track(new THREE.MeshStandardMaterial({ color: '#8f2442', roughness: 0.35 })),
        )
        bookmark.position.set(0.08, 0.04, coverD / 2 + 0.16)
        bookmark.rotation.y = 0.18
        bookRoot.add(bookmark)

        // Animated page-flip leaf
        const flipPivot = new THREE.Group()
        flipPivot.position.set(0, 0.125, 0)
        const flipSheet = new THREE.Mesh(
          track(new THREE.PlaneGeometry(coverW - 0.09, coverD - 0.09)),
          track(new THREE.MeshStandardMaterial({ color: '#fbf3e4', roughness: 0.85, side: THREE.DoubleSide })),
        )
        flipSheet.rotation.x = -Math.PI / 2
        flipSheet.position.x = (coverW - 0.09) / 2
        flipPivot.add(flipSheet)
        flipPivot.visible = false
        bookRoot.add(flipPivot)

        // Build all 10 3D Pop-Up Sculptures mounted at the center fold
        const popupsRoot = new THREE.Group()
        popupsRoot.position.set(0, 0.125, 0)
        const popupGroups = DAY_21_DATA.pages.map((p) => {
          const sg = buildPopupSculpture(p.popupKind, track)
          sg.scale.set(1, 0.001, 1)
          sg.visible = false
          popupsRoot.add(sg)
          return sg
        })
        bookRoot.add(popupsRoot)

        bookRoot.add(leftPivot, rightPivot)
        scene.add(bookRoot)

        // Raycasting click on book cover / spread
        const clickTargets: THREE.Object3D[] = [leftBoard, rightBoard, rightPageFace]
        const raycaster = new THREE.Raycaster()
        const pointer = new THREE.Vector2()
        const onPointerDown = (e: PointerEvent) => {
          if (!propsRef.current.started) return
          const rect = renderer.domElement.getBoundingClientRect()
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          if (raycaster.intersectObjects(clickTargets, false).length > 0) {
            propsRef.current.onTapBook()
          }
        }
        renderer.domElement.addEventListener('pointerdown', onPointerDown)

        let lastPage = propsRef.current.currentPage
        let flipTimer = 0
        let flipDir = 1

        return {
          onCleanup: () => {
            renderer.domElement.removeEventListener('pointerdown', onPointerDown)
          },
          onFrame: (dt, elapsed) => {
            const { started, bookOpened, closingBook, currentPage } = propsRef.current
            const portrait = isPortrait()

            // Candle flicker
            candleFlame.scale.set(1, 0.92 + Math.sin(elapsed * 9.5) * 0.15, 1)
            candleGlow.intensity = 1.15 + Math.sin(elapsed * 7.2) * 0.14

            // Trigger physical paper flip wave when currentPage changes
            if (currentPage !== lastPage) {
              flipDir = currentPage > lastPage ? 1 : -1
              lastPage = currentPage
              flipTimer = 0.45
            }

            if (flipTimer > 0) {
              flipTimer = Math.max(0, flipTimer - dt)
              const t = 1 - flipTimer / 0.45
              flipPivot.visible = true
              flipPivot.rotation.z = flipDir > 0 ? THREE.MathUtils.lerp(0, Math.PI, t) : THREE.MathUtils.lerp(Math.PI, 0, t)
            } else {
              flipPivot.visible = false
            }

            // Animate hardcover opening / closing smoothly
            const isOpenSpread = bookOpened && !closingBook
            // When closed, leftPivot rotates -PI over rightPivot so front cover faces UP!
            const targetCoverAngle = isOpenSpread ? 0 : -Math.PI + 0.04
            leftPivot.rotation.z = THREE.MathUtils.lerp(leftPivot.rotation.z, targetCoverAngle, isOpenSpread ? 0.09 : 0.045)
            // Center book subtly shifts left/right depending on open vs closed
            bookRoot.position.x = THREE.MathUtils.lerp(bookRoot.position.x, isOpenSpread ? 0 : -0.45, 0.06)

            // Unfold active pop-up sculpture vertically from page spine
            const activeIdx = Math.max(0, Math.min(popupGroups.length - 1, currentPage - 1))
            popupGroups.forEach((pg, idx) => {
              const shouldRise = isOpenSpread && idx === activeIdx && flipTimer < 0.25
              if (shouldRise) pg.visible = true
              const targetYScale = shouldRise ? 1.05 : 0.001
              const nextSY = THREE.MathUtils.lerp(pg.scale.y, targetYScale, shouldRise ? 0.11 : 0.22)
              pg.scale.set(1, nextSY, 1)
              if (nextSY < 0.02 && !shouldRise) pg.visible = false
              pg.rotation.y = Math.sin(elapsed * 0.8 + idx) * 0.08
            })

            // Camera choreography
            if (!started) {
              desiredCam.set(Math.sin(elapsed * 0.2) * 0.2, portrait ? 2.45 : 2.15, portrait ? 4.35 : 3.45)
              desiredLook.set(-0.2, 0.65, 0.08)
            } else if (closingBook) {
              desiredCam.set(0, portrait ? 2.38 : 2.08, portrait ? 4.1 : 3.2)
              desiredLook.set(-0.2, 0.65, 0.1)
            } else {
              desiredCam.set(0, portrait ? 2.52 : 2.15, portrait ? 4.15 : 3.1)
              desiredLook.set(0, 0.72, 0.12)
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
