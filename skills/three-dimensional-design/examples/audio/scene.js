import { Vector } from 'mathutils'

const scene = C.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 24
scene.cycles.use_denoising = true
scene.cycles.max_bounces = 5
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 0.025
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = D.worlds.new('Cool skylight')
scene.world.color = [0.21, 0.24, 0.3]
const pi = Math.PI
const front = pi / 2
const top = 1.6
const edge = params.study ? 0.008 : 0.15

function material(name, color, metal = 0, roughness = 0.4, glow = 0) {
  const m = D.materials.new(name)
  m.use_nodes = true
  const inputs = m.node_tree.nodes.get('Principled BSDF').inputs
  inputs.get('Base Color').default_value = [...color, 1]
  inputs.get('Metallic').default_value = metal
  inputs.get('Roughness').default_value = roughness
  if (glow) {
    inputs.get('Emission Color').default_value = [...color, 1]
    inputs.get('Emission Strength').default_value = glow
  }
  return m
}
const shell = material('Vapour blasted aluminium', [0.6, 0.63, 0.67], 0.84, 0.32)
const bright = material('Turned aluminium', [0.77, 0.78, 0.8], 0.94, 0.21)
const spun = material('Facing pass', [0.68, 0.7, 0.74], 0.87, 0.36)
const tree = spun.node_tree
const bsdf = tree.nodes.get('Principled BSDF')
const tangent = tree.nodes.new('ShaderNodeTangent')
tangent.direction_type = 'RADIAL'
tangent.axis = 'Z'
tangent.location = [-480, -300]
bsdf.inputs.get('Anisotropic').default_value = 0.8
tree.links.new(tangent.outputs.get('Tangent'), bsdf.inputs.get('Tangent'))
const graphite = material('Graphite anodizing', [0.06, 0.071, 0.086], 0.72, 0.28)
const rubber = material('Carbon elastomer', [0.012, 0.015, 0.02], 0.08, 0.51)
const black = material('Socket shadow', [0.002, 0.003, 0.004], 0.12, 0.63)
const ink = material('Pad print', [0.014, 0.02, 0.029])
const white = material('Porcelain', [0.86, 0.91, 0.94])
const orange = material('Signal orange', [0.97, 0.085, 0.008], 0.15, 0.3)
const screen = material('Smoked lens', [0.006, 0.013, 0.017], 0.24, 0.18)
const dim = material('Unlit phosphor', [0.063, 0.085, 0.09])
const mint = material('Signal', [0.09, 0.92, 0.55], 0, 0.3, 2)
const amber = material('Peak', [1, 0.54, 0.045], 0, 0.3, 2)
const surface = material('Slate sweep', [0.042, 0.063, 0.093], 0, 0.63)

function place(name, data, at, pitch = 0, yaw = 0) {
  const o = D.objects.new(name, data)
  scene.collection.objects.link(o)
  o.location = at
  o.rotation_euler = [pitch, 0, yaw]
  return o
}

function solid(name, mat, at, bottomToTopRings, pitch = 0, yaw = 0) {
  const n = bottomToTopRings[0].length
  const faces = bottomToTopRings.flatMap((loop, i) => {
    if (!i) return []
    return loop.map((_, j) => {
      const a = n * (i - 1) + j, b = n * (i - 1) + (j + 1) % n
      return [a, b, b + n, a + n]
    })
  })
  const end = n * (bottomToTopRings.length - 1)
  faces.push(bottomToTopRings[0].map((_, j) => n - 1 - j), bottomToTopRings[0].map((_, j) => end + j))
  const mesh = D.meshes.new(name)
  mesh.from_pydata(bottomToTopRings.flat(), [], faces)
  mesh.materials.append(mat)
  mesh.update()
  return place(name, mesh, at, pitch, yaw)
}

function profile(height, roll) {
  if (!roll) return [[0, 0], [height, 0]]
  const section = []
  for (let i = 0; i <= 10; i++) {
    const a = i * pi / 20
    section.push([roll * (1 - Math.cos(a)), roll * (1 - Math.sin(a))])
  }
  return section.concat(section.map(([z, inset]) => [height - z, inset]).reverse())
}

