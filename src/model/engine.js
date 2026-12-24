import {
  ACESFilmicToneMapping, BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PCFShadowMap, Quaternion, Scene, Shape, ShapeGeometry,
  Vector3, WebGLRenderer,
} from 'three'
import { homeById } from '../lib/plan'
import { sunAt } from '../lib/sun'
import { furnish, isOpenAir } from './furniture'

// One WebGL context draws every model on the page. Each picture is rendered off-screen and copied
// to an ordinary 2D canvas, so nothing runs between changes and browsers never run out of contexts.
const CUT = 1.55 // walls are sliced here so you can see in, like an architect's model
const TOP = 2.7 // the real ceiling height, which still blocks the sun
const FLOOR = 0.22
const FLOORS = {
  living: '#d9b98c', studio: '#d9b98c', bed: '#dcc4a0', hall: '#e2d6c1', store: '#d6cdbd', kitchen: '#d3dcd4', bath: '#c3d8df',
  deck: '#cdb596', garden: '#8fb573', pool: '#4fa9bd', shaft: '#8fb573',
}

const box = new BoxGeometry(1, 1, 1)
const leaf = new IcosahedronGeometry(1, 1)
const m4 = new Matrix4()
const still = new Quaternion()
const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3

/** Boxes that can grow up from the floor one after another. Each is centred on x, z with its underside at y. */
function boxes(list, material, { cast = true, receive = true } = {}) {
  const mesh = new InstancedMesh(box, material, list.length)
  mesh.castShadow = cast
  mesh.receiveShadow = receive
  mesh.frustumCulled = false
  const colour = new Color()
  list.forEach((b, i) => { if (b.colour) mesh.setColorAt(i, colour.set(b.colour)) })
  mesh.userData.build = (t) => {
    list.forEach((b, i) => {
      const k = Math.max(0.0001, ease((t - (b.delay ?? 0)) / 0.4))
      const lift = (b.drop ?? 0) * (1 - k)
      const h = b.drop ? b.h : b.h * k
      const s = b.drop && k < 0.01 ? 0.0001 : 1
      mesh.setMatrixAt(i, m4.compose(new Vector3(b.x, b.y + h / 2 + lift, b.z), still, new Vector3(b.w * s, h * s, b.d * s)))
    })
    mesh.instanceMatrix.needsUpdate = true
  }
  mesh.userData.build(1)
  return mesh
}

function wallBoxes(home) {
  const seen = []
  const hidden = []
  const glass = []
  const { x0, x1, y0, y1 } = home.box
  for (const wall of home.walls) {
    const t = wall.outer ? 0.28 : 0.14
    const add = (list, from, to, low, high, thickness = t) => {
      if (to - from < 0.01 || high - low < 0.01) return
      const along = (from + to) / 2
      const [x, z] = wall.axis === 'x' ? [along, wall.line] : [wall.line, along]
      const delay = (0.45 * (x - x0 + (z - y0))) / (x1 - x0 + (y1 - y0))
      list.push({ x, z, y: FLOOR + low, h: high - low, w: wall.axis === 'x' ? to - from : thickness, d: wall.axis === 'x' ? thickness : to - from, delay })
    }
    const solid = (from, to, low, high) => {
      add(seen, from, to, low, Math.min(high, CUT))
      add(hidden, from, to, Math.max(low, CUT), high)
    }
    let at = wall.from - t / 2
    for (const o of [...wall.openings].sort((p, q) => p.from - q.from)) {
      solid(at, o.from, 0, TOP)
      solid(o.from, o.to, 0, o.sill)
      solid(o.from, o.to, o.head, TOP)
      if (o.kind === 'glass') add(glass, o.from, o.to, o.sill, CUT, 0.05)
      at = o.to
    }
    solid(at, wall.to + t / 2, 0, TOP)
  }
  return { seen, hidden, glass }
}

function northArrow() {
  const shape = new Shape()
  shape.moveTo(0, 1.1); shape.lineTo(0.55, -0.7); shape.lineTo(0, -0.35); shape.lineTo(-0.55, -0.7)
  const mesh = new Mesh(new ShapeGeometry(shape), new MeshBasicMaterial({ color: '#17452e' }))
  mesh.rotation.x = -Math.PI / 2
  return mesh
}

