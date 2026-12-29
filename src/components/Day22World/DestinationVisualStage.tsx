import { useEffect, useRef } from 'react'
import type { Day22DestId } from '../../data/day22Destinations'

interface DestinationVisualStageProps {
  destId: Day22DestId
  /** -1 = overview of destination; 0..2 = dedicated visual for each of the 3 activities */
  activityVariant?: number
  className?: string
  ariaLabel?: string
}

function drawPalm(ctx: CanvasRenderingContext2D, x: number, baseY: number, h: number, lean: number, color: string) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  const topX = x + lean
  const topY = baseY - h
  ctx.beginPath()
  ctx.moveTo(x, baseY)
  ctx.quadraticCurveTo(x + lean * 0.4, baseY - h * 0.55, topX, topY)
  ctx.stroke()

  ctx.fillStyle = color
  for (let i = 0; i < 6; i++) {
    const a = -2.6 + i * 0.85
    ctx.beginPath()
    ctx.moveTo(topX, topY)
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * 34,
      topY + Math.sin(a) * 26 - 12,
      topX + Math.cos(a) * 58,
      topY + Math.sin(a) * 44 + 14,
    )
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * 30,
      topY + Math.sin(a) * 18,
      topX,
      topY,
    )
    ctx.fill()
  }
  ctx.restore()
}