function plate(name, mat, at, w, d, height, corner, roll = 0, pitch = 0, yaw = 0) {
  const steps = corner > 0.1 ? 16 : 4
  const loops = profile(height, roll).map(([z, inset]) => {
    const loop = []
    for (let i = 0; i < 4; i++) {
      const x = (i === 0 || i === 3 ? 1 : -1) * (w / 2 - corner)
      const y = (i < 2 ? 1 : -1) * (d / 2 - corner)
      for (let j = 0; j <= steps; j++) {
        const a = (i + j / steps) * pi / 2
        loop.push([x + (corner - inset) * Math.cos(a), y + (corner - inset) * Math.sin(a), z])
      }
    }
    return loop
  })
  return solid(name, mat, at, loops, pitch, yaw)
}

function turn(name, mat, at, radius, height, roll = 0, pitch = 0, sides = 96, flute = 0) {
  const loops = profile(height, roll).map(([z, inset]) => Array.from({length: sides}, (_, i) => {
    const a = 2 * pi * i / sides, r = radius - inset - (i % 2) * flute
    return [r * Math.cos(a), r * Math.sin(a), z]
  }))
  return solid(name, mat, at, loops, pitch)
}

function label(text, at, size, mat = ink, pitch = 0) {
  const type = D.curves.new(text, 'FONT')
  type.body = text
  type.size = size * 1.08
  type.offset = 0.0025
  type.align_x = 'CENTER'
  type.align_y = 'CENTER'
  type.space_character = 1.12
  type.materials.append(mat)
  place(text, type, at, pitch)
}

plate('Sweep', surface, [0, 0, -0.05], 90, 90, 0.05, 1)
for (const x of [-2.95, 2.95]) for (const y of [-1.77, 1.77]) {
  turn('Foot', rubber, [x, y, 0], 0.26, 0.11, 0.025)
}
plate('Removable base', graphite, [0, 0, 0.1], 7.04, 4.44, 0.14, 0.43, 0.032)
plate('Parting line', black, [0, 0, 0.24], 6.98, 4.38, 0.03, 0.4)
const billet = plate('Billet', shell, [0, 0, 0.27], 7.2, 4.6, top - 0.27, 0.51, edge)
billet.data.shade_smooth()

function dial(x, y, r, h, angle, main) {
  turn('Bearing', black, [x, y, top], r + 0.045, 0.04, 0.015)
  const spindle = turn(main ? 'Monitor dial' : 'Gain dial', graphite, [x, y, top + 0.04], r - 0.06, 0.04)
  turn('Straight knurl', main ? bright : graphite, [0, 0, 0.04], r, h - 0.14, 0, 0, main ? 264 : 120, 0.026).parent = spindle
  turn('Cap', main ? spun : graphite, [0, 0, h - 0.10], r - 0.008, 0.06, 0.023).parent = spindle
  const index = [Math.sin(angle) * r * 0.72, Math.cos(angle) * r * 0.72, h - 0.04]
  plate('Index', main ? orange : white, index, main ? 0.066 : 0.04, r * 0.43, 0.005, 0.014, 0, 0, -angle).parent = spindle
  const radial = (a, distance, z) => [x + Math.sin(a) * distance, y + Math.cos(a) * distance, z]
  const count = main ? 40 : 12
  for (let j = 0; j <= count; j++) {
    const a = (j / count - 0.5) * 1.5 * pi
    const major = j % (main ? 5 : 3) === 0
    const length = (major ? 0.15 : 0.073) * (main ? 1 : 0.66)
    plate('Graduation', ink, radial(a, r + 0.15 + length / 2, top), major ? 0.034 : 0.022, length, 0.003, 0.007, 0, 0, -a)
  }
}
dial(1.59, 0, 1.16, 0.56, -0.65, true)
label('MONITOR', [1.59, -1.63, top + 0.003], 0.205)
for (const [i, x] of [-2.45, -0.87].entries()) {
  dial(x, -0.91, 0.455, 0.43, i ? 0.46 : -0.34, false)
  label('GAIN ' + (i + 1), [x, -1.77, top + 0.003], 0.17)
}

