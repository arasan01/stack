import bpy from 'bpy'
import { Vector } from 'mathutils'

const scene = C.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 24
scene.cycles.use_denoising = true
scene.cycles.max_bounces = 5
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 0.005

function material(name, color, roughness, metal = 0, grain = 0) {
  const mat = D.materials.new(name)
  mat.use_nodes = true
  mat.diffuse_color = [...color, 1]
  const { nodes, links } = mat.node_tree
  const surface = nodes.get('Principled BSDF')
  surface.inputs.get('Base Color').default_value = mat.diffuse_color
  surface.inputs.get('Roughness').default_value = roughness
  surface.inputs.get('Metallic').default_value = metal
  if (grain) {
    const coords = nodes.new('ShaderNodeTexCoord')
    const noise = nodes.new('ShaderNodeTexNoise')
    const bump = nodes.new('ShaderNodeBump')
    coords.location = [-920, 0]
    noise.location = [-690, 0]
    bump.location = [-410, 0]
    noise.inputs.get('Scale').default_value = 54
    bump.inputs.get('Strength').default_value = grain
    bump.inputs.get('Distance').default_value = 0.012
    links.new(coords.outputs.get('Object'), noise.inputs.get('Vector'))
    links.new(noise.outputs.get('Fac'), bump.inputs.get('Height'))
    links.new(bump.outputs.get('Normal'), surface.inputs.get('Normal'))
  }
  return mat
}

const enamel = material('Petrol powder coat', [0.023, 0.096, 0.105], 0.42, 0.22, 0.42)
const shell = material('Bone thermoset', [0.75, 0.64, 0.46], 0.29, 0, 0.085)
const red = material('Poppy ABS', [0.84, 0.054, 0.012], 0.24, 0, 0.06)
const steel = material('Satin nickel', [0.6, 0.63, 0.64], 0.23, 0.94, 0.08)
const black = material('Graphite', [0.013, 0.02, 0.025], 0.37)
const ink = material('Screen print', [0.009, 0.021, 0.024], 0.45)

function link(name, data, position) {
  const obj = D.objects.new(name, data)
  scene.collection.objects.link(obj)
  obj.location = position
  return obj
}

function roundRect(w, h, r) {
  const points = []
  for (let corner = 0; corner < 4; corner++) {
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w / 2 - r)
    const cy = (corner < 2 ? 1 : -1) * (h / 2 - r)
    for (let i = 0; i <= 12; i++) {
      const a = (corner + i / 12) * Math.PI / 2
      points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
    }
  }
  return points
}

function circle(r) {
  return Array.from({length: 80}, (_, i) => {
    const a = i * Math.PI / 40
    return [r * Math.cos(a), r * Math.sin(a)]
  })
}

function solid(name, outline, x, y, z, height, mat) {
  const mesh = D.meshes.new(name)
  const n = outline.length
  const verts = [0, height].flatMap(level => outline.map(([u, v]) => [u, v, level]))
  const sides = outline.map((_, i) => {
    const j = (i + 1) % n
    return [i, j, j + n, i + n]
  })
  const bottom = outline.map((_, i) => n - 1 - i)
  const top = outline.map((_, i) => n + i)
  mesh.from_pydata(verts, [], [bottom, ...sides, top])
  mesh.update()
  if (mat) mesh.materials.append(mat)
  return link(name, mesh, [x, y, z])
}

function cut(part, tool) {
  const op = part.modifiers.new('Cut', 'BOOLEAN')
  op.operation = 'DIFFERENCE'
  op.solver = 'EXACT'
  op.object = tool
  C.view_layer.objects.active = part
  C.view_layer.update()
  bpy.ops.object.modifier_apply({modifier: op.name})
  D.objects.remove(tool, {do_unlink: true})
}

function finish(part, width) {
  part.data.shade_smooth()
  const edge = part.modifiers.new('Edge roll', 'BEVEL')
  edge.width = width
  edge.segments = 5
  edge.harden_normals = true
  part.modifiers.new('Face normals', 'WEIGHTED_NORMAL')
  return part
}

const travel = 2.4
const capWidth = 2.2
const gap = 0.1
const start = -travel / 2
const gateRun = params.study ? 0 : travel
const gateX = start + gateRun / 2
const gateWidth = capWidth + 2 * gap + gateRun
const railY = 0.27
solid('Panel', roundRect(50, 50, 1), 0, 0, -0.4, 0.4, enamel)
finish(solid('Gasket', roundRect(8.36, 3.52, 0.84), 0, 0, 0, 0.12, black), 0.035)
const bezel = solid('Bezel', roundRect(8.55, 3.7, 0.92), 0, 0, 0.12, 0.6, shell)
cut(bezel, solid('Gate cut', roundRect(gateWidth, 1.68, 0.26), gateX, railY, 0, 1))
for (const x of [-3.45, 3.45]) {
  cut(bezel, solid('Counterbore', circle(0.405), x, 0, 0.52, 0.5))
  solid('Seat', circle(0.395), x, 0, 0.52, 0.025, black)
  const head = solid('Nickel screw', circle(0.34), x, 0, 0.545, 0.16, steel)
  cut(head, solid('Kerf', roundRect(1, 0.092, 0.02), x, 0, 0.592, 0.3))
  head.rotation_euler.z = x < 0 ? 1.16 : -0.34
  finish(head, 0.019)
}
finish(bezel, 0.085)
finish(solid('Track', roundRect(gateWidth - 0.02, 1.66, 0.25), gateX, railY, 0.12, 0.19, black), 0.02)
const slider = finish(solid('Slide along X', roundRect(capWidth, 1.48, 0.2), start, railY, 0.31, 0.96, red), 0.105)
for (let i = -3; i <= 3; i++) {
  const ridge = solid('Thumb rib', roundRect(0.14, 1.14, 0.065), i * 0.264, 0, 0.953, 0.085, red)
  finish(ridge, 0.052).parent = slider
}
const index = solid('Index', roundRect(0.087, 0.014, 0.005), 0, -0.74, 0.49, 0.29, shell)
index.parent = slider
const off = solid('Off', circle(0.222), start, -1.06, 0.72, 0.005, ink)
cut(off, solid('Ring cut', circle(0.145), start, -1.06, 0.71, 0.04))
solid('On', roundRect(0.085, 0.442, 0.016), -start, -1.06, 0.72, 0.005, ink)

function aim(obj) {
  obj.rotation_euler = Vector([0, 0, 0.47]).sub(obj.location).to_track_quat('-Z', 'Y').to_euler()
}
const camera = link('Closeup', D.cameras.new('Macro'), [5.3, -13.7, 14.5])
camera.data.lens = 69
aim(camera)
scene.camera = camera
scene.world = D.worlds.new('Studio')
scene.world.color = [0.18, 0.205, 0.23]
function softbox(name, position, width, height, watts, color) {
  const light = D.lights.new(name, 'AREA')
  light.shape = 'RECTANGLE'
  light.size = width
  light.size_y = height
  light.energy = watts
  light.color = color
  aim(link(name, light, position))
}
softbox('Window', [-5.6, -3, 7.7], 3.2, 5, 850, [1, 0.9, 0.76])
softbox('Strip', [-3, 6, 3.5], 6, 1.3, 570, [0.86, 0.95, 1])
softbox('Bounce', [6, -2, 3.8], 3, 4, 180, [0.68, 0.8, 1])
C.view_layer.update()
