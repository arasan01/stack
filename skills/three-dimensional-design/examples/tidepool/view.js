import { Vector } from 'mathutils';
const scene = C.scene;
const a = params.degrees * Math.PI / 180;
const camera = scene.camera;
camera.location = [13.7*Math.sin(a), -13.7*Math.cos(a), params.height ?? 5.8];
camera.rotation_euler = Vector([0,0,2.38]).sub(camera.location).to_track_quat('-Z','Y').to_euler();
scene.render.resolution_percentage = params.percent ?? 36;
scene.cycles.samples = params.samples ?? 4;
