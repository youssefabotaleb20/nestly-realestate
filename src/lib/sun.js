// Where the sun is over Cairo (30° north) on an equinox day, when it rises at 6 and sets at 6.
const LATITUDE = (30.04 * Math.PI) / 180
const DEG = 180 / Math.PI

export const DAY = { start: 5, end: 21 }

/** @returns altitude above the horizon and bearing clockwise from north, both in degrees. */
export function sunAt(hour) {
  const h = ((hour - 12) * Math.PI) / 12
  const altitude = Math.asin(Math.cos(LATITUDE) * Math.cos(h))
  const bearing = Math.atan2(-Math.sin(h), -Math.sin(LATITUDE) * Math.cos(h))
  return { altitude: altitude * DEG, bearing: (bearing * DEG + 360) % 360 }
}

const facesSun = (bearing, sun) => Math.cos((bearing - sun.bearing) / DEG) > 0.12

/** Rooms with a window the sun is shining on. Below 3° it is behind the neighbours. */
export function sunlitRooms(home, hour) {
  const sun = sunAt(hour)
  if (sun.altitude < 3) return []
  return home.rooms.filter((r) => [...(home.glazing.get(r.name) ?? [])].some((b) => facesSun(b, sun))).map((r) => r.name)
}

/** Stretches of the day, to the nearest 10 minutes, when direct sun reaches a room. */
export function sunHours(home, roomName) {
  const spans = []
  for (let m = 6 * 60; m <= 18 * 60; m += 10) {
    if (!sunlitRooms(home, m / 60).includes(roomName)) continue
    const last = spans[spans.length - 1]
    if (last && m / 60 - last.to < 0.2) last.to = m / 60
    else spans.push({ from: m / 60, to: m / 60 })
  }
  return spans
}

export function clock(hour) {
  const total = Math.round((hour * 60) / 5) * 5
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

// The page sits under the same sky as the models.
const SKY = [
  [5, [28, 38, 62]], [5.8, [86, 92, 128]], [6.4, [240, 200, 178]], [7.6, [214, 230, 236]], [10, [203, 225, 238]],
  [14, [205, 226, 238]], [16.2, [212, 227, 233]], [17.2, [250, 214, 170]], [18, [226, 148, 118]], [18.6, [98, 80, 122]], [19.6, [30, 40, 68]], [21, [18, 26, 48]],
]
const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function skyAt(hour) {
  let i = SKY.findIndex(([h]) => h >= hour)
  if (i <= 0) i = i === 0 ? 1 : SKY.length - 1
  const [h0, a] = SKY[i - 1]
  const [h1, b] = SKY[i]
  const t = Math.min(1, Math.max(0, (hour - h0) / (h1 - h0)))
  const rgb = a.map((v, k) => Math.round(v + (b[k] - v) * t))
  // At this point black and white text are equally readable, so ink never drops below 4.5:1.
  return { css: `rgb(${rgb.join(' ')})`, dark: luminance(rgb) < 0.185 }
}
