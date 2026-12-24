import { OUTDOOR } from '../lib/plan'

// Furniture is boxes, in metres: [x, y, z, width, depth, height, colour], where x and y are the
// plan position of the box's centre and z is its underside.
const C = {
  wood: '#b98a5a', dark: '#6d4c33', linen: '#f4f1ea', green: '#2f7a50', sage: '#9db8a0', steel: '#c9d0cf',
  white: '#ffffff', clay: '#c96f4a', sand: '#e4d3b1', blue: '#5f86a8',
}

/** How much of each side of a rectangle is free of doors and windows, best side first. */
function sidesByFreedom(rect, walls) {
  const [x, y, w, d] = rect
  const cost = { up: 0, down: 0, left: 0, right: 0 }
  for (const wall of walls) {
    const side =
      wall.axis === 'x' ? (wall.line === y ? 'up' : wall.line === y + d ? 'down' : null)
        : wall.line === x ? 'left' : wall.line === x + w ? 'right' : null
    if (!side) continue
    const [lo, hi] = wall.axis === 'x' ? [x, x + w] : [y, y + d]
    for (const o of wall.openings) {
      const overlap = Math.min(hi, o.to) - Math.max(lo, o.from)
      if (overlap > 0) cost[side] += o.kind === 'gap' ? 10 + overlap : overlap
    }
  }
  return Object.keys(cost).sort((a, b) => cost[a] - cost[b])
}

/** Places parts described as if the piece stood against the top wall, facing down the plan. */
function against(side, [x, y, w, d], parts) {
  return parts.map(([px, py, z, pw, pd, h, colour]) => {
    if (side === 'up') return [x + w / 2 + px, y + py, z, pw, pd, h, colour]
    if (side === 'down') return [x + w / 2 - px, y + d - py, z, pw, pd, h, colour]
    if (side === 'left') return [x + py, y + d / 2 - px, z, pd, pw, h, colour]
    return [x + w - py, y + d / 2 + px, z, pd, pw, h, colour]
  })
}

const bed = (throwColour, wide = 1.7) => [
  [0, 0.28, 0, wide + 0.2, 0.12, 0.95, C.dark],
  [0, 1.35, 0, wide, 2.05, 0.28, C.wood],
  [0, 1.35, 0.28, wide - 0.06, 2, 0.2, C.linen],
  [0, 1.85, 0.48, wide, 1.05, 0.05, throwColour],
  [-wide / 4, 0.62, 0.48, wide * 0.38, 0.4, 0.13, C.white],
  [wide / 4, 0.62, 0.48, wide * 0.38, 0.4, 0.13, C.white],
]

const sofa = [
  [0, 0, -0.01, 4.2, 3, 0.04, C.sage],
  [0, -1.35, 0, 2.8, 0.95, 0.42, C.green],
  [0, -1.72, 0.42, 2.8, 0.22, 0.4, C.green],
  [-1.3, -1.35, 0.42, 0.22, 0.95, 0.18, C.green],
  [1.3, -1.35, 0.42, 0.22, 0.95, 0.18, C.green],
  [0, 0, 0.03, 1.3, 0.7, 0.32, C.wood],
  [-1.6, 0.5, 0, 0.8, 0.8, 0.42, C.clay],
  [-1.92, 0.5, 0.42, 0.18, 0.8, 0.35, C.clay],
]

const table = (seats) => {
  const length = seats * 0.75
  const parts = [[0, 0, 0.7, length, 1, 0.07, C.wood], [-length / 2 + 0.2, 0, 0, 0.12, 0.7, 0.7, C.dark], [length / 2 - 0.2, 0, 0, 0.12, 0.7, 0.7, C.dark]]
  for (let i = 0; i < seats; i++) {
    const x = (i - (seats - 1) / 2) * 0.72
    for (const s of [-1, 1]) parts.push([x, s * 0.78, 0, 0.45, 0.45, 0.45, C.linen], [x, s * 0.98, 0.45, 0.45, 0.07, 0.42, C.linen])
  }
  return parts
}

const lounger = [[0, 0, 0.15, 0.7, 1.9, 0.14, C.linen], [0, -0.7, 0.29, 0.7, 0.5, 0.22, C.linen]]
const move = (parts, x, y, turn = false) => parts.map(([px, py, z, w, d, h, c]) => (turn ? [x + py, y - px, z, d, w, h, c] : [x + px, y + py, z, w, d, h, c]))

