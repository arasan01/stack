"""Turn a JSON panel list into a timing sheet and optional scratch MP4."""

import argparse
import io
import json
import os
import subprocess
import wave
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def timeline(plan, root):
    fps = plan['fps']
    if type(fps) is not int or fps <= 0 or not plan['panels']:
        raise ValueError('Supply a positive integer fps and at least one panel.')
    start = 0
    ids = set()
    size = None
    for panel in plan['panels']:
        name, frames = panel['id'], panel['frames']
        if not isinstance(name, str) or not name.strip() or name in ids:
            raise ValueError(f'{name}: supply a unique panel ID.')
        if type(frames) is not int or frames <= 0:
            raise ValueError(f'{name}: frames must be a positive integer.')
        end = start + frames
        ids.add(name)
        path = root / panel['image']
        with Image.open(path) as image:
            size = size or image.size
            if image.size != size or any(n % 2 for n in size):
                raise ValueError(f'{path}: use matching even dimensions throughout.')
        panel.update({'in': start, 'out': end})
        yield start, end, path, panel
        start = end


def sheet(rows, fps, font):
    width = 448
    with Image.open(rows[0][2]) as first:
        height = round(width * first.height / first.width)
    stride = height + 96
    page = Image.new('RGB', (2 * (width + 24), stride * ((len(rows) + 1) // 2)), '#f1efe9')
    draw = ImageDraw.Draw(page)
    for i, (start, end, path, panel) in enumerate(rows):
        x, y = 12 + i % 2 * (width + 24), 12 + i // 2 * stride
        with Image.open(path) as image:
            page.paste(image.resize((width, height), Image.Resampling.LANCZOS), (x, y))
        lines = [f"{panel['id']}   /   {start/fps:.3f} - {end/fps:.3f} s    ({end-start} f)",
                 panel['action'], panel['sound']]
        for j, line in enumerate(lines):
            if '\n' in line or draw.textlength(line, font=font) > width:
                raise ValueError(f"{panel['id']}: shorten sheet note: {line}")
            draw.text((x, y + height + 5 + j * 22), line, font=font, fill='#172432' if j else '#ac3920')
    return page


def soundtrack(rows, root, fps):
    inputs, filters = [], []
    stops = {panel['id']: end for _, end, _, panel in rows}
    total = round(rows[-1][1] * 48000 / fps)
    for start, end, _, panel in rows:
        for cue in panel.get('cues', []):
            offset = cue.get('offset', 0)
            if type(offset) is not int or not 0 <= offset < end - start:
                raise ValueError(f"{panel['id']}: cue must start inside its panel.")
            through = cue.get('through', panel['id'])
            if through not in stops or stops[through] < end:
                raise ValueError(f"{panel['id']}: invalid through panel {through}.")
            delay = round((start + offset) * 48000 / fps)
            path = root / cue['wav']
            with wave.open(str(path)) as wav:
                length = round(wav.getnframes() * 48000 / wav.getframerate())
            limit = round(stops[through] * 48000 / fps)
            if not length:
                raise ValueError(f'{path}: empty cue.')
            if delay + length > limit:
                spill = (delay + length - limit) / 48000
                raise ValueError(f'{path.name} exceeds {through} by {spill:.3f}s. Retime or specify through.')
            cue.update(start_sample=delay, end_sample=delay + length)
            print(f"{panel['id']} {path.name}: {length/48000:.3f}s at {delay/48000:.3f}s")
            inputs.extend(['-i', str(path)])
            gain = float(cue.get('db', 0))
            index = len(filters) + 1
            filters.append(f'[{index}:a]aresample=48000,volume={gain}dB,adelay={delay}S:all=1[c{index}]')
    if not filters:
        return ['-an']
    tracks = ''.join(f'[c{i+1}]' for i in range(len(filters)))
    clock = f'anullsrc=r=48000:cl=stereo,atrim=end_sample={total}[clock]'
    filters.append(clock)
    mix = f'[clock]{tracks}amix=inputs={len(filters)}:duration=first:normalize=0[mix]'
    return inputs + ['-filter_complex', ';'.join(filters + [mix]), '-map', '0:v', '-map', '[mix]', '-c:a', 'aac']


def movie(rows, fps, audio, output):
    command = ['ffmpeg', '-v', 'error', '-n', '-f', 'image2pipe', '-framerate', str(fps),
               '-c:v', 'png', '-i', '-', *audio, '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
               '-movflags', '+faststart', str(output)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for start, end, path, _ in rows:
            buffer = io.BytesIO()
            with Image.open(path) as image:
                image.convert('RGB').save(buffer, 'PNG')
            frame = buffer.getbuffer()
            for _ in range(end - start):
                encoder.stdin.write(frame)
    if encoder.returncode:
        raise SystemExit(encoder.returncode)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    parser.add_argument('sheet', type=Path)
    parser.add_argument('--movie', type=Path)
    parser.add_argument('--font', help='TrueType font for the sheet notes')
    args = parser.parse_args()
    outputs = [args.sheet]
    if args.movie:
        markers = args.movie.with_suffix('.timeline.json')
        outputs.extend([args.movie, markers])
    if any(path.exists() for path in outputs) or len({p.resolve() for p in outputs}) != len(outputs):
        parser.error('Choose fresh, distinct output paths.')
    try:
        plan = json.loads(args.plan.read_text(encoding='utf8'))
        fps = plan['fps']
        rows = list(timeline(plan, args.plan.parent))
        font = ImageFont.truetype(args.font, 16) if args.font else ImageFont.load_default(size=16)
        page = sheet(rows, fps, font)
        if args.movie:
            audio = soundtrack(rows, args.plan.parent, fps)
            movie(rows, fps, audio, args.movie.resolve())
            plan['sample_rate'] = 48000
            plan['plan'] = os.path.relpath(args.plan, markers.parent)
            markers.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
        page.save(args.sheet, 'PNG')
    except (KeyError, ValueError, OSError, wave.Error) as error:
        parser.error(str(error))
