"""Verify the public website player against the latest Singapore tour release."""

import argparse
import hashlib
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from time import sleep
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import urlopen
from zipfile import ZipFile

HOME = 'https://siuwengchun.com/'
PAGES = 'https://swc927.github.io/singapore-marina-bay-tour/'
RELEASE = 'https://api.github.com/repos/swc927/singapore-marina-bay-tour/releases/latest'
ARCHIVE = Path(__file__).resolve().parent / 'dist' / 'Singapore-Site.zip'


def read(url):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=60) as response:
                return response.read()
        except (URLError, TimeoutError) as error:
            if attempt == 2 or (isinstance(error, HTTPError) and error.code < 500):
                raise
            sleep(2 ** attempt)


def check_listing(html, tag):
    if not re.fullmatch(r'v\d+\.\d+\.\d+', tag):
        raise ValueError(f'Unexpected release tag {tag}')
    player = PAGES + 'light.html?v=' + tag[1:]
    entries = re.findall(r'\[\s*"singapore-tour"\s*,\s*"[^"]+"\s*,\s*"([^"]+)"\s*\]', html)
    if entries != [player] or html.count('href="#play/singapore-tour"') != 1:
        raise ValueError(f'Expected one Singapore card targeting {player}. Found {entries}')
    return player


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--all', action='store_true', help='Also verify every file on Pages')
    args = parser.parse_args()
    release = json.loads(read(RELEASE))
    assets = {a['name']: a for a in release['assets']}
    if ARCHIVE.name not in assets or not ARCHIVE.is_file():
        raise FileNotFoundError(f'Expected {ARCHIVE.name} in both the latest release and dist/')
    digest = hashlib.sha256(ARCHIVE.read_bytes()).hexdigest()
    if 'sha256:' + digest != assets[ARCHIVE.name]['digest']:
        raise ValueError(f'Download the original {ARCHIVE.name} from {release["html_url"]} into dist/')
    player = check_listing(read(HOME).decode(), release['tag_name'])
    with ZipFile(ARCHIVE) as archive:
        if read(player) != archive.read('light.html'):
            raise ValueError(f'Player differs from the release at {player}')
        print(f'{HOME}#play/singapore-tour matches {release["tag_name"]} ({digest})', flush=True)
        if args.all:
            def compare(name):
                if read(PAGES + quote(name)) != archive.read(name):
                    raise ValueError(f'Hosted file differs from release: {name}')

            files = [item.filename for item in archive.infolist() if not item.is_dir()]
            with ThreadPoolExecutor(max_workers=4) as pool:
                list(pool.map(compare, files))
            print(f'All {len(files)} published files match the release.')


if __name__ == '__main__':
    main()
