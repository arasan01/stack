"""Prepare editable drawings, scratch WAVs and a panel list for the 30 s Loopmark reel."""

import argparse
import json
import subprocess
import wave
from array import array
from math import exp, sin, tau
from pathlib import Path

from PIL import Image, ImageDraw

from loop import FPS, INK, ORANGE, PAPER, RATE, font, read_bars, waveform

TEAL = '#19665f'
SKIN = '#ffc59b'


def drawing(close=False, screen=False, finger=None, head=None, selected=False, tap=False, title='', copy=''):
    image = Image.new('RGB', (960, 540), PAPER)
    d = ImageDraw.Draw(image)
    d.polygon([(0, 0), (540, 0), (150, 540), (0, 540)], fill='#efe2c9')
    d.text((910, 34), 'LOOPMARK    /    ANIMATIC', font=font(17), fill=TEAL, anchor='ra')
    if not screen:
        y, h = (220, 140) if close else (155, 72)
        d.ellipse((-270, y-180, 162, y+260), ORANGE, INK, 6)
        d.ellipse((-72, y-24, 68, y+116), INK, PAPER, 4)
        d.rectangle((82, y, 960, y+h), INK)
        for x in range(100, 960, h):
            d.line((x, y, x, y+h), '#aea89a', 4)
        for i in range(6):
            line = y + 6 + i * (h-12) // 5
            d.line((0, line, 960, line), PAPER, 2)
        if finger is not None:
            x = finger
            d.polygon([(x-91, y+h+20), (x+60, y+h+5), (x+105, 540), (x-40, 540)], SKIN, INK, 5)
            for i, length in enumerate([44, 26, 0, 18]):
                left = x - 100 + i * 42
                top = y + length
                d.rounded_rectangle((left, top, left+44, y+h+48), 21, SKIN, INK, 5)
                d.rounded_rectangle((left+11, top+11, left+33, top+35), 10, '#ffe5c8')
            d.polygon([(x-88, y+h+65), (x+79, y+h+44), (x+106, 540), (x-58, 540)], TEAL, INK, 5)
    if not close:
        x, y, w, h = (80, 104, 800, 356) if screen else (472, 268, 416, 204)
        if not screen:
            d.line((680, 471, 680, 540), INK, 22)
            d.rounded_rectangle((443, 466, 917, 489), 10, TEAL)
        d.rounded_rectangle((x, y, x+w, y+h), 32, '#fffdf6', INK, 12)
        left, mid, bar = x+32, y+h//2, (w-64)//4
        if selected:
            d.rectangle((left+bar, mid-h//4, left+2*bar, mid+h//4), ORANGE)
        for i, peak in enumerate(peaks):
            xx = left + (i+.5) * bar / 27
            level = round(peak*h/405)
            d.line((xx, mid-level, xx, mid+level), INK, 4 if screen else 2)
        for i in range(4):
            d.text((left+i*bar, y+h-43), f'0{i+1}', fill=TEAL, font=font(20))
        if head is not None:
            xx = left + round(head*bar)
            d.line((xx, mid-h//3, xx, mid+h//4), TEAL, 6)
            d.ellipse((xx-10, mid-h//3-10, xx+10, mid-h//3+10), TEAL)
        if tap:
            xx = left + round((head if head is not None else 1) * bar)
            d.ellipse((xx-30, mid-30, xx+30, mid+30), outline=ORANGE, width=6)
            d.rounded_rectangle((xx-20, mid-12, xx+22, 580), 20, SKIN, INK, 4)
    if title:
        d.text((184, 40), title, font=font(48), fill=INK)
    if copy:
        d.text((184, 98), copy, font=font(32), fill=TEAL)
    return image


def audio(name, data, channels=2):
    with wave.open(str(root / name), 'wb') as track:
        track.setparams((channels, 2, RATE, 0, 'NONE', ''))
        track.writeframes(data)


def panel(name, seconds, action, sound, voice='', cues=(), voice_through=None, **scene):
    image = name + '.png'
    drawing(**scene).save(root / image)
    shot = name[:2]
    source = {'01': 'B close-up', '03': 'screen'}.get(shot, 'A master')
    row = dict(id=name, shot=shot, source=source + ' needed', frames=round(seconds * FPS),
               image=image, action=action, sound=sound, cues=list(cues))
    if voice:
        text = root / (name + '.txt')
        text.write_text(voice, encoding='utf8')
        wav = name + '.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-n', '-f', 'lavfi', '-i',
                        f'flite=textfile={text.name}:voice=slt', '-ar', str(RATE), wav], cwd=root, check=True)
        row['cues'].append(dict(wav=wav, offset=12, line=voice, through=voice_through or name))
    panels.append(row)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    root = parser.parse_args().directory
    root.mkdir()
    bars = read_bars(None)
    peaks = waveform(bars)
    audio('riff.wav', bars[1])
    audio('next.wav', bars[2] + bars[3])
    audio('join.wav', array('h', (round(8000*sin(tau*392*i/RATE)*exp(-5*(i % 30000)/RATE))
                                  for i in range(120000))).tobytes(), 1)
    audio('tap.wav', array('h', (round(14000*sin(tau*840*i/RATE)*exp(-100*i/RATE))
                                 for i in range(4800))).tobytes(), 1)
    riff = dict(wav='riff.wav', db=-5)
    tap = dict(wav='tap.wav')
    panels = []
    panel('01a', 2, 'Tight. Follow the fingers right.', 'Target phrase, no voice.',
          cues=[dict(riff, through='01b')], close=True, finger=365, title='That last bar.')
    panel('01b', 2, 'Land on the last note. Hold.', 'Let the note die.',
          close=True, finger=505, title='That last bar.')
    panel('02a', 4, 'Pull back to the phone on the right.', 'VO after half a second.',
          "Here's how I practiced it.", finger=270, title='Loopmark', copy='Practice player')
    panel('02b', 1, 'Tap bar 02. Cut to the touched edge.', 'Tap on contact.',
          cues=[tap], tap=True, title='Loopmark', copy='Practice player')
    panel('03a', 2, 'Insert. Hold the left selection edge.', 'VO over selection.',
          'I picked just these four beats.', voice_through='03b', screen=True, head=1)
    panel('03b', 3, 'Reveal the full bar. Match orange to phone.', 'End VO, leave air before playback.',
          screen=True, selected=True, head=1)
    panel('04a', 2, 'Wide locked. Watch the orange bar.', 'Recording only.',
          cues=[dict(riff, through='04b')], selected=True, head=1, title='Recording')
    panel('04b', .5, 'Head reaches the far edge. Hand ready.', 'End of first pass.',
          selected=True, head=1.94, finger=270, title='Recording')
    panel('04c', 2, 'Reset left. Player joins on beat one.', 'Same riff plus live part.',
          cues=[dict(riff, through='04c2'), dict(wav='join.wav', through='04c2')],
          selected=True, head=1, finger=325, title='Recording + guitar')
    panel('04c2', .5, 'Keep both sources still. Head at right.', 'Finish the first duet.',
          selected=True, head=1.94, finger=270, title='Recording + guitar')
    panel('04d', 1.5, 'Reset left again. Keep the hand in.', 'Repeat both parts.',
          cues=[dict(riff, through='04e'), dict(wav='join.wav', through='04e')],
          selected=True, head=1, finger=325, title='Recording + guitar')
    panel('04e', 1, 'Track right to the release point.', 'Last beats together.',
          selected=True, head=1.94, finger=270, title='Recording + guitar')
    panel('05a', .5, 'Release at the boundary.', 'Tap on the new downbeat.',
          cues=[tap, dict(wav='next.wav', db=-5, through='05c')], tap=True, head=2)
    panel('05b', 2, 'Follow the head beyond orange.', 'First new bar.',
          head=2.8, finger=325)
    panel('05c', 3, 'Cross into bar 04. Match opening grip.', 'Second new bar, then air.',
          head=3.5, finger=270)
    panel('06a', 3, 'Rest on the stand. Hold the invitation.', 'VO, then silence.',
          'Try it with your track.', title='Loopmark', copy='Open a recording')
    (root / 'plan.json').write_text(json.dumps(dict(fps=FPS, panels=panels), indent=2) + '\n')