plate('Lens gasket', graphite, [-1.66, 0.99, top], 2.97, 1.33, 0.042, 0.15, 0.017)
plate('Meter lens', screen, [-1.66, 0.99, top + 0.042], 2.89, 1.25, 0.019, 0.12, 0.009)
const face = top + 0.062
for (const [row, y] of [1.25, 0.964].entries()) {
  label(row ? 'R' : 'L', [-2.88, y, face], 0.148, white)
  for (let j = 0; j < 19; j++) {
    const m = j >= (row ? 12 : 16) ? dim : j >= 14 ? amber : mint
    plate('Meter segment', m, [-2.66 + j * 0.121, y, face], 0.087, 0.192, 0.003, 0.013)
  }
}
for (const [i, value] of ['-48', '-24', '-12', '-6', '0'].entries()) {
  label(value, [-2.66 + i * 0.545, 0.64, face], 0.139, white)
}

function jack(name, material, x, z, y, r, depth, roll = 0, sides = 72) {
  turn(name, material, [x, y, z], r, depth, roll, front, sides)
}
function sleeve(x, z, y, r, depth) {
  const loops = [[r, 0], [r, depth - 0.016], [r - 0.012, depth], [0.14, depth], [0.126, depth - 0.014], [0.126, 0.005]]
  const rings = loops.map(([radius, h]) => Array.from({length: 72}, (_, i) => {
    const a = 2 * pi * i / 72
    return [radius * Math.cos(a), radius * Math.sin(a), h]
  }))
  const lip = solid('TRS sleeve', bright, [x, y, z], rings, front)
  lip.data.materials.append(black)
  for (let i = 4 * 72; i < lip.data.polygons.length; i++) lip.data.polygons[i].material_index = 1
}
for (const [i, x] of [-2.45, -0.87].entries()) {
  jack('Combo flange', rubber, x, 0.935, -2.3, 0.487, 0.059, 0.022)
  jack('Insulator', graphite, x, 0.935, -2.359, 0.401, 0.032, 0.011)
  jack('Core', rubber, x, 0.935, -2.391, 0.352, 0.009)
  for (const a of [0, 2 * pi / 3, -2 * pi / 3]) {
    const px = x + 0.26 * Math.sin(a), pz = 0.935 - 0.26 * Math.cos(a)
    jack('Pin seat', graphite, px, pz, -2.4, 0.076, 0.016, 0.006)
    jack('Pin well', black, px, pz, -2.416, 0.053, 0.002)
  }
  sleeve(x, 0.935, -2.4, 0.173, 0.057)
  label(String(i + 1), [x + 0.54, -2.302, 1.265], 0.161, ink, front)
}
for (const x of [-2.96, -0.36]) {
  jack('Fastener', graphite, x, 0.58, -2.3, 0.071, 0.012, 0.005)
  jack('Hex socket', black, x, 0.58, -2.312, 0.037, 0.003, 0, 6)
}
plate('Switch seat', black, [0.57, -2.3, 0.84], 0.64, 0.362, 0.042, 0.1, 0.019, front)
plate('Mute switch', orange, [0.57, -2.342, 0.84], 0.564, 0.29, 0.089, 0.073, 0.035, front)
label('MUTE', [0.57, -2.302, 1.214], 0.148, ink, front)
jack('Washer', rubber, 2.615, 0.84, -2.3, 0.301, 0.035, 0.012)
jack('Lock nut', bright, 2.615, 0.84, -2.335, 0.27, 0.08, 0.016, 6)
sleeve(2.615, 0.84, -2.415, 0.194, 0.085)
label('PHONES', [2.615, -2.302, 1.265], 0.148, ink, front)

function aim(o, target) {
  o.rotation_euler = Vector(target).sub(o.location).to_track_quat('-Z', 'Y').to_euler()
}
function strip(name, at, width, height, power, color) {
  const light = D.lights.new(name, 'AREA')
  light.shape = 'RECTANGLE'
  light.size = width
  light.size_y = height
  light.energy = power
  light.color = color
  aim(place(name, light, at), [0, 0, 0.95])
}
strip('Left window', [-5, -4, 7], 5, 5, 740, [1, 0.92, 0.83])
strip('Top reflection', [-6, 6, 4], 7, 2.1, 425, [0.88, 0.94, 1])
strip('Side strip', [6, 2, 4], 1.8, 6, 485, [0.73, 0.84, 1])
strip('Front fill', [0, -7, 2.5], 6, 1.5, 140, [1, 0.94, 0.84])
const camera = D.cameras.new('Product lens')
camera.lens = 88
scene.camera = place('Hero', camera, [8, -17.5, 15])
aim(scene.camera, [0, 0, 0.52])