function buildHome(home) {
  const root = new Group()
  const plan = new Group()
  const { x0, x1, y0, y1 } = home.box
  const [w, d] = [x1 - x0, y1 - y0]
  plan.position.set(-(x0 + x1) / 2, 0, -(y0 + y1) / 2)
  root.add(plan)
  root.rotation.y = (-home.bearing * Math.PI) / 180

  const lit = [] // materials that glow once the lamps are on
  const paint = (options, glow = 0) => {
    const material = new MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...options })
    if (glow) {
      lit.push([material, glow])
      // Lamplight should pick up each piece's own colour, not wash over it.
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )\n totalEmissiveRadiance *= vColor.rgb;\n#endif')
      }
    }
    return material
  }

  const margin = 1.3 + w * 0.04
  const board = new Mesh(box, paint({ color: '#c9d2c6' }))
  board.scale.set(w + margin * 2, 0.5, d + margin * 2)
  board.position.set((x0 + x1) / 2, -0.25, (y0 + y1) / 2)
  board.receiveShadow = true
  plan.add(board)

  const slabs = (rooms, sink = 0) => rooms.flatMap((r) => r.rects.map(([x, y, rw, rd]) => ({
    x: x + rw / 2, z: y + rd / 2, y: 0.005, w: rw, d: rd, h: FLOOR - sink, colour: FLOORS[r.type],
  })))
  const hasPool = home.rooms.some((r) => r.type === 'pool')
  const indoors = home.rooms.filter((r) => !isOpenAir(r))
  const floor = boxes(slabs(indoors), paint({ color: '#fff', emissive: '#ffbe72' }, 0.85))
  const outside = boxes(slabs(home.rooms.filter((r) => isOpenAir(r) && r.type !== 'pool'), 0.06), paint({ color: '#fff' }))
  plan.add(floor, outside)
  if (hasPool) {
    const pool = slabs(home.rooms.filter((r) => r.type === 'pool'), 0.03)
    plan.add(boxes(pool.map((p) => ({ ...p, w: p.w + 0.5, d: p.d + 0.5, h: p.h - 0.01, colour: '#f4f1ea' })), paint({ color: '#fff' })))
    plan.add(boxes(pool, paint({ color: '#fff', roughness: 0.25, emissive: '#ffffff' }, 0.8)))
  }

  const walls = wallBoxes(home)
  const plaster = paint({ color: '#f6f3ec', emissive: '#ffb968' }, 0.16)
  const cut = new MeshStandardMaterial({ color: '#1d6f42', roughness: 1, emissive: '#1d6f42', emissiveIntensity: 0.35 })
  const seen = boxes(walls.seen, [plaster, plaster, cut, plaster, plaster, plaster])
  const glass = boxes(walls.glass, new MeshStandardMaterial({ color: '#bfe0e6', transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }), { cast: false, receive: false })

  // The top of the walls and the ceiling are not drawn, but they still cast shadows, so sun only gets
  // in where there is a window.
  const ghost = new MeshBasicMaterial({ colorWrite: false, depthWrite: false })
  const ceilings = indoors.flatMap((r) => r.rects.map(([x, y, rw, rd]) => ({ x: x + rw / 2, z: y + rd / 2, y: FLOOR + TOP, w: rw + 0.28, d: rd + 0.28, h: 0.12 })))
  const unseen = boxes([...walls.hidden, ...ceilings], ghost, { receive: false })
  plan.add(seen, glass, unseen)

  const { boxes: pieces, trees } = furnish(home)
  const span = w + d
  const furniture = boxes(
    pieces.map(([x, y, z, bw, bd, h, colour]) => ({ x, z: y, y: FLOOR + z, w: bw, d: bd, h, colour, drop: 5, delay: 0.42 + (0.18 * (x - x0 + (y - y0))) / span })),
    paint({ color: '#fff', emissive: '#ffc27d' }, 0.9),
  )
  plan.add(furniture)

  const green = paint({ color: '#4f8a58', flatShading: true })
  const bark = paint({ color: '#7a5a3f' })
  const planted = trees.map(([x, y, r]) => {
    const tree = new Group()
    const trunk = new Mesh(box, bark)
    trunk.scale.set(0.16, r * 1.3, 0.16)
    trunk.position.y = r * 0.65
    const crown = new Mesh(leaf, green)
    crown.scale.set(r * 0.95, r * 0.85, r * 0.95)
    crown.position.y = r * 1.75
    crown.rotation.y = x
    trunk.castShadow = crown.castShadow = crown.receiveShadow = true
    tree.add(trunk, crown)
    tree.position.set(x, FLOOR - 0.06, y)
    plan.add(tree)
    return tree
  })

  const north = northArrow()
  const corner = new Group()
  corner.position.set(x1 + margin * 0.5, 0.02, y1 + margin * 0.5)
  corner.rotation.y = (home.bearing * Math.PI) / 180
  north.scale.setScalar(margin * 0.36)
  corner.add(north)
  plan.add(corner)

  // Half the length of the board's diagonal: the most room it can need at any angle.
  const radius = Math.hypot(w + margin * 2, d + margin * 2) / 2
  return {
    root, radius,
    build(t) {
      seen.userData.build(t)
      furniture.userData.build(t)
      unseen.visible = t > 0.6
      glass.visible = t > 0.75
      planted.forEach((tree, i) => tree.scale.setScalar(Math.max(0.001, ease((t - 0.5 - i * 0.05) / 0.4))))
    },
    lamps(level) { for (const [material, glow] of lit) material.emissiveIntensity = glow * level },
  }
}

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }

