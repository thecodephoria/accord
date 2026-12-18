[IBM Plex Sans](https://github.com/IBM/plex) (Regular, SemiBold, Bold) và [IBM Plex Serif](https://github.com/IBM/plex) (Medium), giấy phép [SIL OFL 1.1](OFL.txt).

Bốn tệp TTF đã rút gọn cho tiếng Việt NFC. Vite nhúng dữ liệu vào JavaScript để dùng ngoại tuyến; PDF dùng trực tiếp các tệp này qua `?inline`.
Các tệp WOFF2 `ibm-plex-*.woff2` phục vụ giao diện web.

Tạo lại từ mỗi tệp gốc bằng FontTools 4.69.1 trong thư mục khác:

```sh
pyftsubset "$file" --unicodes='U+0020-024F,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+20AB,U+20AC,U+2190-21FF,U+2260,U+2264-2265,U+2610' --layout-features='' --no-hinting --name-IDs='0,1,2,3,4,5,6,13,14' --output-file="$(basename "$file")"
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
