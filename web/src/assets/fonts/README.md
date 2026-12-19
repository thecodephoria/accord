[IBM Plex Sans](https://github.com/IBM/plex) (Regular, SemiBold, Bold) và [IBM Plex Serif](https://github.com/IBM/plex) (Medium), giấy phép [SIL OFL 1.1](OFL.txt).

Bốn tệp TTF rút gọn từ bản phát hành chính thức (`@ibm/plex-sans@1.3.6`, `@ibm/plex-serif@2.0.0`) cho tiếng Việt NFC, giữ lại bảng `GPOS` (`kern,mark,mkmk,ccmp,locl`) và các ký hiệu có trong bộ phông gốc (kể cả `✓`). Vite nhúng dữ liệu vào JavaScript để dùng ngoại tuyến; PDF dùng cả 4 tệp qua `?inline`, DOCX nhúng 3 tệp (`IBMPlexSans-Regular`, `IBMPlexSans-Bold`, `IBMPlexSerif-Medium`).
Các tệp WOFF2 `ibm-plex-*.woff2` phục vụ giao diện web và bản in CSS.

Tạo lại từ mỗi tệp gốc bằng FontTools 4.69.1 trong thư mục khác:

```sh
pyftsubset "$file" --unicodes='U+0020-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AB,U+20AC,U+2190-21FF,U+2260,U+2264-2265,U+2298,U+25B2,U+25F7,U+2610,U+2713' --layout-features='kern,mark,mkmk,ccmp,locl' --no-hinting --name-IDs='0,1,2,3,4,5,6,13,14,16,17' --output-file="$(basename "$file")"
```

Sau khi rút gọn, lưu toàn văn `OFL.txt` vào bảng `name` của từng phông để giấy phép đi cùng bản nhúng.

```python
from fontTools.ttLib import TTFont
from pathlib import Path

for path in Path(".").glob("IBMPlex*.ttf"):
    font = TTFont(path)
    font["name"].setName(Path("OFL.txt").read_text(), 13, 3, 1, 0x409)
    font.save(path)
```
