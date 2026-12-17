import json
import subprocess
import sys
import unittest
import wave
from array import array
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image


BOARD = Path(__file__).resolve().parents[1] / 'skills/launch-video/scripts/board.py'


class BoardEdit(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        for color in ('red', 'blue', 'green'):
            Image.new('RGB', (64, 96), color).save(self.root / f'{color}.png')
        with wave.open(str(self.root / 'bell.wav'), 'wb') as wav:
            wav.setparams((1, 2, 48000, 0, 'NONE', ''))
            wav.writeframes((b'\x00\x30' * 24 + b'\x00\xd0' * 24) * 250)
        self.bell = dict(wav='bell.wav', offset=2)
        self.open = dict(id='A', frames=12, image='red.png', action='Open', sound='Quiet')
        self.ring = dict(id='B', frames=12, image='blue.png', action='Ring', sound='Bell', cues=[self.bell])

    def render(self, name, panels, error=None):
        plan = self.root / 'plan.json'
        plan.write_text(json.dumps(dict(fps=24, panels=panels)))
        movie = self.root / f'{name}.mp4'
        result = subprocess.run([sys.executable, BOARD, plan, self.root / f'{name}.png', '--movie', movie],
                                capture_output=True, text=True)
        if error:
            self.assertNotEqual(result.returncode, 0)
            self.assertIn(error, result.stderr)
            self.assertFalse(movie.exists())
            return
        self.assertEqual(result.returncode, 0, result.stderr)
        return movie

    def test_recut_keeps_contact_and_sound_together(self):
        first = self.render('first', [self.open, self.ring])
        self.open.update(frames=6, image='green.png')
        revised = self.render('revised', [self.ring, self.open])
        for movie, count, cue in [(first, 24, 14), (revised, 18, 2)]:
            decode = ['ffmpeg', '-v', 'error', '-i', movie]
            pixels = subprocess.check_output(decode + ['-vf', 'scale=1:1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'])
            self.assertEqual(len(pixels), count * 3)
            self.assertGreater(pixels[cue * 3 + 2], 200)
            self.assertGreater(pixels[-2] if movie == revised else pixels[0], 100)
            pcm = array('h', subprocess.check_output(decode + ['-ac', '1', '-ar', '48000', '-f', 's16le', '-']))
            onset = next(i for i, value in enumerate(pcm) if abs(value) > 4000)
            self.assertAlmostEqual(onset, cue * 2000, delta=48)
            self.assertAlmostEqual(len(pcm), count * 2000, delta=1024)
            markers = json.loads(movie.with_suffix('.timeline.json').read_text())['panels']
            ring = next(row for row in markers if row['id'] == 'B')
            self.assertEqual(ring['cues'][0]['start_sample'], cue * 2000)
            self.assertEqual(markers[-1]['out'], count)

    def test_spill_requires_explicit_destination(self):
        self.ring['frames'] = 6
        self.render('spill', [self.ring, self.open], 'exceeds B')
        self.bell['through'] = 'A'
        self.render('bridge', [self.ring, self.open])
        self.render('backwards', [self.open, self.ring], 'through')
        self.render('removed', [self.ring], 'through')


if __name__ == '__main__':
    unittest.main()