export const LARGEST = 'nile-front-flat'

export function createEngine() {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 400)
  const ambient = new HemisphereLight('#ffffff', '#d9c7ab', 1)
  const sun = new DirectionalLight('#ffffff', 3)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(ambient, sun, sun.target)

  const homes = new Map()
  const get = (id) => {
    if (!homes.has(id)) {
      const model = buildHome(homeById(id))
      model.root.visible = false
      scene.add(model.root)
      homes.set(id, model)
    }
    return homes.get(id)
  }

  let size = [0, 0]
  const warm = new Color('#ff9a52')
  const noon = new Color('#fff3df')
  const moon = new Color('#9db4ff')
  const daySky = new Color('#eaf3fb')
  const nightSky = new Color('#5a6ea8')

  function light(hour, radius) {
    const { altitude, bearing } = sunAt(hour)
    const day = smooth(-1, 9, altitude)
    const night = smooth(2, -8, altitude)
    // After sunset the same lamp becomes a faint moon, high in the south.
    const [alt, dir] = altitude > -1 ? [Math.max(altitude, 2.5), bearing] : [52, 150]
    const a = (alt * Math.PI) / 180
    const b = (dir * Math.PI) / 180
    const reach = radius * 3
    sun.position.set(Math.sin(b) * Math.cos(a) * reach, Math.sin(a) * reach, -Math.cos(b) * Math.cos(a) * reach)
    sun.color.copy(altitude > -1 ? warm : moon)
    if (altitude > -1) sun.color.lerp(noon, smooth(4, 32, altitude))
    sun.intensity = altitude > -1 ? 4.4 * day : 0.5 * smooth(-1, -6, altitude)
    ambient.color.copy(nightSky).lerp(daySky, 1 - night)
    ambient.intensity = 2.15 - night * 1.4
    const c = sun.shadow.camera
    c.left = c.bottom = -radius; c.right = c.top = radius
    c.near = 0.1; c.far = reach * 2
    c.updateProjectionMatrix()
    return night
  }

  return {
    /** Draws one home into a 2D canvas. `turn` is the camera's bearing in degrees; `build` runs 0 to 1. */
    draw(canvas, id, { hour, turn = 205, build = 1, sameScale = 0 }) {
      const { width, height } = canvas
      if (!width || !height) return
      const model = get(id)
      if (width > size[0] || height > size[1]) {
        size = [Math.max(width, size[0]), Math.max(height, size[1])]
        renderer.setSize(size[0], size[1], false)
      }
      renderer.setViewport(0, 0, width, height)
      renderer.setScissor(0, 0, width, height)
      renderer.setScissorTest(true)

      const TILT = 0.88 // radians above the horizon
      const own = model.radius
      const shown = own + (get(LARGEST).radius - own) * sameScale
      // Fit the turned board both ways; seen from above it is a little shorter than it is wide.
      const half = Math.max(shown, (shown * (Math.sin(TILT) + 0.04)) * (width / height)) * 0.99
      camera.left = -half; camera.right = half
      camera.top = half * (height / width); camera.bottom = -camera.top
      const r = (turn * Math.PI) / 180
      camera.position.set(Math.sin(r) * Math.cos(TILT) * 120, Math.sin(TILT) * 120, -Math.cos(r) * Math.cos(TILT) * 120)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()

      model.lamps(light(hour, own * 1.02))
      model.build(build)
      model.root.visible = true
      renderer.render(scene, camera)
      model.root.visible = false

      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, width, height)
      // WebGL's origin is bottom left, a 2D canvas's is top left.
      ctx.drawImage(renderer.domElement, 0, size[1] - height, width, height, 0, 0, width, height)
    },
  }
}
