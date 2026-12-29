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
    '26': 'a3ea4531473fb18374214ef460add1faf7f968605eac426905134d6c204f9505',
    '28': 'ae58f4bf86abe337993150fa2c70b088ce20928bed239b5294d54e3ad0e0a8ae',
    '30': '9c07757c689e34f9d0cb96528244108572b3118a11ddf62707effbe4f03e29a5',
    '31': 'bb470bbb4cfe3f40145dab6050bd5f59c008b61125744298c5b6795c4bf68e80',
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
