"""Fetch and pin original Commons images already credited in the public photo guide."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import build

originals = {
    '02': '8656c900417e255fce59546a575be140337e30485b5e19a92942f2c3d3201039',
    '06': '730d09c0d9dc7cf357491f961aa8910527ca12a30a5ba59381810593312b76fd',
    '09': 'fcc89c80a33c45e0d3f3ba4ca11cf4046d454d74b778e283e8d5840a90bab7d8',
    '32': '897f9d9ec39cf4279fd6089112396385ddd1e35283e47555930bb64105962cde'
}
cache = ROOT / '.cache'
folder = cache / 'materials'
folder.mkdir(exist_ok=True)
for number, checksum in originals.items():
    item = json.loads((cache / (number + '.json')).read_text())
    path = folder / (number + '.jpg')
    if not path.exists():
        data = build.fetch(item['url'].split('?')[0])
        if hashlib.sha256(data).hexdigest() != checksum:
            raise ValueError('Review original image ' + number + ' before updating the pinned version.')
        path.write_bytes(data)
    if hashlib.sha256(path.read_bytes()).hexdigest() != checksum:
        raise ValueError('Checksum failed for ' + number)
