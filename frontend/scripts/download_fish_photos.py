"""
从 Wikimedia Commons 下载五种常见淡水鱼配图（CC 授权），保存到 frontend/public/fish/*.jpg。

请在本地终端执行（间隔约 4 秒，降低限流概率）：
  cd frontend
  python scripts/download_fish_photos.py

下载成功后，将 knowledge.tsx 顶部常量 `PREFER_JPG` 设为 `true`。
"""
from __future__ import annotations

import time
import urllib.request
from pathlib import Path

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "fish"

# 使用 Commons「原始文件」路径（非 /thumb/…/640px-…），参见 https://commons.wikimedia.org/wiki/Special:FilePath/
SOURCES: dict[str, str] = {
    "grass_carp": "https://upload.wikimedia.org/wikipedia/commons/e/e7/Ctenopharyngodon_idella_Osaka.jpg",
    "silver_carp": "https://upload.wikimedia.org/wikipedia/commons/4/4f/Hypophthalmichthys_molitrix.jpg",
    "bighead_carp": "https://upload.wikimedia.org/wikipedia/commons/8/80/Hypophthalmichthys_nobilis.jpg",
    "black_carp": "https://upload.wikimedia.org/wikipedia/commons/e/e5/Mylopharyngodon_piceus.jpg",
    "crucian_carp": "https://upload.wikimedia.org/wikipedia/commons/d/d5/Carassius_carassius.jpg",
}

UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 TeachingDemo/1.0"
)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    opener = urllib.request.build_opener()
    opener.addheaders = [("User-Agent", UA)]

    for key, url in SOURCES.items():
        dest = OUT_DIR / f"{key}.jpg"
        print(f"GET {key} ...")
        try:
            with opener.open(url, timeout=60) as resp:
                data = resp.read()
            if len(data) < 5000 or b"<html" in data[:500].lower():
                print(f"  skip (unexpected payload): {key}")
                continue
            dest.write_bytes(data)
            print(f"  -> {dest} ({len(data)} bytes)")
        except Exception as e:
            print(f"  failed: {e}")
        time.sleep(4.0)

    print("Done.")


if __name__ == "__main__":
    main()
