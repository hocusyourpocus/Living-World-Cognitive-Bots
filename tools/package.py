"""Create a deterministic ZIP containing only the MIT-licensed portable kit."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_STORED
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
out = root / 'downloads' / 'living-world-portable-1.6.zip'
out.parent.mkdir(exist_ok=True)
names = ('LICENSE', 'README.md', 'index.html', 'living-world.js', 'relay.js', 'screen.js', 'test.cjs')
with ZipFile(out, 'w') as z:
    for name in names:
        entry = ZipInfo('portable/' + name, (2026, 12, 27, 0, 0, 0))
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        entry.compress_type = ZIP_STORED
        z.writestr(entry, (root / 'portable' / name).read_bytes())
with ZipFile(out) as z:
    assert z.testzip() is None
    assert len(z.namelist()) == len(names)
    for name in names:
        assert z.read('portable/' + name) == (root / 'portable' / name).read_bytes()
print(sha256(out.read_bytes()).hexdigest(), out.name)
