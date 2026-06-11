import base64
from pathlib import Path

images = {
    'grid-image/image-01.png': 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8AAAwEAAX8XKCcAAAAASUVORK5CYII=',
    'grid-image/image-02.png': 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8z8AAAwEAAX8XKCcAAAAASUVORK5CYII=',
}

base = Path(__file__).resolve().parent.parent / 'public' / 'images'
for rel_path, data in images.items():
    path = base / rel_path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(data))
    print(f'created {path}')
