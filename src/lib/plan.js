import raw from '../data/homes.json'

// A floor plan is a list of rooms, each made of [x, y, width, depth] rectangles in metres.
// Everything else (walls, windows, floor area, which rooms get sun) is worked out from that.
export const OUTDOOR = new Set(['deck', 'garden', 'pool', 'shaft'])

// Outward direction of each side in plan space, and its bearing before the home is turned.
const SIDES = {
  up: { dx: 0, dy: -1, bearing: 0 },
  right: { dx: 1, dy: 0, bearing: 90 },
  down: { dx: 0, dy: 1, bearing: 180 },
  left: { dx: -1, dy: 0, bearing: 270 },
}

const pairKey = (a, b) => [a, b].sort().join('|')

function paint(rooms) {
  const cells = new Map()
  for (const room of rooms) {
    for (const [x, y, w, d] of room.rects) {
      for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) cells.set(`${i},${j}`, room)
    }
  }
  return cells
}

/** Straight stretches of boundary between the same two rooms (or a room and the outside). */
function boundaries(rooms, cells) {
  const at = (x, y) => cells.get(`${x},${y}`)
  const runs = []
  const xs = rooms.flatMap((r) => r.rects.flatMap(([x, , w]) => [x, x + w]))
  const ys = rooms.flatMap((r) => r.rects.flatMap(([, y, , d]) => [y, y + d]))
  const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }

  const scan = (axis, lines, steps) => {
    for (let line = lines[0]; line <= lines[1]; line++) {
      let run = null
      for (let s = steps[0]; s <= steps[1]; s++) {
        const a = axis === 'x' ? at(s, line - 1) : at(line - 1, s)
        const b = axis === 'x' ? at(s, line) : at(line, s)
        const wall = s < steps[1] && a !== b && (isIndoor(a) || isIndoor(b))
        if (run && (!wall || run.a !== a || run.b !== b)) { runs.push(run); run = null }
        if (wall && !run) run = { axis, line, from: s, to: s, a, b }
        if (run) run.to = s + 1
      }
    }
  }
  scan('x', [box.y0, box.y1], [box.x0, box.x1])
  scan('y', [box.x0, box.x1], [box.y0, box.y1])
  return { runs, box }
}

const isIndoor = (room) => Boolean(room) && !OUTDOOR.has(room.type)

function openingsFor(run, home, doorDone) {
  const { a, b } = run
  const length = run.to - run.from
  const key = a && b ? pairKey(a.name, b.name) : null
  const inside = isIndoor(a) ? a : b
  const outside = inside === a ? b : a
  const middle = (run.from + run.to) / 2
  const centred = (width, extra) => [{ from: middle - width / 2, to: middle + width / 2, ...extra }]

  if (isIndoor(a) && isIndoor(b)) {
    if (home.openPairs.has(key)) return centred(Math.max(length - 0.6, 0.9), { sill: 0, head: 2.6, kind: 'gap' })
    if (!home.doorPairs.has(key) || doorDone.has(key) || length < 1.4) return []
    doorDone.add(key)
    const width = inside.type === 'living' || b.type === 'living' ? 1.6 : 0.9
    return centred(width, { sill: 0, head: 2.1, kind: 'gap' })
  }

  // Outside walls get glass. Rooms that open onto a terrace or garden get full-height glass.
  const side = run.axis === 'x' ? (inside === a ? 'down' : 'up') : inside === a ? 'right' : 'left'
  const glass = { kind: 'glass', side, room: inside }
  if (['hall', 'store'].includes(inside.type)) return []
  if (inside.type === 'bath') return length < 2 ? [] : centred(0.8, { sill: 1.1, head: 2.2, ...glass })
  if (outside && outside.type !== 'shaft' && ['living', 'studio'].includes(inside.type)) {
    return centred(length - 1.2, { sill: 0, head: 2.4, ...glass })
  }
  const count = Math.max(1, Math.floor(length / 4.5))
  const step = length / count
  const width = Math.min(step - 1.2, 2.2)
  if (width < 0.8) return []
  return Array.from({ length: count }, (_, i) => {
    const mid = run.from + step * (i + 0.5)
    return { from: mid - width / 2, to: mid + width / 2, sill: 0.8, head: 2.2, ...glass }
  })
}

function prepare(home) {
  const cells = paint(home.rooms)
  const { runs, box } = boundaries(home.rooms, cells)
  const doorPairs = new Set(home.doors.map(([a, b]) => pairKey(a, b)))
  const openPairs = new Set(home.open.map(([a, b]) => pairKey(a, b)))
  const doorDone = new Set()
  // Longest walls first, so a door lands on the longest wall two rooms share.
  const walls = [...runs]
    .sort((p, q) => q.to - q.from - (p.to - p.from))
    .map((run) => ({
      axis: run.axis, line: run.line, from: run.from, to: run.to, a: run.a, b: run.b,
      outer: !(isIndoor(run.a) && isIndoor(run.b)),
      openings: openingsFor(run, { doorPairs, openPairs }, doorDone),
    }))

  // Which compass directions each room has glass on.
  const glazing = new Map()
  for (const wall of walls) {
    for (const o of wall.openings) {
      if (o.kind !== 'glass') continue
      const neighbour = o.room === wall.a ? wall.b : wall.a
      if (neighbour?.type === 'shaft') continue
      const bearing = (SIDES[o.side].bearing + home.bearing) % 360
      if (!glazing.has(o.room.name)) glazing.set(o.room.name, new Set())
      glazing.get(o.room.name).add(bearing)
    }
  }

  let size = 0
  for (const room of cells.values()) if (isIndoor(room)) size++
  return { ...home, cells, walls, box, glazing, size, faces: (SIDES[home.main].bearing + home.bearing) % 360 }
}

export const HOMES = raw.map(prepare)
export const homeById = (id) => HOMES.find((h) => h.id === id)

export const DIRECTIONS = { 0: 'north', 45: 'north-east', 90: 'east', 135: 'south-east', 180: 'south', 225: 'south-west', 270: 'west', 315: 'north-west' }
