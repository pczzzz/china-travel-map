# -*- coding: utf-8 -*-
"""生成列表卡缩略图（增量、可重复运行）。

输入: assets/images 下的 jpg/png（不含子目录）
输出: assets/images/thumbs/<原主名>.jpg
规则: 最长边 640px，JPEG quality=72，保持比例；带透明通道的图合成白底。
已存在同名缩略图则跳过。打印统计: 总数/新增/跳过/失败。
用法: python tools/gen_thumbs.py
"""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "images"
DST = SRC / "thumbs"
MAX_EDGE = 640
QUALITY = 72
EXTS = {".jpg", ".jpeg", ".png"}


def make_thumb(src: Path, dst: Path) -> None:
    with Image.open(src) as im:
        im.load()
        if im.mode in ("RGBA", "LA", "PA") or (im.mode == "P" and "transparency" in im.info):
            rgba = im.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[-1])
            im = bg
        elif im.mode != "RGB":
            im = im.convert("RGB")
        w, h = im.size
        scale = MAX_EDGE / max(w, h)
        if scale < 1:
            im = im.resize((max(1, round(w * scale)), max(1, round(h * scale))), Image.LANCZOS)
        tmp = dst.with_suffix(".tmp.jpg")
        im.save(tmp, "JPEG", quality=QUALITY, optimize=True)
        tmp.replace(dst)


def main() -> int:
    DST.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in SRC.iterdir() if p.is_file() and p.suffix.lower() in EXTS)
    total = len(files)
    added = skipped = 0
    failures = []
    for i, src in enumerate(files, 1):
        dst = DST / (src.stem + ".jpg")
        if dst.exists():
            skipped += 1
            continue
        try:
            make_thumb(src, dst)
            added += 1
        except Exception as e:  # noqa: BLE001
            failures.append(f"{src.name}: {e}")
        if i % 500 == 0:
            print(f"progress {i}/{total} (added={added}, skipped={skipped})", flush=True)
    print(f"total={total} added={added} skipped={skipped} failed={len(failures)}")
    for f in failures:
        print("FAIL:", f)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())