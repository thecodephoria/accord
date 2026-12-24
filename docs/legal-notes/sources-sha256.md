# LAW01 · Hồ sơ kiểm chứng đường dẫn và mã băm SHA-256 của 15 văn bản nguồn pháp lý

> **Trạng thái cuối (đồng bộ 24/12/2026):** Đây là biên bản lịch sử lập ngày 14/12/2026 cho gói `vn-2026.12.14-draft.4` (`schemaVersion=3`). Bản phát hành hiện hành `vn-2026.12.18` (`schemaVersion=4`, `manifestVersion=4`, `state=approved`, `reviewed=true`) đã được Công ty TNHH Luật Tân Sơn phê duyệt toàn bộ `118/118` dòng `data/legal-review.csv` (ngày `2026-12-16`, `releaseSha256` khớp `fixtures/manifest.preview.json`). Các trạng thái `pending`/`chờ duyệt` bên dưới phản ánh thời điểm lập biên bản; xem [SPEC 1.4](../SPEC-Tuan-thu-so.md) và [README](../../README.md) cho trạng thái hiện hành.

**Ngày kiểm chứng:** 14/12/2026 (`12:12 ICT` / `05:12 UTC`, múi giờ `Asia/Ho_Chi_Minh`)  
**Commit cơ sở:** `d58e991` (`main`) · **Gói đối chiếu:** `vn-2026.12.14-draft.4` (`schemaVersion=3`, `manifestVersion=3`)  
**Căn cứ khóa danh mục:** [ADR-001](../adr/ADR-001.md) · [ADR-002](../adr/ADR-002.md) · [SPEC 1.3 §8 & Phụ lục A](../SPEC-Tuan-thu-so.md#L634-L656)  
**Tài liệu đồng bộ:** [data/legal-review.csv](../../data/legal-review.csv) · [Biên bản cụm chuyển dữ liệu](data-transfer-cluster-review.md) · [Biên bản LAW02](v13-review-findings.md)

> **Cổng phê duyệt con người (Human Gate) & Nguyên tắc danh mục đóng:** Danh mục dưới đây khóa chặt đúng **15 nguồn pháp lý** tại [ADR-001](../adr/ADR-001.md) và [SPEC Phụ lục A](../SPEC-Tuan-thu-so.md#L634-L656), kèm 6 đường dẫn tra cứu bổ sung tại dòng 656 Phụ lục A (tách riêng ở Mục 3). Không bổ sung tài liệu đào tạo ABC (`data/abc-34.csv`) hay 4 gợi ý vận hành vibe coding làm nguồn pháp lý. Mọi dòng trong [data/legal-review.csv](../../data/legal-review.csv) giữ nguyên `approvalStatus=pending` chờ Luật sư / Chủ nội dung pháp lý duyệt trực tiếp ở `LAW03`.

---

## 1. Tóm tắt kết quả tải thực tế và phân loại tính bất biến của mã băm

1. **Khả năng tải thực tế:** **15/15 đường dẫn chính** tại Phụ lục A và **6/6 đường dẫn bổ sung** đều phản hồi **HTTP 200 OK** tại thời điểm kiểm chứng (`14/12/2026 05:12 UTC`). Không có liên kết hỏng, hết hạn hay chặn truy cập.
2. **Xác thực văn bản gốc bên trong tệp tải về:**
   - **14/14 văn bản hiện hành (`P, G, M, D, H, Q, N, K, A, R, V, W, I, J`)** đều có tệp **PDF chính thức** (bản Công báo điện tử hoặc bản ký số trên Cổng TTĐT Chính phủ) đã được tải, mở kiểm tra số trang, đọc nội dung văn bản (trực tiếp với 10 PDF có lớp văn bản gốc `P, M, D, H, Q, K, R, V, W, J` và OCR kiểm chứng bằng Apple Vision `vi-VN` với 4 PDF scan ký số `G, N, A, I`).
   - **14/14 ngày hiệu lực**, **số hiệu văn bản** và **cơ quan ban hành** khớp 100% với [SPEC Phụ lục A](../SPEC-Tuan-thu-so.md#L634-L656).
   - **Nguồn chờ hiệu lực `Z` (`Luật An ninh dữ liệu 39/2026/QH16`)** đã xác thực bài công bố chính thức trên Cổng TTĐT Bộ Công an (`mps.gov.vn`, đăng ngày `20/11/2026`): Quốc hội khóa XVI (Kỳ họp thứ 2) biểu quyết thông qua với `468/474` đại biểu tán thành (`93,79%`), gồm **6 chương, 28 điều**, hiệu lực **`01/07/2027`**. Liên kết này là trang tin HTML (chưa đính kèm toàn văn PDF Công báo của Luật 39/2026/QH16) nên giữ nguyên trạng thái chờ (`enableZ=false`).
3. **Phát hiện quan trọng về chuyển hướng và tính ổn định SHA-256:**
   - **6 nguồn là PDF tĩnh trực tiếp** tại URL Phụ lục A (`G, M, D, N, A, W`): mã băm SHA-256 hoàn toàn tất định khi tải lại (`repeat_fetch_identical=True`).
   - **3 nguồn (`P, H, Q`) có URL dạng `/tai-ve-van-ban-...`** hiện chuyển hướng `HTTP 301 → 302 → 200` sang trang chi tiết HTML `/van-ban/*.htm` trên `congbao.chinhphu.vn` (không còn trả trực tiếp luồng PDF tại URL cũ). Bên trong trang HTML có liên kết cố định tới tệp **PDF Công báo gốc** trên `congbaocdn.chinhphu.vn`.
   - **5 nguồn còn lại là trang HTML chính thức** (`K, R, V, J` trên `congbao.chinhphu.vn` và `I` trên `vanban.chinhphu.vn`), mỗi trang đều gắn tệp **PDF gốc bất biến** trên `congbaocdn.chinhphu.vn` hoặc `datafiles.chinhphu.vn`.
   - **Lưu ý kiểm thử lặp lại:** Các trang HTML của `congbao.chinhphu.vn/van-ban/*.htm` chèn chú thích cache động ở cuối trang (`<!--u:[timestamp], key: ...-->`), còn `mps.gov.vn` (`Z`) dùng Nuxt SSR động, nên SHA-256 của lớp HTML thay đổi theo thời điểm tải. Vì vậy, bảng dưới đây ghi nhận **đồng thời**: (a) SHA-256 ảnh chụp tại thời điểm kiểm chứng của đúng URL Phụ lục A, và (b) **SHA-256 bất biến, tái lập được** của chính tệp PDF gốc chính thức cho đủ 14 văn bản hiện hành để dùng làm chuẩn đối chiếu lâu dài.

---

## 2. Bảng mã băm SHA-256 của 15 nguồn chính thức (Phụ lục A)

### 2.1. Mã băm chuẩn bất biến (PDF chính thức của 14 văn bản hiện hành & ảnh chụp HTML của `Z`)

| Mã | Mốc | Văn bản & Số hiệu kiểm chứng | Ngày ban hành / Công báo | Hiệu lực | Dạng tệp chuẩn | Trang | Dung lượng (bytes) | SHA-256 chuẩn đối chiếu |
|---|---|---|---|---|---|---:|---:|---|
| **`P`** | P0 | Luật Bảo vệ dữ liệu cá nhân `91/2025/QH15` | Thông qua `26/06/2025` · CB `971+972` (`24/07/2025`) | `01/01/2026` | PDF Công báo (text-native) | 25 | `357,221` | `226dd6da66a6eea348e04db0f8c496d884021b730298991c6f6683720a0dfa2e` |
| **`G`** | P0 | Nghị định `356/2025/NĐ-CP` | Ban hành `31/12/2025` · VPCP (`05/01/2026`) | `01/01/2026` | PDF ký số trực tiếp (scan) | 71 | `2,357,540` | `5b36a060c22db1df6c32b8c66da63b0c36571a1f7fa01765e719baac215b6c12` |
| **`M`** | P0 | Nghị định `392/2026/NĐ-CP` | Ban hành `20/10/2026` · CB `566` (`30/10/2026`) | `15/11/2026` | PDF Công báo trực tiếp (text-native) | 48 | `1,068,275` | `cccef500d31312d50c8eca6753ea4fc1234cda56d1f900e6ed2e8f9edf0c3b2c` |
| **`D`** | P0 | Luật Dữ liệu `60/2024/QH15` (`42/VBHN-VPQH` hợp nhất sửa bởi Luật `116/2025/QH15`) | Luật gốc `30/11/2024` · VBHN `16/03/2026` · CB `173` (`01/04/2026`) | `01/07/2025` *(sửa bởi N: `01/07/2026`)* | PDF Công báo trực tiếp (text-native) | 22 | `1,174,217` | `4dd2ecbd3507a9687b15103de5b81db27effa2458f20af4d3a80865196c6fd75` |
| **`H`** | P0 | Nghị định `165/2025/NĐ-CP` | Ban hành `30/06/2025` · CB `909+910` (`17/07/2025`) | `01/07/2025` | PDF Công báo (text-native) | 58 | `598,343` | `916e27b4a1387072d310a7417285ee5fc8e0805f6f4e4ef9af8413f22917d7f0` |
| **`Q`** | P0 | Quyết định `20/2025/QĐ-TTg` | Ban hành `01/07/2025` · CB `909+910` (`17/07/2025`) | `01/07/2025` | PDF Công báo (text-native) | 9 | `299,703` | `6c4240061f622ea6d652428e5dbfa1406b5bb8ccf40bdbb5aa637f8d470a8185` |
| **`N`** | P0 | Luật An ninh mạng `116/2025/QH15` | Thông qua `10/12/2025` · Cổng TTĐT CP | `01/07/2026` | PDF ký số trực tiếp (scan) | 37 | `17,202,411` | `eded93a3e2820913c6d0801a24977b4588d65c7da1838a952e43faed9af78b08` |
| **`K`** | P0 | Nghị định `333/2026/NĐ-CP` | Ban hành `19/08/2026` · CB `499` (`04/09/2026`) | `19/08/2026` | PDF Công báo (text-native) | 39 | `998,574` | `02421210561813e8598dcd05eb7ff14a6b3fe04bc2441e9e9d896bed9860a055` |
| **`A`** | P1 | Luật Trí tuệ nhân tạo `134/2025/QH15` | Thông qua `10/12/2025` · Cổng TTĐT CP | `01/03/2026` | PDF ký số trực tiếp (scan) | 20 | `1,501,809` | `5ff7602bbfcd2c78077c6dc1be0875abfad38990df2b041d0ee2efaa1ce29152` |
| **`R`** | P0 | Nghị định `331/2026/NĐ-CP` | Ban hành `19/08/2026` · CB `499` (`04/09/2026`) | `19/08/2026` | PDF Công báo (text-native) | 44 | `852,524` | `9b916bbd541a4360dea2bc116ec458c5e4b34ace5ed9e8dcbda62ac911d35fc4` |
| **`V`** | P0 *(chế tài)* | Nghị định `330/2026/NĐ-CP` | Ban hành `19/08/2026` · CB `498` (`04/09/2026`) | `19/08/2026` | PDF Công báo (text-native) | 104 | `1,992,461` | `f0d582bed1eb892e388ef053c0538943bdc4f86e4c878a985fb2dac5c64f39b3` |
| **`W`** | P0 *(chế tài)* | Nghị định `363/2026/NĐ-CP` | Ban hành `19/09/2026` · CB `530` (`02/10/2026`) | `11/11/2026` | PDF Công báo trực tiếp (text-native) | 46 | `2,034,252` | `3dae0e3d7799900146a9faa6dadd53592568c4b0274b981383886e3babe4e68f` |
| **`I`** | P1 | Nghị định `142/2026/NĐ-CP` | Ban hành `30/04/2026` · VPCP (`07/05/2026`) | `01/05/2026` | PDF ký số (scan) | 97 | `3,661,910` | `988fa7091b9f70615b8ae984e7e43b15293eb31398a113c86cc34f26666d5e40` |
| **`J`** | P1 | Quyết định `33/2026/QĐ-TTg` | Ban hành `30/06/2026` · CB `395` (`14/07/2026`) | `15/08/2026` | PDF Công báo (text-native) | 16 | `689,240` | `62287ada1add99bef29c41fa171743a78e352912449305fa9e554ec3d138d00e` |
| **`Z`** | Chờ | Luật An ninh dữ liệu `39/2026/QH16` *(tin công bố BCA)* | Thông qua `20/11/2026` (6 chương, 28 điều) | `01/07/2027` *(chưa kích hoạt)* | HTML ảnh chụp (chưa có PDF toàn văn) | — | `339,546` | `eba3c9d25bbe88d96b063dd1f38e527196bfb6640a891b79fefbb63e672e83fa` *(động)* |

### 2.2. Chi tiết đường dẫn Phụ lục A, chuỗi chuyển hướng, ảnh chụp HTML và đường dẫn PDF gốc

| Mã | Đường dẫn cố định tại Phụ lục A (`APPROVED_SOURCE_URLS`) | Chuỗi HTTP & ảnh chụp HTML (nếu URL trả HTML) | Đường dẫn PDF gốc bất biến (khớp SHA-256 ở Bảng 2.1) |
|---|---|---|---|
| **`P`** | https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf | `301 → 302 → 200` (`text/html`, `148,079 B`) → https://congbao.chinhphu.vn/van-ban/luat-so-91-2025-qh15-45578/57730.htm · HTML SHA-256 (động): `a5bc08fca73bde06f9634574f9385d567fea7a77d1869c4dc91551a42f044b4d` | https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45578/57730-1-2025971-97291-2025-qh15.pdf |
| **`G`** | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`M`** | https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`D`** | https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`H`** | https://congbao.chinhphu.vn/tai-ve-van-ban-so-165-2025-nd-cp-45395-57375 | `301 → 302 → 200` (`text/html`, `149,311 B`) → https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-165-2025-nd-cp-45395/57375.htm · HTML SHA-256 (động): `0fe01c13599f62bc8526cf7cffa7233d1632d03529c7459414f044ff12447d9b` | https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45395/57375-1-2025909-910165-2025-nd-cp.pdf |
| **`Q`** | https://congbao.chinhphu.vn/tai-ve-van-ban-so-20-2025-qd-ttg-45396-57377?format=pdf | `301 → 302 → 200` (`text/html`, `148,975 B`) → https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-20-2025-qd-ttg-45396/57377.htm · HTML SHA-256 (động): `ecddda283b13c278a6ba2fc1d135afa7f375a5db5fadd276843afe944a75596b` | https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/7/45396/57377-1-2025909-91020-2025-qd-ttg.pdf |
| **`N`** | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`K`** | https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm | `200` (`text/html`, `149,162 B`) · HTML SHA-256 (động): `39b393995dc2e61946047a3e0d611554dc15523f22510c5575e6323748375897` | https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470335-1787890927_v1_1788486330_signed.pdf |
| **`A`** | https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`R`** | https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm | `200` (`text/html`, `148,735 B`) · HTML SHA-256 (động): `ceeffbd6e2e6ee74f93c60a5eb610c2c85378a631b986f2d39aa877ddc4a913b` | https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470334-1787890920_v1_1788486318_signed.pdf |
| **`V`** | https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm | `200` (`text/html`, `149,460 B`) · HTML SHA-256 (động): `f6661f3449f68254da64fe8420b07d093b285c8ea91782d20062b0b68a166872` | https://congbaocdn.chinhphu.vn/180507251028987904/2026/9/4/470339-1787824085_v1_1788483945_signed.pdf |
| **`W`** | https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/2/470550-1790818796_v1_1790903052_signed.pdf | `200` (`application/pdf`, trực tiếp, không chuyển hướng) | Trùng URL Phụ lục A |
| **`I`** | https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160 | `200` (`text/html`, `85,395 B`, tĩnh tại thời điểm kiểm) · HTML SHA-256: `a99d2c692f44f11e08e1f0dba66acf036b55ca7ccf9ddda563cc0c4e4ab1d197` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/4/142-2026-ndcp.signed.pdf |
| **`J`** | https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm | `200` (`text/html`, `148,927 B`) · HTML SHA-256 (động): `0548c12c1b6c6a74e764a55ed152027b9f13817d6321417c6519a851ec42a29a` | https://congbaocdn.chinhphu.vn/180507251028987904/2026/7/14/469951-1784024086_v1_1784024564_signed.pdf |
| **`Z`** | https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/quoc-hoi-thong-qua-luat-an-ninh-du-lieu-1795173003 | `200` (`text/html`, `339,546 B`, SSR động) · HTML SHA-256 ảnh chụp `14/12/2026`: `eba3c9d25bbe88d96b063dd1f38e527196bfb6640a891b79fefbb63e672e83fa` | Chưa có PDF toàn văn chính thức của Luật `39/2026/QH16` trên trang này |

---

## 3. Đường dẫn tra cứu bổ sung tại Phụ lục A (dòng 656, không tăng số lượng 15 nguồn)

Các liên kết dưới đây chỉ dùng để đối chiếu chéo bản ký số trên `vanban.chinhphu.vn` (đã nằm trong `APPROVED_SUPPLEMENTARY_URLS` của [qa/validate-catalog.mjs](../../qa/validate-catalog.mjs)):

| Nguồn gốc | Đường dẫn tra cứu bổ sung (`vanban.chinhphu.vn`) | HTTP & HTML SHA-256 | Đường dẫn PDF đính kèm & SHA-256 | Ghi chú đối chiếu |
|---|---|---|---|---|
| **`P`** | https://vanban.chinhphu.vn/?docid=214590&pageid=27160 | `200` · `84,222 B` · `904b40011755545774f463fbf6f1df1a399248bfe2dc7286ce3c74224e41c04e` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/91qh.signed.pdf (`1,113,153 B`, 23 trang, scan) · `c3b87f994cedcedb69d38c590dcca2bb7700aab65e518a2a3a5ffbf22048b9ee` | Bản ký số scan đối chiếu bản Công báo của `P`. |
| **`G`** | https://vanban.chinhphu.vn/?docid=216387&pageid=27160 | `200` · `85,198 B` · `dff87bd19398468e76685d60be1cb24df7a3c7bf42f2075351e923df60ab18fd` | Trùng tuyệt đối URL và SHA-256 của nguồn chính **`G`** (`5b36a060...`) | Cùng tệp `356-nd.signed.pdf`. |
| **`M`** | https://vanban.chinhphu.vn/?classid=0&docid=220055&pageid=27160 | `200` · `86,306 B` · `185938e703d948d831b20f3532a9d5ed4eea8d627520cb8a07880c172078af33` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/10/392_2026_nd-cp_20102026-signed.signed.pdf (`20,033,783 B`, 48 trang, scan) · `424e68b594d35c87f9c3202411285d58b76c898de446e0932ccc4ea57707bf75` | Bản ký số scan đối chiếu bản Công báo của `M`. |
| **`D` *(gốc)*** | https://vanban.chinhphu.vn/?docid=212488&pageid=27160 | `200` · `83,925 B` · `58ddad9ea1b65024c5cd192612980b14e5ce7f915e46899cc78fecf7e9107b51` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/luat60.pdf (`373,063 B`, 23 trang, CB `1523+1524` ngày `29/12/2024`) · `d77fc7c76798697a4ee95c2e72d2c942d473f3a32947d752e51de398237af446` | Luật `60/2024/QH15` bản gốc chưa hợp nhất sửa đổi bởi Luật `116/2025/QH15` (chỉ dùng đối chiếu lịch sử; bản áp dụng chính là `42/VBHN-VPQH` ở nguồn **`D`**). |
| **`N`** | https://vanban.chinhphu.vn/?classid=1&docid=216499&pageid=27160 | `200` · `84,298 B` · `71486ea812876a734c0a610e56732ba8d86ea8cf9c31c941ec44c5896ed88673` | Trùng tuyệt đối URL và SHA-256 của nguồn chính **`N`** (`eded93a3...`) | Cùng tệp `luat116-2025.pdf`. |
| **`K`** | https://vanban.chinhphu.vn/?docid=219244&pageid=27160&typegroupid=4 | `200` · `85,402 B` · `1396f523938625438e20eaeb7549f88888b8b51ba36af475dbfe702e9bcad2db` | https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/8/333_2026_nd-cp_19082026-signed.signed.pdf (`17,360,838 B`, 39 trang, scan) · `59c61cc5086cf8eb10f58f036fb7f00d67030f67ae5a1d1d074f18b4f3bea60e` | Bản ký số scan đối chiếu bản Công báo của `K`. |

---

## 4. Quy trình tái kiểm tra nhanh cho đợt rà soát định kỳ và cổng `LAW03`

Trước mỗi lần duyệt phát hành (tối thiểu hằng tuần theo [SPEC §8](../SPEC-Tuan-thu-so.md#L542) và trước các mốc chuyển tiếp `01/01/2027`, `01/03/2027`, `01/07/2027`), người rà pháp lý hoặc CI nội bộ có thể đối chiếu lại toàn bộ 14 tệp PDF gốc bằng lệnh chuẩn không cần cài gói ngoài:

```sh
curl -sSL "<PDF_URL>" | shasum -a 256
```

Nếu bất kỳ tệp PDF gốc nào đổi SHA-256 (ví dụ do đính chính Công báo hoặc cập nhật văn bản hợp nhất mới), hoặc khi toàn văn chính thức của Luật An ninh dữ liệu `39/2026/QH16` (`Z`) được công bố trên Công báo / Cổng TTĐT Chính phủ, phải mở một đợt rà soát mới, cập nhật hồ sơ này và cập nhật lại toàn bộ các dòng bị ảnh hưởng trong [data/legal-review.csv](../../data/legal-review.csv) trước khi ký duyệt phát hành.