export function DestinationVisualStage({
  destId,
  activityVariant = -1,
  className = 'h-52 sm:h-64',
  ariaLabel = 'Escena visual del destino',
}: DestinationVisualStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = 900
    const H = 440
    canvas.width = W
    canvas.height = H

    let rafId = 0
    const start = performance.now()

    const render = (now: number) => {
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, W, H)

      const v = activityVariant

      switch (destId) {
        case 'jamaica': {
          // Caribbean turquoise morning -> cascades -> sunset candle dinner
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62)
          if (v === 2) {
            sky.addColorStop(0, '#31234a')
            sky.addColorStop(0.5, '#c45b6f')
            sky.addColorStop(1, '#f7b67c')
          } else {
            sky.addColorStop(0, '#4498c9')
            sky.addColorStop(0.6, '#8cd6e6')
            sky.addColorStop(1, '#fde8cb')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          // Sun orb
          const sunY = v === 2 ? H * 0.52 : H * 0.28
          const sun = ctx.createRadialGradient(W * 0.68, sunY, 8, W * 0.68, sunY, 90)
          sun.addColorStop(0, 'rgba(255, 248, 214, 1)')
          sun.addColorStop(0.45, 'rgba(255, 200, 128, 0.55)')
          sun.addColorStop(1, 'rgba(255, 200, 128, 0)')
          ctx.fillStyle = sun
          ctx.beginPath()
          ctx.arc(W * 0.68, sunY, 90, 0, Math.PI * 2)
          ctx.fill()

          if (v === 1) {
            // Dunn's River Waterfall rocks & rushing turquoise cascades
            const cliff = ctx.createLinearGradient(0, H * 0.25, 0, H)
            cliff.addColorStop(0, '#2a5a42')
            cliff.addColorStop(1, '#584438')
            ctx.fillStyle = cliff
            ctx.fillRect(0, H * 0.36, W, H * 0.64)
            for (let step = 0; step < 5; step++) {
              const sy = H * 0.38 + step * 52
              ctx.fillStyle = '#6f5c52'
              ctx.beginPath()
              ctx.ellipse(W * 0.5 + (step % 2 ? 30 : -30), sy, 290, 32, 0, 0, Math.PI * 2)
              ctx.fill()
              ctx.fillStyle = 'rgba(182, 242, 248, 0.65)'
              for (let s = 0; s < 14; s++) {
                const dropY = sy + ((t * 95 + s * 18) % 52)
                ctx.fillRect(W * 0.28 + s * 32, dropY, 12, 22)
              }
            }
          } else {
            // Turquoise Sea & White Sand Beach
            const sea = ctx.createLinearGradient(0, H * 0.54, 0, H * 0.8)
            sea.addColorStop(0, v === 2 ? '#295770' : '#1fa5b8')
            sea.addColorStop(1, v === 2 ? '#1e3c54' : '#65d9d8')
            ctx.fillStyle = sea
            ctx.fillRect(0, H * 0.54, W, H * 0.28)

            // Shimmering water ripples
            ctx.strokeStyle = 'rgba(255,255,255,0.42)'
            ctx.lineWidth = 2
            for (let w = 0; w < 8; w++) {
              const wy = H * 0.58 + w * 13
              ctx.beginPath()
              ctx.moveTo(W * 0.4 + Math.sin(t * 2 + w) * 18, wy)
              ctx.lineTo(W * 0.86 + Math.cos(t * 1.8 + w) * 16, wy)
              ctx.stroke()
            }

            // Curved warm sand shore
            ctx.fillStyle = v === 2 ? '#be9f84' : '#f4e0c2'
            ctx.beginPath()
            ctx.moveTo(0, H * 0.72)
            ctx.quadraticCurveTo(W * 0.48, H * 0.84, W, H * 0.75)
            ctx.lineTo(W, H)
            ctx.lineTo(0, H)
            ctx.fill()

            if (v === 2) {
              // Candlelit beach dinner table silhouette + flickering flames
              ctx.fillStyle = '#331c24'
              ctx.fillRect(W * 0.43, H * 0.77, 130, 10)
              ctx.fillRect(W * 0.49, H * 0.77, 10, 44)
              for (const cx of [W * 0.46, W * 0.53]) {
                ctx.fillStyle = '#fff5e0'
                ctx.fillRect(cx, H * 0.73, 7, 14)
                const fl = ctx.createRadialGradient(cx + 3, H * 0.72, 2, cx + 3, H * 0.72, 20 + Math.sin(t * 9) * 3)
                fl.addColorStop(0, '#fff7cf')
                fl.addColorStop(1, 'rgba(255,155,58,0)')
                ctx.fillStyle = fl
                ctx.beginPath()
                ctx.arc(cx + 3, H * 0.72, 22, 0, Math.PI * 2)
                ctx.fill()
              }
            }
          }
          drawPalm(ctx, 115, H + 10, 290, 42 + Math.sin(t * 1.2) * 5, '#193b2d')
          drawPalm(ctx, W - 90, H + 10, 260, -38 - Math.sin(t * 1.1) * 5, '#1e4234')
          break
        }

        case 'dolomitas': {
          const isCabinNight = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65)
          if (isCabinNight) {
            sky.addColorStop(0, '#10192d')
            sky.addColorStop(1, '#2f4568')
          } else {
            sky.addColorStop(0, '#6aa7db')
            sky.addColorStop(0.65, '#c7e3f5')
            sky.addColorStop(1, '#faebd9')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          // Dramatic Dolomite jagged limestone peaks
          const drawPeak = (x: number, w: number, h: number, col: string, snow: boolean) => {
            ctx.fillStyle = col
            ctx.beginPath()
            ctx.moveTo(x - w / 2, H * 0.64)
            ctx.lineTo(x - w * 0.14, H * 0.64 - h * 0.84)
            ctx.lineTo(x, H * 0.64 - h)
            ctx.lineTo(x + w * 0.22, H * 0.64 - h * 0.78)
            ctx.lineTo(x + w / 2, H * 0.64)
            ctx.closePath()
            ctx.fill()
            if (snow) {
              ctx.fillStyle = isCabinNight ? 'rgba(215,230,255,0.62)' : 'rgba(255,252,248,0.86)'
              ctx.beginPath()
              ctx.moveTo(x, H * 0.64 - h)
              ctx.lineTo(x - 38, H * 0.64 - h * 0.66)
              ctx.lineTo(x + 42, H * 0.64 - h * 0.62)
              ctx.closePath()
              ctx.fill()
            }
          }
          drawPeak(210, 320, 210, isCabinNight ? '#21304b' : '#798da3', true)
          drawPeak(465, 360, 248, isCabinNight ? '#1c2942' : '#657a94', true)
          drawPeak(725, 310, 200, isCabinNight ? '#243452' : '#7d92a8', true)

          if (v === 1) {
            // Alpine green meadow + warm checkered picnic blanket
            ctx.fillStyle = '#4c7a49'
            ctx.fillRect(0, H * 0.62, W, H * 0.38)
            ctx.fillStyle = '#8b2640'
            ctx.beginPath()
            ctx.moveTo(W * 0.34, H * 0.86)
            ctx.lineTo(W * 0.66, H * 0.86)
            ctx.lineTo(W * 0.74, H * 0.98)
            ctx.lineTo(W * 0.26, H * 0.98)
            ctx.closePath()
            ctx.fill()
          } else if (isCabinNight) {
            // Snow valley + wooden mountain cabin with warmly glowing fireplace window
            ctx.fillStyle = '#d7e3f2'
            ctx.fillRect(0, H * 0.64, W, H * 0.36)
            ctx.fillStyle = '#4f3023'
            ctx.fillRect(W * 0.34, H * 0.56, 260, 140)
            ctx.beginPath()
            ctx.moveTo(W * 0.31, H * 0.56)
            ctx.lineTo(W * 0.485, H * 0.42)
            ctx.lineTo(W * 0.66, H * 0.56)
            ctx.closePath()
            ctx.fill()
            // Glowing fireplace window
            const fireGlow = 0.82 + Math.sin(t * 7) * 0.14
            ctx.fillStyle = `rgba(255, 198, 102, ${fireGlow})`
            ctx.fillRect(W * 0.39, H * 0.61, 86, 62)
            ctx.fillRect(W * 0.52, H * 0.61, 66, 62)
          } else {
            // Emerald Lago di Braies + gentle wooden boat
            const lake = ctx.createLinearGradient(0, H * 0.62, 0, H)
            lake.addColorStop(0, '#1e6e68')
            lake.addColorStop(1, '#10494b')
            ctx.fillStyle = lake
            ctx.fillRect(0, H * 0.62, W, H * 0.38)
            // Boat gliding gently
            const bx = W * 0.48 + Math.sin(t * 0.7) * 26
            const by = H * 0.8 + Math.cos(t * 1.6) * 3
            ctx.fillStyle = '#6c3e26'
            ctx.beginPath()
            ctx.moveTo(bx - 58, by)
            ctx.lineTo(bx + 58, by)
            ctx.lineTo(bx + 42, by + 22)
            ctx.lineTo(bx - 42, by + 22)
            ctx.closePath()
            ctx.fill()
          }
          break
        }

        case 'tailandia': {
          const isEvening = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.64)
          if (v === 0) {
            sky.addColorStop(0, '#3a2b58')
            sky.addColorStop(0.55, '#d47c6e')
            sky.addColorStop(1, '#fad399')
          } else if (isEvening) {
            sky.addColorStop(0, '#1a203e')
            sky.addColorStop(0.7, '#5c3c62')
            sky.addColorStop(1, '#e69b75')
          } else {
            sky.addColorStop(0, '#3b9cc8')
            sky.addColorStop(1, '#bcecf2')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          if (v === 0) {
            // Golden Thai Wat temple spires silhouette
            ctx.fillStyle = '#331d29'
            ctx.fillRect(0, H * 0.68, W, H * 0.32)
            ctx.fillStyle = '#d4a348'
            for (const [tx, th] of [
              [W * 0.3, 150],
              [W * 0.5, 220],
              [W * 0.7, 165],
            ]) {
              ctx.beginPath()
              ctx.moveTo(tx - 48, H * 0.68)
              ctx.lineTo(tx, H * 0.68 - th)
              ctx.lineTo(tx + 48, H * 0.68)
              ctx.closePath()
              ctx.fill()
            }
          } else {
            // Krabi limestone sea karsts + turquoise sea + hanging warm shoreline lanterns
            ctx.fillStyle = isEvening ? '#274863' : '#1899a8'
            ctx.fillRect(0, H * 0.58, W, H * 0.42)
            ctx.fillStyle = isEvening ? '#23323e' : '#355c4a'
            for (const [kx, kw, kh] of [
              [165, 130, 175],
              [710, 160, 210],
              [520, 110, 130],
            ]) {
              ctx.beginPath()
              ctx.moveTo(kx - kw / 2, H * 0.6)
              ctx.quadraticCurveTo(kx - kw * 0.3, H * 0.6 - kh, kx, H * 0.6 - kh)
              ctx.quadraticCurveTo(kx + kw * 0.3, H * 0.6 - kh, kx + kw / 2, H * 0.6)
              ctx.fill()
            }
            if (isEvening) {
              for (let l = 0; l < 7; l++) {
                const lx = 130 + l * 105
                const ly = 65 + Math.sin(t * 2 + l) * 10
                const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36)
                g.addColorStop(0, '#fff3c2')
                g.addColorStop(1, 'rgba(255,176,72,0)')
                ctx.fillStyle = g
                ctx.beginPath()
                ctx.arc(lx, ly, 36, 0, Math.PI * 2)
                ctx.fill()
              }
            }
          }
          break
        }

        case 'bali': {
          const isDinnerNight = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55)
          sky.addColorStop(0, isDinnerNight ? '#192929' : '#85c6b8')
          sky.addColorStop(1, isDinnerNight ? '#354f44' : '#f4e6c8')
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          // Lush green rice terrace stepped ridges
          const terraceColors = isDinnerNight
            ? ['#204032', '#28523f', '#1c3a2d']
            : ['#4d8c52', '#5ea65e', '#3e7846']
          terraceColors.forEach((col, i) => {
            ctx.fillStyle = col
            ctx.beginPath()
            ctx.moveTo(0, H * (0.44 + i * 0.14))
            ctx.bezierCurveTo(
              W * 0.35,
              H * (0.38 + i * 0.13),
              W * 0.65,
              H * (0.52 + i * 0.12),
              W,
              H * (0.42 + i * 0.14),
            )
            ctx.lineTo(W, H)
            ctx.lineTo(0, H)
            ctx.fill()
          })

          if (v === 0 || v === -1) {
            // Infinity Pool Overlooking Jungle
            const pool = ctx.createLinearGradient(0, H * 0.68, 0, H)
            pool.addColorStop(0, '#3fc3cf')
            pool.addColorStop(1, '#268b99')
            ctx.fillStyle = pool
            ctx.fillRect(W * 0.16, H * 0.72, W * 0.68, H * 0.28)
            ctx.fillStyle = '#a87d56'
            ctx.fillRect(W * 0.16, H * 0.7, W * 0.68, 10)
          } else if (v === 1) {
            // Tropical rainforest waterfall ribbon
            ctx.fillStyle = 'rgba(218, 248, 252, 0.8)'
            ctx.fillRect(W * 0.45, H * 0.28, 72, H * 0.56)
            for (let m = 0; m < 10; m++) {
              ctx.fillStyle = 'rgba(255,255,255,0.45)'
              ctx.beginPath()
              ctx.arc(W * 0.48 + Math.sin(t * 2 + m) * 24, H * 0.82, 26, 0, Math.PI * 2)
              ctx.fill()
            }
          } else {
            // Candlelit jungle garden evening string lights
            for (let i = 0; i < 12; i++) {
              const lx = 70 + i * 68
              const ly = 90 + Math.sin(i * 0.7) * 26
              const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 30)
              glow.addColorStop(0, '#fff4bf')
              glow.addColorStop(1, 'rgba(255,180,75,0)')
              ctx.fillStyle = glow
              ctx.beginPath()
              ctx.arc(lx, ly, 30, 0, Math.PI * 2)
              ctx.fill()
            }
          }
          drawPalm(ctx, 88, H, 265, 36, '#1e422e')
          break
        }

        case 'capadocia': {
          const isNight = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68)
          if (isNight) {
            sky.addColorStop(0, '#141730')
            sky.addColorStop(1, '#3b2c4c')
          } else {
            sky.addColorStop(0, '#5a6394')
            sky.addColorStop(0.5, '#d68287')
            sky.addColorStop(1, '#fbd09c')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          // Honey-colored fairy chimney rock valleys
          ctx.fillStyle = isNight ? '#3d2c28' : '#b88360'
          ctx.beginPath()
          ctx.moveTo(0, H * 0.68)
          for (let x = 0; x <= W; x += 65) {
            const h = 42 + Math.sin(x * 0.04) * 38 + Math.cos(x * 0.09) * 28
            ctx.lineTo(x, H * 0.72 - h)
          }
          ctx.lineTo(W, H)
          ctx.lineTo(0, H)
          ctx.fill()

          if (!isNight) {
            // Drifting colorful hot-air balloons across dawn sky
            const balloons: Array<[number, number, number, string]> = [
              [180, 145, 28, '#c94c65'],
              [315, 95, 22, '#e2a854'],
              [470, 130, 36, '#7a2c44'],
              [620, 88, 24, '#e895a8'],
              [745, 165, 30, '#d87a4a'],
              [395, 195, 18, '#f0c775'],
            ]
            balloons.forEach(([bx, by, r, col], idx) => {
              const dy = Math.sin(t * 0.9 + idx) * 10
              ctx.fillStyle = col
              ctx.beginPath()
              ctx.arc(bx, by + dy, r, 0, Math.PI * 2)
              ctx.fill()
              ctx.fillStyle = '#4f2c22'
              ctx.fillRect(bx - r * 0.22, by + dy + r + 5, r * 0.44, r * 0.34)
            })
          } else {
            // Warm glowing cave restaurant arch lanterns
            for (const [lx, ly, col] of [
              [W * 0.36, H * 0.34, '#ffb74d'],
              [W * 0.5, H * 0.28, '#ff778e'],
              [W * 0.64, H * 0.35, '#ffd76b'],
            ] as Array<[number, number, string]>) {
              const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 45)
              g.addColorStop(0, '#fff7dc')
              g.addColorStop(0.35, col)
              g.addColorStop(1, 'rgba(0,0,0,0)')
              ctx.fillStyle = g
              ctx.beginPath()
              ctx.arc(lx, ly, 45, 0, Math.PI * 2)
              ctx.fill()
            }
          }
          break
        }

        case 'namibia': {
          const isStarsNight = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62)
          if (isStarsNight) {
            sky.addColorStop(0, '#090c1c')
            sky.addColorStop(1, '#261e38')
          } else {
            sky.addColorStop(0, '#3e77aa')
            sky.addColorStop(1, '#f4d3b0')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          if (isStarsNight) {
            // Milky Way diagonal star band across Namibia desert night
            for (let i = 0; i < 140; i++) {
              const sx = ((i * 89) % W)
              const sy = ((i * 47) % (H * 0.58))
              ctx.fillStyle = `rgba(255, 245, 224, ${0.4 + Math.sin(t * 2 + i) * 0.35})`
              ctx.fillRect(sx, sy, (i % 3) + 1.5, (i % 3) + 1.5)
            }
          }

          // Sweeping crimson Sossusvlei dunes
          ctx.fillStyle = isStarsNight ? '#582924' : '#c65a34'
          ctx.beginPath()
          ctx.moveTo(0, H * 0.65)
          ctx.quadraticCurveTo(W * 0.32, H * 0.38, W * 0.62, H * 0.64)
          ctx.lineTo(W, H * 0.5)
          ctx.lineTo(W, H)
          ctx.lineTo(0, H)
          ctx.fill()

          ctx.fillStyle = isStarsNight ? '#3d1c19' : '#e07a49'
          ctx.beginPath()
          ctx.moveTo(0, H * 0.72)
          ctx.quadraticCurveTo(W * 0.55, H * 0.55, W, H * 0.78)
          ctx.lineTo(W, H)
          ctx.lineTo(0, H)
          ctx.fill()

          if (v === 1) {
            // Deadvlei pale clay pan + dark ancient skeletal trees
            ctx.fillStyle = '#ebddcc'
            ctx.fillRect(0, H * 0.78, W, H * 0.22)
            ctx.strokeStyle = '#2e221e'
            ctx.lineWidth = 7
            for (const tx of [W * 0.32, W * 0.58]) {
              ctx.beginPath()
              ctx.moveTo(tx, H * 0.86)
              ctx.lineTo(tx - 8, H * 0.58)
              ctx.moveTo(tx - 4, H * 0.7)
              ctx.lineTo(tx + 24, H * 0.55)
              ctx.moveTo(tx - 5, H * 0.67)
              ctx.lineTo(tx - 32, H * 0.52)
              ctx.stroke()
            }
          }
          break
        }

        case 'vietnam': {
          const isSunrise = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58)
          if (isSunrise) {
            sky.addColorStop(0, '#362d54')
            sky.addColorStop(0.6, '#d9897c')
            sky.addColorStop(1, '#fbe3ad')
          } else {
            sky.addColorStop(0, '#78aab5')
            sky.addColorStop(1, '#dceeee')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          // Emerald Ha Long Bay calm water
          ctx.fillStyle = isSunrise ? '#2c4f5c' : '#2b6f75'
          ctx.fillRect(0, H * 0.56, W, H * 0.44)

          // Layered misty limestone karst islands
          const karsts: Array<[number, number, number, string]> = [
            [180, 145, 160, '#2a4742'],
            [365, 125, 130, '#355852'],
            [625, 170, 185, '#253f3b'],
            [790, 135, 145, '#3b615a'],
          ]
          karsts.forEach(([kx, kw, kh, col]) => {
            ctx.fillStyle = col
            ctx.beginPath()
            ctx.ellipse(kx, H * 0.58, kw * 0.48, kh, 0, Math.PI, Math.PI * 2)
            ctx.fill()
          })

          // Traditional wooden junk boat with warm amber sails drifting slowly
          const bx = W * 0.48 + Math.sin(t * 0.45) * 32
          ctx.fillStyle = '#4e2f20'
          ctx.beginPath()
          ctx.moveTo(bx - 52, H * 0.72)
          ctx.lineTo(bx + 52, H * 0.72)
          ctx.lineTo(bx + 36, H * 0.77)
          ctx.lineTo(bx - 36, H * 0.77)
          ctx.closePath()
          ctx.fill()
          ctx.fillStyle = '#b97848'
          ctx.beginPath()
          ctx.moveTo(bx - 6, H * 0.71)
          ctx.lineTo(bx - 6, H * 0.48)
          ctx.lineTo(bx + 38, H * 0.68)
          ctx.closePath()
          ctx.fill()
          break
        }

        case 'uyuni': {
          // Exact mirror sky & ground reflection!
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5)
          const ground = ctx.createLinearGradient(0, H * 0.5, 0, H)
          if (v === 2) {
            sky.addColorStop(0, '#342c5c')
            sky.addColorStop(0.55, '#cb7894')
            sky.addColorStop(1, '#fbd0a0')
            ground.addColorStop(0, '#fbd0a0')
            ground.addColorStop(0.45, '#cb7894')
            ground.addColorStop(1, '#342c5c')
          } else {
            sky.addColorStop(0, '#4f8dc9')
            sky.addColorStop(1, '#d8eef9')
            ground.addColorStop(0, '#d8eef9')
            ground.addColorStop(1, '#5d98d1')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H * 0.5)
          ctx.fillStyle = ground
          ctx.fillRect(0, H * 0.5, W, H * 0.5)

          // Fluffy mirror clouds above & upside-down below horizon
          for (let c = 0; c < 6; c++) {
            const cx = ((c * 175 + t * 8) % (W + 140)) - 70
            const cy = 95 + (c % 2) * 35
            ctx.fillStyle = v === 2 ? 'rgba(255, 224, 212, 0.55)' : 'rgba(255, 255, 255, 0.78)'
            ctx.beginPath()
            ctx.ellipse(cx, cy, 78, 24, 0, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = v === 2 ? 'rgba(255, 224, 212, 0.42)' : 'rgba(255, 255, 255, 0.58)'
            ctx.beginPath()
            ctx.ellipse(cx, H - cy, 78, 24, 0, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'
          ctx.beginPath()
          ctx.moveTo(0, H * 0.5)
          ctx.lineTo(W, H * 0.5)
          ctx.stroke()
          break
        }

        case 'seychelles': {
          const isSunset = v === 2
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56)
          sky.addColorStop(0, isSunset ? '#493159' : '#4faad4')
          sky.addColorStop(1, isSunset ? '#f7b988' : '#e6f6fa')
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          ctx.fillStyle = isSunset ? '#296582' : '#23b5c4'
          ctx.fillRect(0, H * 0.54, W, H * 0.24)
          ctx.fillStyle = '#f3e6d3'
          ctx.fillRect(0, H * 0.76, W, H * 0.24)

          // Signature smooth rosy-gray granite boulders of Anse Source d'Argent
          for (const [rx, ry, rw, rh] of [
            [180, H * 0.7, 92, 62],
            [255, H * 0.74, 58, 42],
            [695, H * 0.68, 115, 75],
          ]) {
            ctx.fillStyle = '#998987'
            ctx.beginPath()
            ctx.ellipse(rx, ry, rw, rh, 0, 0, Math.PI * 2)
            ctx.fill()
          }
          drawPalm(ctx, W - 125, H + 5, 250, -34, '#1b4a36')
          break
        }

        case 'islandia': {
          const isAurora = v === 2 || v === -1
          const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65)
          if (isAurora) {
            sky.addColorStop(0, '#070e1c')
            sky.addColorStop(1, '#182b47')
          } else {
            sky.addColorStop(0, '#4f6d8a')
            sky.addColorStop(1, '#c8dae6')
          }
          ctx.fillStyle = sky
          ctx.fillRect(0, 0, W, H)

          if (isAurora) {
            // Animated undulating green-and-violet Aurora Borealis curtains!
            for (let b = 0; b < 3; b++) {
              const grad = ctx.createLinearGradient(0, 45, 0, 225)
              grad.addColorStop(0, 'rgba(130, 82, 225, 0)')
              grad.addColorStop(0.5, 'rgba(84, 240, 178, 0.45)')
              grad.addColorStop(1, 'rgba(84, 240, 178, 0)')
              ctx.fillStyle = grad
              ctx.beginPath()
              ctx.moveTo(0, 180 + b * 18)
              for (let x = 0; x <= W; x += 36) {
                const wave = Math.sin(x * 0.012 + t * 1.4 + b) * 32
                ctx.lineTo(x, 125 + wave)
              }
              ctx.lineTo(W, 250)
              ctx.lineTo(0, 250)
              ctx.fill()
            }
          }

          // Volcanic basalt cliffs + glacial lagoon / waterfall
          ctx.fillStyle = '#1e2530'
          ctx.beginPath()
          ctx.moveTo(0, H * 0.62)
          ctx.lineTo(W * 0.3, H * 0.44)
          ctx.lineTo(W * 0.62, H * 0.6)
          ctx.lineTo(W, H * 0.48)
          ctx.lineTo(W, H)
          ctx.lineTo(0, H)
          ctx.fill()

          if (v === 0) {
            // Skógafoss waterfall cascade
            ctx.fillStyle = 'rgba(218, 244, 255, 0.85)'
            ctx.fillRect(W * 0.44, H * 0.44, 74, H * 0.42)
          } else if (v === 1) {
            // Icebergs in black glacial lagoon
            ctx.fillStyle = '#13273d'
            ctx.fillRect(0, H * 0.66, W, H * 0.34)
            for (const [ix, iw, ih] of [
              [220, 95, 52],
              [510, 120, 64],
              [720, 82, 46],
            ]) {
              ctx.fillStyle = '#bfe7f7'
              ctx.beginPath()
              ctx.moveTo(ix - iw / 2, H * 0.78)
              ctx.lineTo(ix - 10, H * 0.78 - ih)
              ctx.lineTo(ix + iw / 2, H * 0.78)
              ctx.closePath()
              ctx.fill()
            }
          } else {
            // Cozy Icelandic wood cabin glowing warmly beneath aurora sky
            ctx.fillStyle = '#33201b'
            ctx.fillRect(W * 0.42, H * 0.62, 130, 84)
            ctx.fillStyle = '#ffcf76'
            ctx.fillRect(W * 0.45, H * 0.66, 36, 36)
          }
          break
        }
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(rafId)
  }, [destId, activityVariant])

  return (
    <canvas
      ref={canvasRef}
      aria-label={ariaLabel}
      className={`block w-full rounded-xl object-cover shadow-inner ${className}`}
    />
  )
}
