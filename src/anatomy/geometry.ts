import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Mesh, MeshPhongMaterial,
  SphereGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { structures, systemColor, type SceneQuality, type StructureId } from './types.ts'

type Point = [number, number, number]
type Ring = [y: number, x: number, z: number, width: number, depth: number]
type Surface = (point: Vector3, angle: number) => void

const skelLight = '#d1ccba'
const skelDark = '#8391a0'
const artery = '#e76051'
const vein = '#49a6df'

// The atlas is authored from body profiles. Radial cross sections mark shape and placement.
function loft(rings: Ring[], segments: number, detail: number, surface?: Surface) {
  const vertices: number[] = []
  const indices: number[] = []
  const count = (rings.length - 1) * detail
  const progression = new CatmullRomCurve3(rings.map(([y, x, z]) => new Vector3(x, y, z)), false, 'catmullrom', .38)
  const radii = new CatmullRomCurve3(rings.map(([y, , , w, d]) => new Vector3(w, d, y)), false, 'catmullrom', .38)
  const point = new Vector3()
  for (let level = 0; level <= count; level++) {
    const center = progression.getPoint(level / count)
    const { x: width, y: depth } = radii.getPoint(level / count)
    for (let segment = 0; segment < segments; segment++) {
      const angle = segment / segments * Math.PI * 2
      point.set(center.x + Math.max(.002, width) * Math.cos(angle), center.y, center.z + Math.max(.002, depth) * Math.sin(angle))
      surface?.(point, angle)
      vertices.push(point.x, point.y, point.z)
      if (level === count) continue
      const first = level * segments + segment
      const second = level * segments + (segment + 1) % segments
      indices.push(first, first + segments, second, second, first + segments, second + segments)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function tube(points: Point[], radius: number, slices: number, detail: number, taper = 0) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
  const count = Math.max(4, (points.length - 1) * detail)
  const frames = curve.computeFrenetFrames(count, false)
  const vertices: number[] = []
  const indices: number[] = []
  for (let level = 0; level <= count; level++) {
    const position = curve.getPointAt(level / count)
    const sectionRadius = radius * (1 - taper * level / count)
    for (let slice = 0; slice < slices; slice++) {
      const angle = slice / slices * Math.PI * 2
      const normal = frames.normals[level]
      const binormal = frames.binormals[level]
      const c = Math.cos(angle) * sectionRadius
      const s = Math.sin(angle) * sectionRadius
      vertices.push(position.x + c * normal.x + s * binormal.x, position.y + c * normal.y + s * binormal.y, position.z + c * normal.z + s * binormal.z)
      if (level === count) continue
      const first = level * slices + slice
      const second = level * slices + (slice + 1) % slices
      indices.push(first, second, first + slices, second, second + slices, first + slices)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

const head: Ring[] = [
  [2.49, 0, .115, .008, .018], [2.52, 0, .105, .12, .10], [2.60, 0, .045, .195, .185],
  [2.71, 0, .006, .239, .226], [2.82, 0, .012, .257, .229], [2.94, 0, -.005, .252, .228],
  [3.07, 0, -.035, .221, .197], [3.17, 0, -.048, .145, .135], [3.215, 0, -.045, .005, .015],
]
const torso: Ring[] = [
  [-.30, 0, -.035, .024, .054], [-.25, 0, -.022, .33, .158], [-.11, 0, -.015, .55, .242],
  [.18, 0, -.027, .586, .266], [.42, 0, -.032, .52, .222], [.62, 0, -.041, .455, .218],
  [.84, 0, -.029, .48, .227], [1.11, 0, -.01, .552, .245], [1.36, 0, .006, .606, .267],
  [1.63, 0, .014, .638, .286], [1.85, 0, .014, .655, .271], [2.03, 0, .002, .648, .209],
  [2.12, 0, -.015, .52, .157], [2.22, 0, -.027, .214, .128], [2.36, 0, -.036, .14, .129],
  [2.53, 0, -.025, .145, .136], [2.61, 0, -.015, .024, .045],
]
const arm: Ring[] = [
  [-.125, 1.27, .05, .037, .024], [.018, 1.245, .043, .088, .047], [.192, 1.188, .034, .067, .049],
  [.338, 1.145, .029, .085, .067], [.57, 1.078, .016, .113, .093], [.81, .993, -.006, .127, .109],
  [.965, .933, -.028, .114, .109], [1.11, .884, -.006, .126, .117], [1.35, .805, .005, .156, .133],
  [1.59, .738, .011, .163, .145], [1.82, .674, .022, .161, .168], [2.01, .615, -.002, .12, .139],
  [2.092, .586, -.013, .031, .063],
]
const leg: Ring[] = [
  [-2.88, .33, -.018, .075, .076], [-2.735, .338, .0, .081, .090], [-2.59, .345, -.008, .089, .101],
  [-2.34, .359, -.053, .112, .124], [-2.11, .375, -.08, .128, .142], [-1.89, .387, -.072, .144, .15],
  [-1.68, .393, -.026, .132, .135], [-1.49, .392, .019, .118, .125], [-1.34, .391, .006, .139, .142],
  [-1.11, .383, .016, .162, .172], [-.83, .363, .016, .195, .196], [-.54, .325, .016, .214, .214],
  [-.25, .303, -.013, .258, .233], [.018, .301, -.025, .252, .228], [.18, .311, -.025, .167, .162],
]
const foot: Ring[] = [
  [-2.986, .344, .111, .008, .020], [-2.967, .344, .12, .112, .204], [-2.918, .34, .116, .13, .226],
  [-2.865, .333, .085, .108, .185], [-2.801, .327, .028, .081, .105], [-2.766, .33, -.008, .041, .042],
]

export function buildAtlas(quality: SceneQuality) {
  const detail = quality === 'low' ? 1 : quality === 'medium' ? 2 : 3
  const sides = quality === 'low' ? 10 : quality === 'medium' ? 16 : 24
  const materials: MeshPhongMaterial[] = []
  const meshes: Mesh<BufferGeometry, MeshPhongMaterial>[] = []
  const parts = new Map<StructureId, BufferGeometry[]>()
  const skinLine = new Color('#74a3b6')

  function part(id: StructureId, geometry: BufferGeometry, tint: string = systemColor(structures[id][0])) {
    geometry.deleteAttribute('uv')
    const positions = geometry.getAttribute('position')
    const color = new Color(tint)
    const colors = new Float32Array(positions.count * 3)
    for (let i = 0; i < positions.count; i++) {
      const micro = (Math.sin(positions.getY(i) * 37) * Math.sin(positions.getX(i) * 39) + 1) * .04
      const variation = .91 + micro
      colors[i * 3] = color.r * variation
      colors[i * 3 + 1] = color.g * variation
      colors[i * 3 + 2] = color.b * variation
    }
    geometry.setAttribute('color', new BufferAttribute(colors, 3))
    const group = parts.get(id)
    if (group) group.push(geometry)
    else parts.set(id, [geometry])
  }

  function profile(id: StructureId, rings: Ring[], tint?: string, surface?: Surface, segments = sides) {
    part(id, loft(rings, segments, detail, surface), tint)
  }

  function line(id: StructureId, points: Point[], radius: number, tint?: string, taper = .32) {
    part(id, tube(points, radius, 4 + detail * 2, 2 + detail, taper), tint)
  }

  function bulb(id: StructureId, x: number, y: number, z: number, w: number, h: number, d: number, tint?: string) {
    const geometry = new SphereGeometry(1, sides, 3 + detail * 2).scale(w, h, d).translate(x, y, z)
    part(id, geometry, tint)
  }

  function bone(from: Point, to: Point, radius: number, offset = 0) {
    const direction = new Vector3(...to).sub(new Vector3(...from))
    const shaft: Ring[] = [[0, 0, 0, .002, .002], [.045, -.12, 0, 1.32, 1.17], [.12, -.06, 0, .99, 1.03], [.33, 0, 0, .60, .67], [.72, .03, 0, .72, .73], [.88, .04, .06, 1.22, 1.09], [.955, .03, .03, 1.31, 1.03], [1, 0, 0, .002, .002]]
    const transform = loft(shaft, 6 + detail * 4, detail)
      .scale(radius, direction.length(), radius)
      .rotateZ(Math.atan2(-direction.x, direction.y))
      .translate(from[0], from[1], from[2] + offset)
    part('limb-bones', transform, skelLight)
  }

  function muscle(from: Point, to: Point, width: number, depth: number, tint: string) {
    const direction = new Vector3(...to).sub(new Vector3(...from))
    const contour: Ring[] = [[0, 0, 0, .08, .09], [.12, .14, 0, .56, .49], [.31, .11, 0, .97, .86], [.53, 0, 0, 1, .98], [.75, -.12, 0, .68, .76], [.92, -.1, 0, .36, .41], [1, 0, 0, .05, .07]]
    const fibers: Surface = (point, angle) => {
      const creases = .025 * Math.sin(angle * 12 + point.y * 8)
      point.x *= 1 + creases
      point.z *= 1 + creases
    }
    const shape = loft(contour, sides, detail, fibers).scale(width, direction.length(), depth)
      .rotateZ(Math.atan2(-direction.x, direction.y)).translate(...from)
    part('muscles', shape, tint)
  }

  profile('skin', torso, '#648391', (p, angle) => {
    const front = Math.max(0, Math.sin(angle))
    const pec = Math.exp(-((p.y - 1.84) ** 2) * 29) * (Math.sin(Math.abs(p.x) * 6) ** 2)
    const abs = Math.exp(-((p.y - .87) ** 2) * 7) * Math.sin(p.y * 31) * .013
    p.z += front * (pec * .053 + abs - Math.exp(-p.x * p.x * 240) * .014)
  })
  profile('skin', head, '#899ca2', (p, a) => {
    if (Math.sin(a) < .3) return
    const nose = Math.exp(-p.x * p.x * 350) * Math.exp(-((p.y - 2.732) ** 2) * 420)
    const cheek = Math.exp(-((Math.abs(p.x) - .162) ** 2) * 220) * Math.exp(-((p.y - 2.72) ** 2) * 370)
    const eye = Math.exp(-((Math.abs(p.x) - .115) ** 2) * 265) * Math.exp(-((p.y - 2.804) ** 2) * 545)
    const mouth = Math.exp(-p.x * p.x * 120) * Math.exp(-((p.y - 2.636) ** 2) * 1800)
    p.z += nose * .115 + cheek * .027 - eye * .04 - mouth * .016
  }, sides + 8)

  for (const sign of [-1, 1]) {
    const mirror = (rings: Ring[]): Ring[] => rings.map(([y, x, z, w, d]) => [y, x * sign, z, w, d])
    profile('skin', mirror(arm), '#66828f')
    profile('skin', mirror(leg), '#63818e')
    profile('skin', mirror(foot), '#6c8997')
    bulb('skin', sign * .245, 2.751, -.042, .039, .077, .042, '#617e8e')
    for (let finger = 0; finger < 5; finger++) {
      const thumb = finger === 0
      const x = (1.17 + finger * .036) * sign
      line('skin', [[x, -.018 + (thumb ? .075 : 0), .052], [x + sign * (thumb ? -.025 : .018), -.13, .057], [x + sign * (thumb ? -.041 : .019), -.278 + .028 * Math.abs(finger - 2) + (thumb ? .1 : 0), .083]], .023 - finger * .001, '#6c8997', .47)
    }

    const limbPath: [Point, Point, number, number?][] = [
      [[sign * .94, .94, -.008], [sign * .62, 1.94, .0], .061],
      [[sign * 1.21, .145, .017], [sign * .963, .955, -.015], .035, .03],
      [[sign * 1.17, .157, .015], [sign * .935, .961, -.017], .031, -.038],
      [[sign * .39, -1.47, .022], [sign * .236, -.194, -.017], .087],
      [[sign * .326, -2.755, -.012], [sign * .369, -1.456, .017], .062],
      [[sign * .384, -2.741, -.012], [sign * .45, -1.508, -.062], .033],
    ]
    for (const [from, to, radius, offset] of limbPath) bone(from, to, radius, offset)
    bulb('limb-bones', sign * .392, -1.42, .117, .072, .079, .042, skelLight)
    line('limb-bones', [[sign * .07, .145, -.205], [sign * .38, .16, -.162], [sign * .493, .018, -.054], [sign * .375, -.158, .075], [sign * .163, -.255, .115], [sign * .035, -.17, .1]], .083, skelDark, .3)
    line('limb-bones', [[sign * .088, -.08, .081], [sign * .174, -.21, .11], [sign * .274, -.281, .056], [sign * .344, -.197, .012]], .05, skelLight)
    line('limb-bones', [[sign * .325, -2.754, -.006], [sign * .329, -2.879, .026], [sign * .36, -2.903, .131], [sign * .373, -2.917, .275]], .055, skelLight, .6)
    for (let f = 0; f < 4; f++) {
      const x = sign * (1.208 + f * .027)
      line('limb-bones', [[sign * 1.212, .159, .051], [x, .008, .049], [x + .018 * sign, -.115, .061], [x + .021 * sign, -.224 + f * .013, .058]], .012, skelLight, .44)
    }
    line('bone-marrow', [[sign * .37, -1.28, .014], [sign * .343, -.98, .004], [sign * .309, -.68, .002], [sign * .265, -.36, .006]], .033, '#c87571', .05)
    line('bone-marrow', [[sign * .89, 1.1, .02], [sign * .776, 1.46, .023], [sign * .691, 1.76, .019]], .026, '#d88d80', .05)

    line('rib-cage', [[sign * .052, 1.995, .175], [sign * .261, 2.019, .217], [sign * .445, 1.988, .174], [sign * .602, 1.969, .035]], .043, skelLight)
    for (let index = 0; index < 10; index++) {
      const h = 1.916 - index * .075
      const width = .34 + Math.sin(index / 9 * Math.PI * .92) * .24
      line('rib-cage', [[sign * .08, h, -.201], [sign * width * .68, h - .018, -.175],
        [sign * width, h - .053, -.037], [sign * width * .88, h - .119, .167],
        [sign * width * .48, h - .183, .255], [sign * (index > 6 ? .162 : .037), h - .17 + Math.max(0, index - 6) * .063, .258]], .025 - index * .0006, index > 6 ? skelDark : skelLight)
    }

    muscle([sign * .91, 1.058, .062], [sign * .657, 1.843, .083], .102, .10, '#ac5b5b')
    muscle([sign * 1.177, .22, .118], [sign * .984, .865, .07], .073, .069, '#7d5054')
    muscle([sign * .563, 1.73, .175], [sign * .194, 1.826, .222], .11, .078, '#a46664')
    muscle([sign * .454, .64, .095], [sign * .548, 1.417, .144], .07, .079, '#8e5451')
    muscle([sign * .392, -1.39, .113], [sign * .28, -.306, .163], .117, .091, '#ad6668')
    muscle([sign * .419, -1.35, .076], [sign * .43, -.375, .07], .099, .094, '#a86761')
    muscle([sign * .339, -2.699, -.038], [sign * .392, -1.567, -.056], .105, .115, '#7a484e')
    muscle([sign * .323, -2.59, .048], [sign * .37, -1.55, .104], .06, .063, '#b7685e')

    for (const [index, red] of [true, false].entries()) {
      const t = red ? artery : vein
      const shift = index * .048
      line('blood-vessels', [[sign * (.075 + shift), 1.72, .157], [sign * (.118 + shift), 2.11, .105], [sign * (.095 + shift), 2.45, .112], [sign * .135, 2.66, .093], [sign * .159, 2.989, .02]], .031, t, .65)
      line('blood-vessels', [[sign * (.077 + shift), 1.711, .184], [sign * .208, 1.887 - shift, .121], [sign * .491, 1.838 - shift, .105], [sign * .696, 1.618 - shift, .083], [sign * (.916 + shift), .931, .072], [sign * (1.075 + shift), .52, .088], [sign * (1.235 + shift), .177, .092], [sign * (1.259 + shift), -.024, .11]], .036, t, .72)
      line('blood-vessels', [[sign * (.08 + shift), .211, -.006], [sign * (.211 + shift), -.018, .048], [sign * (.246 + shift), -.423, .104], [sign * (.336 + shift), -.987, .092], [sign * (.351 + shift), -1.448, .074], [sign * (.354 + shift), -2.049, .067], [sign * (.318 + shift), -2.717, .059], [sign * (.324 + shift), -2.881, .234]], .041, t, .76)
    }
    const branches: Point[][] = [
      [[sign * .108, 2.33, .092], [sign * .187, 2.59, .095], [sign * .233, 2.735, .037]],
      [[sign * .962, .887, .087], [sign * 1.042, .638, .055], [sign * 1.178, .321, .068]],
      [[sign * 1.221, .175, .066], [sign * 1.29, .011, .06], [sign * 1.361, -.151, .067]],
      [[sign * .26, -.41, .084], [sign * .386, -.688, .125], [sign * .428, -1.073, .068]],
      [[sign * .36, -1.464, .072], [sign * .403, -1.91, .072], [sign * .412, -2.304, .022]],
      [[sign * .349, -2.611, .063], [sign * .292, -2.787, .122], [sign * .27, -2.912, .213]],
      [[sign * .05, .85, -.066], [sign * .212, .813, -.103], [sign * .354, .808, -.158]],
    ]
    for (const path of branches) line('blood-vessels', path, .013, artery, .77)

    const lung = sign === 1 ? '#63acbc' : '#74bdc6'
    profile('lungs', mirror([
      [1.168, .40, .02, .009, .035], [1.214, .365, .018, .157, .147],
      [1.292, .319, .026, .225, .193], [1.431, sign === 1 ? .378 : .304, .019, sign === 1 ? .159 : .222, .212],
      [1.58, sign === 1 ? .354 : .303, .012, sign === 1 ? .180 : .223, .206],
      [1.718, .295, .008, .204, .183], [1.857, .291, .006, .167, .146],
      [1.964, .275, .006, .108, .103], [2.038, .255, .006, .044, .054], [2.054, .247, .006, .007, .013],
    ]), lung, (p, a) => {
      const fissure = Math.exp(-((p.y - 1.54 + .4 * (Math.abs(p.x) - .32)) ** 2) * 2050)
      p.z -= Math.max(0, Math.sin(a)) * fissure * .019
    })
    line('airways', [[0, 1.793, .109], [sign * .094, 1.719, .128], [sign * .277, 1.656, .183], [sign * .408, 1.598, .204]], .044, '#b8c9a9', .66)
    line('airways', [[sign * .157, 1.7, .154], [sign * .27, 1.779, .159], [sign * .372, 1.845, .139]], .025, '#9accbd', .82)
    line('airways', [[sign * .268, 1.658, .192], [sign * .343, 1.517, .197], [sign * .452, 1.397, .161]], .023, '#b4cebd', .79)

    const brain: Ring[] = [
      [2.63, .1, -.03, .022, .035], [2.679, .106, -.019, .07, .122],
      [2.752, .108, -.018, .104, .167], [2.847, .108, -.026, .119, .189],
      [2.944, .102, -.029, .116, .177], [3.02, .091, -.043, .094, .152],
      [3.077, .075, -.062, .06, .095], [3.099, .069, -.064, .012, .024],
    ]
    profile('brain', mirror(brain), sign === -1 ? '#bba784' : '#d6ad82', (p, a) => {
      const fold = Math.sin(p.y * 111 + Math.sin(a * 7) * 2.7) * .008 + Math.sin(a * 11 - p.y * 59) * .007
      p.x += Math.cos(a) * fold
      p.z += Math.sin(a) * fold
    }, sides + 6)
    for (let row = 0; row < 5; row++) {
      const h = 2.748 + row * .065
      const depth = row === 4 ? .078 : .16
      line('brain', [[sign * .045, h, depth], [sign * .086, h + .018, depth + .013], [sign * .121, h - .013, depth + .014], [sign * .161, h + .018, depth - .008], [sign * .206, h - .004, depth - .044]], .008, '#b0856f', .48)
    }
    const nerves: Point[][] = [
      [[0, 2.093, -.227], [sign * .263, 1.942, -.183], [sign * .654, 1.697, -.115], [sign * .868, 1.116, -.1], [sign * 1.041, .666, -.084], [sign * 1.231, .142, -.006], [sign * 1.282, -.183, .022]],
      [[0, .417, -.223], [sign * .232, .178, -.159], [sign * .31, -.324, -.121], [sign * .381, -.847, -.132], [sign * .398, -1.436, -.109], [sign * .409, -1.95, -.14], [sign * .341, -2.754, -.029], [sign * .378, -2.89, .236]],
      [[0, 1.475, -.235], [sign * .193, 1.385, -.20], [sign * .438, 1.27, -.167]],
      [[0, 1.1, -.234], [sign * .21, .973, -.207], [sign * .409, .891, -.164]],
      [[sign * .898, 1.092, -.103], [sign * .925, .817, -.072], [sign * 1.083, .356, -.035], [sign * 1.168, .155, .004]],
      [[sign * .401, -1.486, -.105], [sign * .47, -1.586, -.019], [sign * .432, -1.878, .008], [sign * .363, -2.497, .034]],
    ]
    for (const route of nerves) line('nerves', route, .014, '#e0c476', .72)

    profile('kidneys', mirror([
      [.596, .341, -.147, .011, .02], [.638, .349, -.166, .078, .061],
      [.721, .354, -.175, .094, .075], [.798, .367, -.188, .072, .061],
      [.867, .341, -.181, .087, .074], [.941, .326, -.178, .079, .063], [.989, .312, -.166, .015, .018],
    ]), sign > 0 ? '#a878a3' : '#9d729c', (p, a) => {
      const concavity = Math.exp(-((p.y - .799) ** 2) * 420)
      if (Math.cos(a) * sign < 0) p.x += sign * concavity * .035
    })
    line('ureters', [[sign * .301, .797, -.145], [sign * .227, .738, -.124], [sign * .194, .53, -.152], [sign * .167, .294, -.134], [sign * .126, .12, -.079], [sign * .089, .004, .005]], .019, '#c0b3cf')
    profile('adrenals', mirror([
      [.944, .321, -.176, .016, .018], [.977, .315, -.174, .072, .053],
      [1.015, .305, -.181, .064, .046], [1.059, .326, -.188, .024, .023], [1.074, .354, -.185, .003, .007],
    ]), '#cf9f73')

    const lymph: Point[] = [[sign * .133, 2.339, -.047], [sign * .203, 2.175, .036], [sign * .378, 1.992, .071], [sign * .52, 1.717, .116], [sign * .636, 1.524, .054], [sign * .817, 1.282, .08], [sign * .951, .942, .035], [sign * 1.157, .291, .023]]
    const inguinal: Point[] = [[sign * .23, .575, .022], [sign * .23, .199, .054], [sign * .261, -.14, .139], [sign * .306, -.432, .162], [sign * .371, -1.298, .101]]
    for (const path of [lymph, inguinal]) {
      line('lymph-nodes', path, .011, '#6d9b85', .56)
      for (const [index, point] of path.entries()) {
        if (index === path.length - 1) break
        bulb('lymph-nodes', ...point, .035, .049, .027, '#8db39a')
      }
    }
    // A cutaway sample marks glands just below skin. It omits microscopic scale.
    for (const [index, y] of [1.48, 1.22, .965, .739].entries()) {
      const x = sign * (.83 + index * .067)
      const points: Point[] = Array.from({ length: 15 }, (_, segment) => {
        const angle = segment / 14 * Math.PI * 4
        return [x + Math.cos(angle) * .033, y + Math.sin(angle) * .022 + segment * .0013, .118 + (segment / 14) * .021]
      })
      points.push([x + sign * .052, y + .016, .169])
      line('sweat-glands', points, .008, '#b0d7de', .35)
    }
  }

  profile('skull', head.map(([y, x, z, w, d]): Ring => [y - .017, x, z - .017, w * .91, d * .88]), skelLight, (p, a) => {
    const front = Math.max(0, Math.sin(a))
    const orbital = Math.exp(-((Math.abs(p.x) - .109) ** 2) * 373) * Math.exp(-((p.y - 2.79) ** 2) * 310)
    p.z -= orbital * front * .092
  }, sides + 6)
  line('skull', [[-.2, 2.683, .017], [-.147, 2.585, .106], [0, 2.54, .139], [.147, 2.585, .106], [.2, 2.683, .017]], .035, skelLight, 0)
  for (let i = 0; i < 19; i++) {
    const y = 2.398 - i * .131
    const z = -.197 - Math.sin(i * .23) * .039
    bulb('spine', 0, y, z, .068 + i * .0017, .048, .053, i % 2 ? skelLight : skelDark)
  }
  line('rib-cage', [[0, 1.917, .238], [0, 1.752, .277], [0, 1.528, .282], [0, 1.383, .269]], .052, skelLight, .3)

  line('spinal-cord', [[0, 2.748, -.109], [0, 2.486, -.159], [0, 2.146, -.19], [0, 1.459, -.242], [0, .928, -.23], [0, .532, -.211]], .023, '#e1be75', .54)
  line('airways', [[0, 2.487, .076], [0, 2.339, .092], [0, 2.144, .105], [0, 1.94, .105], [0, 1.758, .107]], .056, '#b0c4b7', .25)
  for (let i = 0; i < 8; i++) {
    const y = 2.326 - i * .062
    line('airways', [[-.039, y, .102], [-.032, y, .137], [0, y, .149], [.032, y, .137], [.039, y, .102]], .008, '#d4ded1', .05)
  }

  profile('heart', [
    [1.339, .239, .251, .012, .011], [1.377, .227, .266, .058, .044],
    [1.452, .188, .267, .098, .076], [1.542, .137, .249, .136, .103],
    [1.637, .082, .214, .152, .107], [1.72, .065, .191, .109, .088], [1.751, .1, .187, .047, .041],
  ], '#d4655b', (p, a) => {
    const groove = Math.exp(-((p.x - .155) ** 2) * 420)
    p.z -= Math.max(0, Math.sin(a)) * groove * .015
  }, sides + 4)
  profile('heart', [[1.54, -.014, .221, .022, .018], [1.605, -.037, .21, .066, .061], [1.678, -.032, .188, .068, .06], [1.742, -.003, .165, .037, .043], [1.779, .017, .152, .018, .012]], '#ac4850')
  line('heart', [[.069, 1.684, .21], [.044, 1.791, .18], [.061, 1.911, .115], [.163, 1.939, .049], [.226, 1.855, .005], [.168, 1.768, -.036]], .047, '#ec805f', .22)
  line('heart', [[-.033, 1.639, .152], [-.036, 1.75, .217], [-.051, 1.826, .198], [-.118, 1.856, .141]], .039, '#58a4cc', .17)
  line('heart', [[.063, 1.703, .294], [.107, 1.658, .343], [.149, 1.575, .349], [.195, 1.473, .322], [.229, 1.405, .281]], .013, '#fb9c7b', .71)
  line('heart', [[.122, 1.628, .34], [.069, 1.616, .352], [.012, 1.569, .289]], .01, '#f29887', .78)
  line('blood-vessels', [[.118, 1.865, -.069], [.057, 1.635, -.09], [.03, 1.207, -.115], [.024, .849, -.092], [0, .51, -.071], [0, .19, .008]], .041, '#d9554f', .16)
  line('blood-vessels', [[-.061, 1.614, .129], [-.073, 1.355, -.041], [-.058, .943, -.064], [-.068, .476, -.062], [-.048, .2, .017]], .037, vein, .2)

  profile('liver', [
    [.935, -.338, .169, .026, .029], [.981, -.303, .183, .125, .068],
    [1.065, -.218, .171, .246, .116], [1.145, -.147, .152, .339, .113],
    [1.209, -.188, .109, .296, .097], [1.256, -.245, .081, .154, .05], [1.266, -.248, .076, .018, .014],
  ], '#a9695c', (p) => { p.y += (p.x + .2) * .14 })
  profile('stomach', [
    [.741, .149, .204, .018, .015], [.779, .209, .212, .092, .059],
    [.826, .265, .208, .126, .095], [.907, .31, .188, .143, .106],
    [.999, .337, .155, .115, .099], [1.07, .328, .125, .082, .081],
    [1.109, .305, .084, .065, .066], [1.135, .273, .069, .022, .022],
  ], '#d5a68c')
  line('stomach', [[.134, 1.507, -.008], [.091, 1.359, -.021], [.116, 1.201, .008], [.219, 1.075, .054], [.275, 1.039, .08]], .039, '#d1a085', .14)
  line('stomach', [[.184, .802, .229], [.086, .795, .251], [-.012, .821, .249], [-.08, .79, .229]], .05, '#c49a85', .48)
  line('intestines', [[0, .019, .103], [.081, .157, .206], [.276, .2, .21], [.379, .306, .174], [.401, .528, .14], [.352, .701, .162], [.207, .701, .224], [.008, .663, .265], [-.259, .69, .197], [-.393, .619, .11], [-.381, .402, .134], [-.358, .234, .128], [-.273, .201, .103]], .055, '#b47e70', 0)
  line('intestines', [[-.26, .627, .196], [-.073, .566, .247], [.225, .599, .253], [.3, .513, .245], [.085, .479, .254], [-.229, .529, .209], [-.295, .442, .215], [-.113, .389, .277], [.162, .433, .266], [.273, .352, .255], [.118, .296, .28], [-.127, .329, .257], [-.244, .271, .214], [-.12, .22, .217], [.049, .23, .255]], .04, '#d29d92', .05)
  line('pancreas', [[-.179, .808, .094], [-.085, .848, .098], [.047, .853, .107], [.191, .879, .107], [.313, .922, .077], [.403, .967, .045]], .063, '#d7a373', .63)

  line('diaphragm', [[-.541, 1.164, .041], [-.436, 1.228, .131], [-.248, 1.307, .189], [-.052, 1.215, .181], [.142, 1.213, .191], [.315, 1.274, .164], [.444, 1.239, .121], [.55, 1.171, .024]], .038, '#dca795', .12)
  bulb('pituitary', 0, 2.648, .116, .044, .039, .039, '#da8fb4')
  line('pituitary', [[0, 2.651, .104], [0, 2.731, .10], [0, 2.771, .08]], .021, '#c189a6', .35)
  profile('thyroid', [[2.067, -.073, .144, .012, .012], [2.094, -.086, .147, .037, .029], [2.155, -.085, .136, .051, .035], [2.207, -.07, .124, .035, .025], [2.246, -.059, .117, .006, .012]], '#cb83ac')
  profile('thyroid', [[2.067, .075, .149, .012, .012], [2.098, .082, .145, .036, .031], [2.155, .084, .141, .05, .035], [2.211, .067, .123, .032, .022], [2.237, .064, .115, .005, .011]], '#cb83ac')
  line('thyroid', [[-.091, 2.13, .16], [0, 2.114, .17], [.085, 2.129, .162]], .019, '#e299bd', .13)
  profile('bladder', [[-.169, 0, .045, .006, .009], [-.13, 0, .052, .077, .05], [-.068, 0, .057, .132, .082], [.019, 0, .063, .127, .073], [.072, 0, .056, .075, .042], [.086, 0, .049, .009, .012]], '#c98ba5')
  profile('spleen', [[.815, .439, .012, .008, .019], [.86, .462, .012, .046, .046], [.937, .486, .026, .073, .052], [1.015, .484, .038, .074, .058], [1.087, .452, .041, .06, .045], [1.128, .428, .043, .009, .012]], '#aa627b')
  profile('thymus', [[1.702, -.022, .255, .005, .007], [1.753, -.038, .261, .047, .032], [1.843, -.029, .248, .053, .036], [1.937, -.015, .214, .039, .032], [1.962, -.013, .209, .009, .011]], '#bfad9c')
  profile('thymus', [[1.693, .071, .255, .007, .004], [1.751, .067, .257, .045, .03], [1.841, .048, .247, .044, .033], [1.93, .023, .22, .034, .025], [1.951, .026, .21, .007, .008]], '#b8a48f')

  for (const [id, geometries] of parts) {
    const geometry = mergeGeometries(geometries)
    for (const piece of geometries) piece.dispose()
    if (!geometry) continue
    const anchor = structures[id][2]
    geometry.translate(-anchor[0], -anchor[1], -anchor[2])
    const material = new MeshPhongMaterial({
      color: '#ffffff', vertexColors: true, shininess: quality === 'low' ? 10 : 19,
      specular: quality === 'low' ? '#313942' : '#5c646c',
      transparent: id === 'skin', depthWrite: id !== 'skin',
    })
    if (id === 'skin') {
      material.color.copy(skinLine)
      material.emissive.set('#10232d')
      material.opacity = .18
    }
    const mesh = new Mesh(geometry, material)
    mesh.name = id
    mesh.position.set(...anchor)
    if (id === 'skin') mesh.renderOrder = 2
    meshes.push(mesh)
    materials.push(material)
  }

  return {
    meshes,
    dispose() {
      for (const mesh of meshes) mesh.geometry.dispose()
      for (const material of materials) material.dispose()
    },
  }
}
