"""
Procesa foto.jpeg → assets/photo.{jpg,webp,avif}
- Recorta a 4:5 desde el centro
- Aplica enhance sutil
- Genera múltiples formatos modernos para <picture>
- Crea variantes 1x y 2x para retina
"""
from PIL import Image, ImageEnhance
import os
import shutil

SOURCE = 'foto.jpeg'
ASSETS_DIR = 'assets'
TARGET_RATIO = 4.0 / 5.0
SIZES = [
    ('photo',     800),   # 1x
    ('photo@2x', 1600),   # 2x retina
]
JPEG_QUALITY = 88
WEBP_QUALITY = 82
AVIF_QUALITY = 70


def crop_to_ratio(img, ratio):
    width, height = img.size
    current = width / height
    if current > ratio:
        new_width = int(height * ratio)
        left = (width - new_width) / 2
        return img.crop((left, 0, left + new_width, height))
    else:
        new_height = int(width / ratio)
        top = (height - new_height) / 2
        return img.crop((0, top, width, top + new_height))


def enhance(img):
    img = ImageEnhance.Color(img).enhance(1.08)
    img = ImageEnhance.Contrast(img).enhance(1.05)
    img = ImageEnhance.Sharpness(img).enhance(1.15)
    return img


def save_variants(img, base_name):
    """Guarda JPG, WebP y AVIF (si está disponible) del mismo tamaño."""
    out_dir = ASSETS_DIR

    # JPEG (fallback universal)
    jpg_path = os.path.join(out_dir, f'{base_name}.jpg')
    img.convert('RGB').save(jpg_path, 'JPEG', quality=JPEG_QUALITY, optimize=True, progressive=True)
    print(f'  ✓ {jpg_path}')

    # WebP
    webp_path = os.path.join(out_dir, f'{base_name}.webp')
    img.convert('RGB').save(webp_path, 'WEBP', quality=WEBP_QUALITY, method=6)
    print(f'  ✓ {webp_path}')

    # AVIF (requiere pillow-avif-plugin o Pillow ≥10.1 con libavif)
    try:
        avif_path = os.path.join(out_dir, f'{base_name}.avif')
        img.convert('RGB').save(avif_path, 'AVIF', quality=AVIF_QUALITY)
        print(f'  ✓ {avif_path}')
    except (KeyError, OSError, ValueError) as e:
        print(f'  ⚠ AVIF no disponible ({e}). Instala: pip install pillow-avif-plugin')


def main():
    if not os.path.exists(SOURCE):
        print(f'⚠ No existe {SOURCE} — nada que procesar.')
        return

    os.makedirs(ASSETS_DIR, exist_ok=True)

    try:
        img = Image.open(SOURCE)
        img = crop_to_ratio(img, TARGET_RATIO)
        img = enhance(img)

        original_width = img.width
        for base_name, target_width in SIZES:
            if original_width >= target_width:
                target_height = int(target_width / TARGET_RATIO)
                resized = img.resize((target_width, target_height), Image.Resampling.LANCZOS)
            else:
                resized = img
                print(f'  ℹ {base_name}: imagen original más pequeña que {target_width}px, no se reescala')
            print(f'→ {base_name} ({resized.width}×{resized.height})')
            save_variants(resized, base_name)

        print('\n✓ Procesamiento completado.')

    except Exception as e:
        print(f'✗ Error procesando imagen: {e}')
        # Fallback: copia simple
        fallback = os.path.join(ASSETS_DIR, 'photo.jpg')
        shutil.copy(SOURCE, fallback)
        print(f'Fallback: copiado a {fallback}')


if __name__ == '__main__':
    main()