/** @returns boxes for a whole home, plus where its trees and lamps go. */
export function furnish(home) {
  const boxes = []
  const trees = []
  const throws = [C.green, C.blue, C.clay, C.sand, C.sage]
  let beds = 0

  for (const room of home.rooms) {
    const rect = room.rects[0]
    const [x, y, w, d] = rect
    const sides = sidesByFreedom(rect, home.walls)
    const add = (parts) => boxes.push(...parts)

    if (room.type === 'bed') {
      const reach = { up: d, down: d, left: w, right: w }
      const side = sides.find((s) => reach[s] >= 4) ?? sides[0]
      add(against(side, rect, bed(throws[beds++ % throws.length])))
    } else if (room.type === 'living') {
      const wide = w >= d
      add(move(sofa, x + (wide ? w * 0.3 : w / 2), y + (wide ? d / 2 : d * 0.3) + 0.4))
      const dining = room.rects[1]
      if (dining) add(move(table(4), dining[0] + dining[2] / 2, dining[1] + dining[3] / 2))
      else add(move(table(w * d > 80 ? 5 : 3), x + w * 0.74, y + d * 0.5, d > 6))
      if (w * d > 100) add(move(sofa.slice(0, 6), x + w * 0.3, y + d * 0.84 - 0.6))
    } else if (room.type === 'studio') {
      add(against('up', [x + 1.6, y, w - 1.6, d], bed(C.clay)))
      add(move(sofa.slice(0, 6), x + w / 2 - 0.4, y + d - 2.4))
    } else if (room.type === 'kitchen') {
      const long = sides.slice(0, 2)
      long.forEach((side, i) => {
        const run = (['up', 'down'].includes(side) ? w : d) - 0.4
        add(against(side, rect, [[0, 0.45, 0, run - i * 0.6, 0.6, 0.86, C.sage], [0, 0.45, 0.86, run - i * 0.6, 0.64, 0.05, C.white]]))
      })
      if (w * d >= 25) add([[x + w / 2, y + d / 2, 0, w > d ? 2 : 0.9, w > d ? 0.9 : 2, 0.88, C.wood], [x + w / 2, y + d / 2, 0.88, w > d ? 2.1 : 1, w > d ? 1 : 2.1, 0.05, C.white]])
    } else if (room.type === 'bath') {
      const tub = w >= d ? [Math.min(w - 0.6, 1.7), 0.75] : [0.75, Math.min(d - 0.6, 1.7)]
      const [tx, ty] = [x + w - tub[0] / 2 - 0.25, y + d - tub[1] / 2 - 0.25]
      add([[tx, ty, 0, tub[0], tub[1], 0.5, C.white], [tx, ty, 0.5, tub[0] - 0.16, tub[1] - 0.16, 0.01, C.blue]])
      add([[x + 0.55, y + 0.5, 0, 0.6, 0.45, 0.8, C.white]])
    } else if (room.type === 'store') {
      add(against(sides[0], rect, [[0, 0.42, 0, (['up', 'down'].includes(sides[0]) ? w : d) - 0.7, 0.55, 1.4, C.wood]]))
    } else if (room.type === 'deck') {
      const hasPool = home.rooms.some((r) => r.type === 'pool')
      if (hasPool) for (const dx of [1.2, 2.4]) add([...move(lounger, x + dx, y + d / 2), ...move(lounger, x + w - dx, y + d / 2)])
      else if (d >= 4) for (let i = 0; i < 4; i++) add(move(lounger, x + w * 0.3 + i * w * 0.13, y + d / 2))
      else {
        const n = Math.max(1, Math.floor(w / 9))
        for (let i = 0; i < n; i++) add(move(table(2).map(([a, b, z, bw, bd, h, c]) => [a, b * 0.72, z, bw, bd * 0.7, h, c]), x + (w * (i + 0.5)) / n, y + d / 2))
      }
    } else if (room.type === 'garden') {
      trees.push([x + 2.2, y + d - 2, 1.5], [x + w - 2.4, y + d - 2.1, 1.8], [x + w * 0.66, y + d - 1.5, 1.1], [x + 1.4, y + 1.6, 0.8])
      add(move(table(3), x + w * 0.42, y + d * 0.48))
    } else if (room.type === 'shaft') trees.push([x + w / 2, y + d / 2, 0.9])
  }
  return { boxes, trees }
}

export const isOpenAir = (room) => OUTDOOR.has(room.type)
