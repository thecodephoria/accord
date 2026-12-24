# LAW02 · Biên bản rà soát pháp lý nhánh bản 1.2 và mở rộng chủ thể / giai đoạn bản 1.3

> **Trạng thái cuối (đồng bộ 24/12/2026):** Đây là biên bản lịch sử lập ngày 14/12/2026 cho gói `vn-2026.12.14-draft.4` (`schemaVersion=3`). Bản phát hành hiện hành `vn-2026.12.18` (`schemaVersion=4`, `manifestVersion=4`, `state=approved`, `reviewed=true`) đã được Công ty TNHH Luật Tân Sơn phê duyệt `118/118` dòng `data/legal-review.csv` ngày `2026-12-16` (gồm `reviewer`, `releaseSha256`), và các phiếu `CR-01`–`CR-10`/`LAW01-F01`–`F03` đã được xử lý hoặc ghi nhận trong gói phê duyệt. Các trạng thái `pending`/`chờ duyệt` bên dưới phản ánh thời điểm lập biên bản; xem [SPEC 1.4](../SPEC-Tuan-thu-so.md) và [README](../../README.md) cho trạng thái hiện hành.

**Ngày rà soát:** 14/12/2026 · **Commit cơ sở:** `1266e14` (`main`)  
**Gói đối chiếu:** `vn-2026.12.14-draft.4` (`schemaVersion=3`, `manifestVersion=3`, `guidance` v2)  
**Tài liệu đầu vào:** [ADR-001](../adr/ADR-001.md) · [ADR-002](../adr/ADR-002.md) · [PRD 1.3](../PRD-Tuan-thu-so.md) · [SPEC 1.3](../SPEC-Tuan-thu-so.md) · [fixtures/Bao-cao-mau.pdf](../../fixtures/Bao-cao-mau.pdf) (bản 1.2)  
**Tệp sổ nguồn đồng bộ:** [data/legal-review.csv](../../data/legal-review.csv) (118 dòng khóa theo `(ruleId, source, pin)`)

> **Cổng phê duyệt con người (Human Gate):** Toàn bộ 118 dòng trong [data/legal-review.csv](../../data/legal-review.csv) giữ nguyên `approvalStatus=pending` (để trống `reviewer`, `reviewedDate`, `releaseSha256`). Biên bản này ghi nhận kết quả đối chiếu trực tiếp với nguyên văn 14 văn bản quy phạm pháp luật hiện hành từ Công báo và Cổng TTĐT Chính phủ, cùng 10 phiếu yêu cầu hiệu chỉnh/quyết định (`CR-01` đến `CR-10`) để Luật sư / Chủ nội dung pháp lý thẩm định, chốt phương án trước mốc `M5` và ký chuyển `state=approved` tại `LAW03` (`M6`).

---

## 1. Tóm tắt điều hành và tổng hợp 118 dòng

### 1.1. Kết quả kiểm chứng nguồn gốc

1. **14/14 văn bản hiệu lực hiện hành (`D, H, Q, P, G, M, N, K, R, V, W, A, I, J`)** tại Phụ lục A của [SPEC 1.3](../SPEC-Tuan-thu-so.md#L634-L656) đã được tải và đối chiếu trực tiếp từ bản ký ban hành / bản Công báo chính thức (`congbao.chinhphu.vn`, `congbaocdn.chinhphu.vn`, `datafiles.chinhphu.vn`, `vanban.chinhphu.vn`). Nguồn chờ hiệu lực `Z` (Luật An ninh dữ liệu 39/2026/QH16) đã kiểm tra liên kết công bố của Bộ Công an (`mps.gov.vn`), giữ trạng thái chờ toàn văn chính thức trước `01/07/2027`.
2. **100% ngày hiệu lực (14/14)** và **100% số hiệu Điều được trích dẫn (117/117 liên kết hiệu lực)** khớp với văn bản gốc (0 điều khoản ảo hoặc sai số hiệu Điều).
3. **Bản chất các phát hiện trong `LAW02`:**
   - **Khung logic cốt lõi bản 1.2 và mở rộng chủ thể/giai đoạn bản 1.3 (`L11–L18`) có căn cứ vững chắc trong văn bản gốc:** tách `CL04` với `CL05–CL07`, tách `AI08`, tách `CN10`, tách `N07/N08` của `AN05`, miễn có điều kiện `HOUSEHOLD` theo khoản 3 Điều 38 Luật 91 & Điều 41 NĐ 356, không tự miễn `INDIV`, không miễn `XB01`, ẩn `X04` với `HOUSEHOLD`/`INDIV`, định tuyến `AN07` & `HT03` sang `REVIEW`, phạm vi `VENDOR`/`DEPLOY` cá nhân theo Điều 3 Luật 134, và quy tắc tắt `sanctionRefs` khi `S04 ≠ LIVE`.
   - **Phát hiện 4 vấn đề pháp lý trọng yếu (`CR-01` đến `CR-04`)** và **6 điểm hiệu chỉnh câu chữ / biểu mẫu / công bố giới hạn (`CR-05` đến `CR-10`)** trực tiếp từ nguyên văn luật cần chốt trước mốc `M5` để bàn giao cho `DEV03`, `DATA01`, `WEB02`, `WEB03`:
     1. **`CR-01` (Cao):** Điều 9 khoản 1 + Điều 6 khoản 2 NĐ 363/2026/NĐ-CP (`W`) chỉ phạt tiền hành vi không phân loại dữ liệu đối với **cơ quan, tổ chức theo khoản 2 Điều 2**, không quy định mức phạt Điều 9 cho cá nhân (khoản 1) hay hộ kinh doanh (khoản 3) — cần chốt cách xử lý ánh xạ `DL01 → W` ở `T102` (`S03=INDIV, S04=LIVE`).
     2. **`CR-02` (Cao):** Phụ lục NĐ 356/2025/NĐ-CP (`G`) và NĐ 392/2026/NĐ-CP (`M`) Điều 43–45 quy định rõ cặp mẫu **tổ chức (`01a, 02a, 03a`)** và **cá nhân (`01b, 02b, 03b`)** — trong khi SPEC 1.3 mới chỉ ghi `01a, 02a`, khiến cá nhân ở `T101`/`T102` bị dẫn tới mẫu tổ chức `01a`.
     3. **`CR-03` (Cao):** Ánh xạ chế tài `CN05 → V` thiếu **điểm e khoản 1** (đồng ý từng mục đích) và **điểm b khoản 2** (coi im lặng là đồng ý) Điều 43 NĐ 330/2026/NĐ-CP; `CN06 → V` thiếu **điểm g khoản 1** (không lưu nhật ký/chứng minh đồng ý); cả 4 mục `V` cần ghi chú mức phạt 1/2 cho cá nhân & hộ kinh doanh theo Điều 2 khoản 3 và Điều 7 khoản 1.
     4. **`CR-04` (Cao):** Giao thoa câu chữ giữa Điều 38 khoản 2–3 Luật 91 (miễn toàn bộ Điều 22) và Điều 20 khoản 3 Luật 91 (hồ sơ chuyển xuyên biên giới cập nhật theo Điều 22, trong khi Điều 20 không được miễn) khiến `HS05` trả `EXEMPT` ở `T39` và với hộ kinh doanh đã gửi hồ sơ chuyển (`X06=SENT`) có thay đổi (`X07=Y`).

### 1.2. Thống kê 118 dòng trong `data/legal-review.csv`

Do kho tại commit `1266e14` chưa khởi tạo `data/legal-review.csv` (phụ thuộc từ `LAW01`), task `LAW02` đã khởi tạo đầy đủ khung 118 dòng đúng hợp đồng `SPEC §1, §5, Phụ lục D` và cập nhật kết quả rà soát nguyên văn cho toàn bộ nhánh `LAW02`, đồng thời giữ riêng 9 dòng cụm giao thoa `DL06, DL07, AN03` ở trạng thái `pending_law01` để không lấn vùng bàn giao `LAW01`.

| Phân loại | Số dòng | Chi tiết |
|---|---:|---|
| **Tổng số dòng dữ liệu** | **118** | 112 liên kết tiêu chí (49 tiêu chí Phụ lục D) + 5 liên kết chế tài (`V, W`) + 1 dòng theo dõi `Z` |
| Phân theo cấu hình | 102 `core` · 15 `full` · 1 `scheduled` | `core` gồm 97 dòng tiêu chí (44 mã) + 5 chế tài; `full` thêm 15 dòng (`AI03–AI07`) |
| `law02Verdict = verified_pass` | **75** | Đối chiếu nguyên văn khớp hoàn toàn với SPEC 1.3 |
| `law02Verdict = pass_with_note` | **12** | Căn cứ và logic cốt lõi đạt, có ghi chú giới hạn phạm vi hoặc lưu ý diễn giải |
| `law02Verdict = change_requested` | **21** | Có yêu cầu chỉnh sửa cụ thể (`CR-01`–`CR-08`) trước mốc `M5` |
| `law02Verdict = pending_law01` | **9** | Cụm giao thoa `DL06` (3), `DL07` (4), `AN03` (2) chờ `LAW01` lập biên bản sâu & `sources-sha256.md` |
| `law02Verdict = pending_z_text` | **1** | Dòng `Z_SCHEDULE` chờ toàn văn Luật An ninh dữ liệu 39/2026/QH16 trước `01/07/2027` |
| `approvalStatus = pending` | **118 / 118** | 100% chờ Luật sư / Chủ nội dung pháp lý thẩm định và ký duyệt gắn SHA-256 ở `LAW03` |

---

## 2. Phần I · Rà soát chuyên sâu các nhánh bổ sung bản 1.2

### 2.1. `CN10` · Bảo vệ dữ liệu cá nhân nhạy cảm khi chuyển giao (`G` Điều 7 khoản 1–2, `P` Điều 17)

- **Nguyên văn đã đối chiếu:**
  - **Luật 91 (`P`) Điều 17 khoản 1:** Quy định 06 trường hợp chuyển giao DLCN hợp pháp (có đồng ý `a`, chia sẻ giữa các bộ phận trong cùng cơ quan/tổ chức `b`, chia tách/sáp nhập/tổ chức lại `c`, bên kiểm soát chuyển cho bên xử lý/bên thứ ba `d`, theo yêu cầu cơ quan nhà nước `đ`, trường hợp không cần đồng ý tại khoản 1 Điều 19 `e`). Khoản 2 khẳng định các trường hợp tại khoản 1 (có thu phí hoặc không) không phải mua bán DLCN.
  - **NĐ 356 (`G`) Điều 7 khoản 1:** *"Tổ chức, cá nhân chuyển giao dữ liệu cá nhân theo điểm a, điểm c, điểm d khoản 1 Điều 17 của Luật Bảo vệ dữ liệu cá nhân phải xác lập thỏa thuận về việc chuyển giao dữ liệu cá nhân với bên nhận dữ liệu cá nhân"* gồm 07 nội dung bắt buộc (điểm `a–g`).
  - **NĐ 356 (`G`) Điều 7 khoản 2:** *"Việc chuyển giao dữ liệu cá nhân nhạy cảm phải có biện pháp bảo mật vật lý đối với thiết bị lưu trữ và truyền tải, biện pháp mã hóa, ẩn danh dữ liệu cá nhân và các biện pháp bảo mật khác trong quá trình chuyển giao."*
  - **NĐ 356 (`G`) Điều 7 khoản 6:** *"Cơ quan, tổ chức, cá nhân thực hiện cung cấp dữ liệu cá nhân theo khoản 2 Điều 15 của Luật Bảo vệ dữ liệu cá nhân dựa trên từng yêu cầu cụ thể của chủ thể dữ liệu thì không được coi là chuyển giao dữ liệu và không phải thực hiện theo quy định tại Điều này."*
- **Kết luận rà soát:**
  1. Biểu thức `scope = (sensitive ∧ P13 ∈ {Y, CHECK})`, `review = (P13=CHECK)`, `check = (P14=Y)` và câu chữ `P14` **khớp nguyên văn khoản 2 Điều 7 NĐ 356**. Áp dụng đầy đủ cho `ORG`, `HOUSEHOLD` và `INDIV` ("Tổ chức, cá nhân").
  2. Tách bạch hoàn toàn khỏi chuyển xuyên biên giới (`XB01` — định lý `L14`, phản ví dụ `T82`, `T83`, `T87`, `T98`) là chính xác: chuyển giao trong nước vẫn kích hoạt `CN10` (`T82`), còn lưu cloud có ngoại lệ `employeeOnly` (`XB01=EXEMPT`) vẫn phải rà phạm vi Điều 7 (`T98`).
  3. **Phần chưa mô hình hóa cần công bố và bổ sung gợi ý (`CR-07`):** `P14` chỉ kiểm tra nhóm biện pháp bảo mật của khoản 2, **chưa kiểm tra tự động thỏa thuận chuyển giao 07 nội dung tại khoản 1**, quy định chuyển giao có thu phí tại khoản 3 và kiểm soát chia sẻ nội bộ tại khoản 4. Đồng thời nên bổ sung ngoại lệ **khoản 6 Điều 7** vào phần gợi ý của câu `P13` để người dùng không nhầm việc cung cấp dữ liệu theo yêu cầu riêng của chính chủ thể dữ liệu thành chuyển giao.

### 2.2. `CL04–CL07` · Hợp đồng và bảo vệ dữ liệu trên điện toán đám mây (`G` Điều 12 khoản 1, 2, 4; `P` Điều 30 khoản 3)

- **Nguyên văn đã đối chiếu:**
  - **NĐ 356 (`G`) Điều 12 khoản 1 & khoản 4 (`CL01–CL03`):** Khoản 1 áp cho *"Các cơ quan, tổ chức, cá nhân có liên quan"* phải áp dụng biện pháp kỹ thuật và tổ chức ngăn truy cập trái phép. Khoản 4 yêu cầu *"Dữ liệu cá nhân trên điện toán đám mây phải được mã hóa ở trạng thái nghỉ và truyền, kèm theo phân quyền truy cập nghiêm ngặt"*.
  - **NĐ 356 (`G`) Điều 12 khoản 2 (`CL04–CL07`):** Áp cho *"Các tổ chức, cá nhân ký kết hợp đồng có liên quan tới xử lý dữ liệu cá nhân với các tổ chức cung cấp dịch vụ điện toán đám mây"*:
    - **Điểm a (tách 3 tiêu chí độc lập):** (1) *"Nêu rõ trong nội dung hợp đồng về việc chấp hành quy định của pháp luật Việt Nam về bảo vệ dữ liệu cá nhân"* (`CL05` / `C07`); (2) *"cung cấp thông tin về bộ phận, nhân sự bảo vệ dữ liệu cá nhân"* (`CL06` / `C08`); (3) *"chấp hành quy định về thủ tục hành chính liên quan tới bảo vệ dữ liệu cá nhân theo quy định của pháp luật"* (`CL07` / `C09`).
    - **Điểm b–c (`CL04` / `C06`):** (b) xác định rõ luồng xử lý DLCN, vai trò và trách nhiệm các bên; (c) yêu cầu biện pháp bảo mật, kỹ thuật, tổ chức nêu rõ trong hợp đồng.
    - **Điểm d, đ, e, g (ngoài phạm vi đánh giá trọn vẹn):** (d) thông báo ngay lập tức thay đổi có thể ảnh hưởng DLCN; (đ) tuân thủ thời hạn xử lý, yêu cầu xóa/hủy; (e) bảo đảm thực hiện quyền chủ thể DLCN; (g) biện pháp kỹ thuật bảo đảm phân cấp quyền truy cập hợp lý (`CL03` chỉ bao phủ một phần thực thi kỹ thuật).
    - **Khoản 3 (ngoài phạm vi bên thuê cloud):** Nghĩa vụ riêng của **tổ chức cung cấp dịch vụ điện toán đám mây** (gồm đánh giá tuân thủ định kỳ 01 năm/lần tại điểm d khoản 3).
- **Kết luận rà soát:**
  1. Việc tách `CL04` (điểm b–c) khỏi `CL05`, `CL06`, `CL07` (3 vế của điểm a) là **hoàn toàn chính xác theo câu chữ luật** (khớp định lý `L12` và các phản ví dụ `T69–T74`, `T100`).
  2. Việc công bố rõ các điểm **d, đ, e, g** khoản 2 và **khoản 3** chưa được đánh giá trọn vẹn là bắt buộc và đã có trong `SPEC §4`, `Phụ lục D` và `fixtures/Bao-cao-mau.pdf` trang 4.
  3. Mở rộng cho `S03=HOUSEHOLD` và `S03=INDIV` (bao gồm chấp nhận ToS/DPA điện tử tại `C05`) là phù hợp vì khoản 2 Điều 12 dùng *"Các tổ chức, cá nhân ký kết hợp đồng"*.
  4. **Lưu ý cần hiệu chỉnh câu chữ ở `CL06` / `C08` (`CR-07`):** Điểm a khoản 2 Điều 12 không có ngoại lệ dẫn chiếu sang Điều 38 Luật 91, nên giữ `CL06` độc lập với `HS04=EXEMPT` (`T100`) hoặc `S03=INDIV` (`T101`) là thận trọng pháp lý. Tuy nhiên, cá nhân hoặc hộ kinh doanh được miễn theo Điều 38(3) không có "bộ phận, nhân sự BVDLCN" theo Điều 33(2); vì vậy cần bổ sung hướng dẫn thực hành tại `C08`/`CL06` nêu rõ: khi thuộc diện miễn `HS04` hoặc là cá nhân, rà việc ghi nhận thông tin liên hệ của người chịu trách nhiệm bảo vệ dữ liệu trong tài khoản/DPA (hoặc xác minh riêng phạm vi điểm a), tránh gây hiểu nhầm rằng phải tuyển DPO đủ chuẩn Điều 13 NĐ 356 mới đạt `CL06`.

### 2.3. `AI08` · Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân (`G` Điều 10 khoản 5 điểm đ)

- **Nguyên văn đã đối chiếu:**
  - **NĐ 356 (`G`) Điều 10 khoản 5:** *"Các tổ chức, cá nhân áp dụng các biện pháp bảo vệ dữ liệu cá nhân trong hệ thống trí tuệ nhân tạo, vũ trụ ảo, gồm: ... đ) Thực hiện đánh giá tuân thủ các quy định về bảo vệ dữ liệu cá nhân định kỳ 01 năm/lần."*
- **Kết luận rà soát:**
  1. **Đạt nguyên văn** cho cả 3 chủ thể (`ORG`, `HOUSEHOLD`, `INDIV`) vì khoản 5 ghi rõ *"Các tổ chức, cá nhân"*.
  2. Tách biệt đúng khỏi `AI01` (phân loại rủi ro xử lý DLCN theo `P` Điều 30 khoản 4 & `G` Điều 10 khoản 2), khỏi `AI03–AI07` (Luật Trí tuệ nhân tạo 134) và khỏi `HS04` (miễn trừ Điều 38 Luật 91 không áp cho Điều 10 NĐ 356 — khớp `T75–T81`, `T100`, `L11`).
  3. Quy tắc `S04=PRE_BETA` (ẩn `A13–A14`, trả `REVIEW` kèm biến thể đặt lịch từ ngày mở beta) và `A13=FIRST/CHECK → REVIEW`, `A13=DUE ∧ A14=N → GAP` (lập lịch chưa thay thế kết quả đánh giá) là chặt chẽ và khớp `L11`, `L18`.
  4. **Phần chưa mô hình hóa đã ghi nhận trong `data/legal-review.csv`:** Các điểm **a, b, c, d khoản 5** (tiêu chuẩn an ninh mạng/độ tin cậy thuật toán, cơ chế giám sát hai chiều, cảnh báo sớm, ngăn chặn lợi dụng xâm phạm ANQG) và **khoản 6 Điều 10** (quyền chỉnh sửa, ẩn danh, xóa hồ sơ nhận dạng kể cả khi nền tảng lưu trữ lịch sử hành vi) chưa có tiêu chí tự động riêng.

### 2.4. `AN05` · Nhật ký hệ thống phục vụ điều tra, xử lý vi phạm (`N` Điều 25 khoản 2 điểm b, Điều 41 khoản 7; `K` Điều 20 khoản 3)

- **Nguyên văn đã đối chiếu:**
  - **Luật 116 (`N`) Điều 25 khoản 2:** *"Doanh nghiệp trong nước và nước ngoài khi cung cấp dịch vụ trên mạng viễn thông, mạng Internet, các dịch vụ gia tăng trên không gian mạng tại Việt Nam có trách nhiệm sau đây: ... b) Ngăn chặn việc chia sẻ thông tin, xóa bỏ thông tin, gỡ bỏ dịch vụ, ứng dụng có nội dung vi phạm quy định của Luật này chậm nhất là 24 giờ kể từ thời điểm có yêu cầu của lực lượng chuyên trách bảo vệ an ninh mạng thuộc Bộ Công an và lưu nhật ký hệ thống để phục vụ xác minh, điều tra, xử lý hành vi vi phạm pháp luật về an ninh mạng trong thời gian theo quy định của pháp luật; trường hợp khẩn cấp đe dọa xâm hại an ninh quốc gia, yêu cầu ngăn chặn, xóa bỏ thông tin chậm nhất là 06 giờ;"*
  - **Luật 116 (`N`) Điều 41 khoản 7:** Khẳng định trách nhiệm của *"Doanh nghiệp cung cấp dịch vụ trên mạng viễn thông, mạng Internet, các dịch vụ gia tăng trên không gian mạng tại Việt Nam"* thực hiện Điều 41 và khoản 2, khoản 3 Điều 25.
  - **NĐ 333 (`K`) Điều 20 khoản 3:** *"Nhật ký hệ thống để phục vụ điều tra, xử lý hành vi vi phạm pháp luật về an ninh mạng được quy định tại điểm b khoản 2 Điều 25 của Luật An ninh mạng được lưu trữ tối thiểu là 12 tháng."*
- **Kết luận rà soát:**
  1. **Đạt nguyên văn** cả chủ thể (`S03=ORG`), loại nhật ký thuộc diện và mốc **tối thiểu 12 tháng** (không lấy từ ví dụ ABC). Tách cấu hình `N07` với lịch sử kiểm tra được `N08` (`EARLY → REVIEW`, `PRE_BETA` ẩn `N08` và trả `REVIEW` nếu `N07=Y`, `GAP` nếu `N07=N`) là hoàn toàn chính xác (`L13`, `L18`, `T88–T92`, `T113–T114`).
  2. **Phần chưa mô hình hóa cần công bố (`CR-10`):** Cùng điểm b khoản 2 Điều 25 còn có nghĩa vụ ngăn chặn/xóa bỏ/gỡ bỏ trong **24 giờ (06 giờ khẩn cấp)**, ngoài phạm vi lưu nhật ký của `AN05` (và điểm a khoản 2 có nghĩa vụ xác thực tài khoản và cung cấp thông tin trong 24 giờ / 03 giờ).

---

## 3. Phần II · Rà soát chuyên sâu toàn bộ mở rộng bản 1.3 (ADR-002)

### 3.1. Hộ kinh doanh (`S03=HOUSEHOLD`)

- **Đối chiếu nguyên văn miễn trừ có điều kiện:**
  - **Luật 91 (`P`) Điều 38 khoản 3:** *"Hộ kinh doanh, doanh nghiệp siêu nhỏ không phải thực hiện quy định tại Điều 21, Điều 22 và khoản 2 Điều 33 của Luật này, trừ hộ kinh doanh, doanh nghiệp siêu nhỏ kinh doanh dịch vụ xử lý dữ liệu cá nhân, trực tiếp xử lý dữ liệu cá nhân nhạy cảm hoặc xử lý dữ liệu cá nhân của số lượng lớn chủ thể dữ liệu cá nhân."*
  - **NĐ 356 (`G`) Điều 41 khoản 2:** Cụ thể hóa ngưỡng *"số lượng lớn"* là *"kể từ thời điểm có quy mô đạt từ 100 nghìn chủ thể dữ liệu cá nhân trở lên dựa trên kết quả tích lũy tổng lượng dữ liệu cá nhân đã xử lý."* Khác khoản 1 (doanh nghiệp nhỏ/khởi nghiệp chọn miễn trong 05 năm), hộ kinh doanh và doanh nghiệp siêu nhỏ được miễn trực tiếp không cần lựa chọn `E05` và không giới hạn mốc 05 năm.
  - **NĐ 356 (`G`) Điều 4 khoản 1 điểm l:** *"Dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ viễn thông, mạng xã hội, dịch vụ truyền thông trực tuyến và các dịch vụ khác trên không gian mạng"* là **dữ liệu cá nhân nhạy cảm** → xác nhận tuyệt đối cảnh báo cho nhóm vibe coding bật sẵn công cụ analytics/session replay làm phát sinh `P03=Y` / `E03=Y`, mất miễn trừ Điều 38 khoản 3 (`T104`) và chặn mâu thuẫn `V1` (`T108`).
- **Xác nhận không miễn `XB01` và ẩn `X04` (`employeeOnly=F`):**
  - Điều 38 khoản 3 chỉ liệt kê `Điều 21, Điều 22, khoản 2 Điều 33` — **không miễn Điều 20 (`XB01`)**. Ca `T103` (`HS02=EXEMPT, HS04=EXEMPT, XB01=GAP`) đạt chuẩn tuyệt đối (`L6`, `L17`).
  - **Luật 91 (`P`) Điều 20 khoản 6 điểm b:** *"Cơ quan, tổ chức lưu trữ dữ liệu cá nhân của người lao động thuộc cơ quan, tổ chức đó trên dịch vụ điện toán đám mây."* Câu chữ luật chỉ dùng **"Cơ quan, tổ chức"** (không có "hộ kinh doanh"). Do đó ẩn `X04` (`employeeOnly = cloud ∧ isOrg ∧ X04=Y`) và chuyển hộ kinh doanh muốn đối chiếu điểm b sang `X05=Y` (`T119` → `XB01=REVIEW`) là chuẩn xác.
- **Ba điểm cần xử lý / bổ sung (`CR-02`, `CR-04`, `CR-07`):**
  1. **Giao thoa `HS05` (`CR-04`):** Dù Điều 38 khoản 2–3 ghi miễn toàn bộ Điều 22, khoản 3 Điều 20 lại dẫn chiếu việc cập nhật hồ sơ **chuyển xuyên biên giới** sang Điều 22. Hiện `HS05` dùng `exempt=relief` khiến hộ kinh doanh hoặc doanh nghiệp nhỏ/siêu nhỏ đã gửi hồ sơ chuyển (`X06=SENT`) và đổi nhà cung cấp cloud/AI (`X07=Y`) nhận `HS05=EXEMPT` (`T39`). Cần Chủ nội dung pháp lý quyết định giữa giữ `EXEMPT` kèm cảnh báo mạnh hoặc tách riêng nhánh cập nhật `XB01`.
  2. **Biểu mẫu nộp hồ sơ (`CR-02`):** Khi hộ kinh doanh mất miễn trừ (`T104–T106`) hoặc nộp `XB01` (`T103`), cần nhắc đối chiếu giữa `Mẫu 01a/02a/03a` (tổ chức) và `Mẫu 01b/02b/03b` (cá nhân) vì hộ kinh doanh không có tư cách pháp nhân.
  3. **Kinh doanh dịch vụ xử lý DLCN (`CR-07`):** Khi hộ kinh doanh chọn `E02=Y` (`T106`), cần lưu ý tại `HS01` rằng **Điều 22 khoản 1 NĐ 356** yêu cầu tổ chức kinh doanh dịch vụ xử lý DLCN phải *"Là tổ chức, doanh nghiệp được thành lập và hoạt động theo pháp luật Việt Nam"*.

### 3.2. Cá nhân / nhóm nhỏ chưa lập pháp nhân (`S03=INDIV`)

- **Xác nhận phạm vi áp dụng đầy đủ cho `DL01–DL07`, `CN01–CN10`, `CL01–CL07`, `AI01–AI08`, `XB01`:**
  - **Luật Dữ liệu (`D`)** Điều 2, Điều 3 khoản 13–14, Điều 13 khoản 2, Điều 15 khoản 4, Điều 23, Điều 25–26: áp dụng trực tiếp cho **cá nhân** giữ vai trò chủ sở hữu / chủ quản dữ liệu.
  - **Luật 91 (`P`)** Điều 1 khoản 2, Điều 2 khoản 7–10, Điều 9, 11, 17, 20, 30, 37; **NĐ 356 (`G`)** Điều 5–7, 10, 12, 17–19: áp dụng trực tiếp cho **cá nhân**. *(Ghi nhận tiểu tiết `CR-10`: `G` Điều 4 khoản 2 dùng cụm "cơ quan, tổ chức", nhưng giữ `CN02` cho cá nhân có cơ sở từ `P` Điều 37 khoản 1 điểm c và Điều 30 khoản 3.)*
- **Xác nhận không tự cấp `EXEMPT` và đánh giá định tuyến `HS02`, `HS04` → `REVIEW`:**
  - `P` Điều 38 khoản 3 chỉ liệt kê *"Hộ kinh doanh, doanh nghiệp siêu nhỏ"* — không có cá nhân hay nhóm tự phát chưa đăng ký → đặt `relief=F` và `employeeOnly=F` (ẩn `X04`) là **bắt buộc về pháp lý (`L17`)**.
  - **`HS04` (`REVIEW`):** Hoàn toàn chính xác vì `P` Điều 33 khoản 2 chỉ quy định *"Cơ quan, tổ chức"* phải chỉ định bộ phận/nhân sự BVDLCN (không quy định cho cá nhân).
  - **`HS02` (`REVIEW` — `CR-05` & `CR-02`):** Cần lưu ý tinh tế rằng khác với Điều 33 khoản 2, **Điều 21 khoản 1 Luật 91** áp cho *"Bên kiểm soát dữ liệu cá nhân, bên kiểm soát và xử lý dữ liệu cá nhân"* (bao gồm cá nhân theo Điều 2 khoản 7, 9), **Điều 44 khoản 1 NĐ 392** ghi rõ *"Cơ quan, tổ chức, cá nhân nộp hồ sơ... kèm theo Mẫu số 02a/02b"*, và Phụ lục NĐ 356 có hẳn **`Mẫu số 02b`** dành cho cá nhân! Do đó, quyết định sản phẩm đặt `HS02=REVIEW` cho `S03=INDIV` là an toàn để buộc rà tư cách người đứng tên nhóm nhỏ và nhu cầu đăng ký hộ kinh doanh/doanh nghiệp, **nhưng câu chữ biến thể `HS02 (REVIEW, {S03: INDIV})` phải khẳng định rõ cá nhân KHÔNG được miễn Điều 21** và nêu cụ thể `Mẫu số 10 + Mẫu số 02b` (xem `CR-02`, `CR-05`).
  - **Xác nhận `anyFile` dùng `¬isIndiv` (`T118`):** Đảm bảo cá nhân không chuyển xuyên biên giới cho `HS05=NA` thay vì `UNKNOWN` giả (do `E06` bị ẩn), trong khi cá nhân đã nộp hồ sơ chuyển (`X06=SENT`) có thay đổi (`X07=Y`) vẫn kích hoạt `HS05=REVIEW` (`T117`).

### 3.3. An ninh mạng & hệ thống thông tin cho cá nhân / hộ kinh doanh (`AN07`, `HT03`)

- **`AN07` (`N` Điều 25 khoản 2–3, Điều 41 khoản 2–3, 7; `K` Điều 19 khoản 1–2, Điều 20 khoản 1, 3):**
  - **Đạt nguyên văn 100%:** Toàn bộ nghĩa vụ ứng cứu, cảnh báo, lưu trữ dữ liệu tại Việt Nam và lưu nhật ký 12 tháng tại Điều 25 khoản 2–3, Điều 41 Luật 116 và Điều 19–20 NĐ 333 đều ghi chủ thể là **"doanh nghiệp"** (trong khi Điều 1 khoản 2 và Điều 25 khoản 1 Luật 116 vẫn áp cho cá nhân). Do đó ẩn `N02–N08`, đặt `AN01–AN06=NA` và kích hoạt `AN07=REVIEW` khi `S03 ∈ {HOUSEHOLD, INDIV}` và `N01=Y` (đồng thời `AN07=NA` khi `S03=ORG` theo `L16`, `L17`) là hoàn toàn chính xác.
- **`HT03` (`N` Điều 2 khoản 8, Điều 45 khoản 1; `R` Điều 2, Điều 3 khoản 5, Điều 25, Điều 31 khoản 1, Điều 39 khoản 1):**
  - **Phát hiện củng cố căn cứ kép từ văn bản gốc (`CR-06`):**
    1. Một mặt, `N` Điều 2 khoản 8 định nghĩa *"Chủ quản hệ thống thông tin là cơ quan, tổ chức, **cá nhân** có thẩm quyền quản lý trực tiếp đối với hệ thống thông tin"* và `R` Điều 2 ghi đối tượng áp dụng gồm *"cơ quan, tổ chức, **cá nhân** tham gia hoặc có liên quan"*.
    2. Mặt khác, **`R` Điều 3 khoản 5** định nghĩa *"Dịch vụ trực tuyến là dịch vụ do **doanh nghiệp hoặc cơ quan nhà nước** cung cấp trên môi trường mạng cho các tổ chức, cá nhân"* và **`R` Điều 31 khoản 1** gắn trách nhiệm chủ quản hệ thống thông tin với *"Người đứng đầu của **cơ quan, tổ chức** là chủ quản hệ thống thông tin"* (các Mẫu 07, 08 cũng dùng *"Thủ trưởng / Đại diện cơ quan, tổ chức"*).
    3. Chính độ vênh này chứng minh việc đặt `HT01–HT02=NA` và định tuyến `H01=Y` sang **`HT03=REVIEW`** (thay vì `GAP` hay `NA`) cho `HOUSEHOLD` và `INDIV` là lựa chọn pháp lý duy nhất an toàn. Đề xuất bổ sung căn cứ **`R` Điều 3 khoản 5** vào giải thích `HT03` và `H01` (`CR-06`).
  - **Cảnh báo mốc chuyển tiếp gần (`CR-06`):** `R` Điều 39 khoản 1 quy định hệ thống đang đầu tư/xây dựng trước `01/07/2026` phải hoàn thành thẩm định, phê duyệt cấp độ theo NĐ 85/2016 trong **06 tháng kể từ `01/07/2026` — tức mốc `01/01/2027`**, nằm ngay trong khoảng hiệu lực dự kiến `[2026-12-14, 2027-01-14)` của bản phát hành 1.3! Cần ghi chú mốc này vào `HT03` và rà lại trước `01/01/2027`.

### 3.4. Luật Trí tuệ nhân tạo (`A`, `I`, `J`) cho tổ chức, hộ kinh doanh và cá nhân

- **Nguyên văn đã đối chiếu:**
  - **Luật 134 (`A`) Điều 2:** Áp dụng đối với *"cơ quan, tổ chức, cá nhân Việt Nam và tổ chức, cá nhân nước ngoài tham gia vào hoạt động trí tuệ nhân tạo tại Việt Nam"*.
  - **Luật 134 (`A`) Điều 3 khoản 4 (`VENDOR`):** *"Nhà cung cấp là tổ chức, cá nhân đưa hệ thống trí tuệ nhân tạo ra thị trường hoặc đưa vào sử dụng dưới tên, thương hiệu hoặc nhãn hiệu của mình, không phụ thuộc hệ thống đó do họ tự phát triển hay được phát triển bởi bên thứ ba."* → **Khẳng định 100%** cá nhân / nhóm nhỏ vibe coding đóng gói ứng dụng AI chạy API LLM bên thứ ba dưới tên sản phẩm của mình thuộc vai trò `VENDOR` (`T101`, `T111`).
  - **Luật 134 (`A`) Điều 3 khoản 5 (`DEPLOY`):** *"Bên triển khai là tổ chức, cá nhân sử dụng hệ thống trí tuệ nhân tạo thuộc phạm vi kiểm soát của mình trong hoạt động nghề nghiệp, thương mại hoặc cung cấp dịch vụ; không bao gồm trường hợp sử dụng cho mục đích cá nhân, phi thương mại."* → **Khẳng định 100%** phạm vi `DEPLOY` và ngoại lệ cá nhân phi thương mại (`T112`, `S01=N`).
  - **NĐ 142 (`I`) Điều 6, 8, 9, 12, 13, 14, 46 & Phụ lục:**
    - Điều 6 khoản 2: Phân loại áp cho **hệ thống AI**, không áp cho mô hình đơn thuần trừ khi tích hợp thành thành phần hệ thống.
    - Điều 9 khoản 1 & 3: Quy định chi tiết tiêu chí rủi ro trung bình (người dùng không nhận biết chủ thể tương tác là AI/nội dung do AI tạo) và 05 trường hợp không xếp rủi ro trung bình (chỉnh sửa hình thức, hỗ trợ văn phòng rõ bối cảnh, nội bộ không phát hành ra công chúng, nghệ thuật/sáng tạo hư cấu, tối ưu kỹ thuật không tương tác trực tiếp).
    - **Điều 12 khoản 3 (rất quan trọng cho vibe coding):** Nhà cung cấp phát triển hệ thống AI dựa trên nền tảng, mô hình hoặc dịch vụ AI bên thứ ba **chỉ phải cung cấp thông tin kỹ thuật và dữ liệu trong phạm vi quyền tiếp cận và kiểm soát hợp pháp của mình**.
    - **Điều 12 khoản 7:** Được dùng **Hồ sơ ĐGTĐ xử lý DLCN** thay thế hoặc tích hợp làm thành phần của Hồ sơ phân loại rủi ro AI.
    - **Phụ lục NĐ 142** có các mẫu riêng cho cá nhân (`Mẫu AI01b`, `AI03b`, `AI05b`, ...), tái khẳng định đối tượng áp dụng là cá nhân.
  - **QĐ 33 (`J`) Điều 1–4 & Phụ lục:** Khớp toàn bộ mốc chuyển tiếp `01/03/2027` (các lĩnh vực khác và hệ thống mới vận hành trong 6 tháng từ `15/08/2026` tại khoản 3 Điều 4) và `01/09/2027` (y tế, giáo dục, tài chính).
- **Hiệu chỉnh đề xuất (`CR-08`):**
  1. Sửa câu chữ v1.2 sót lại: **`A11` title** (*"của doanh nghiệp"* → *"của bên triển khai"*), **`A08` help** (*"thay doanh nghiệp"* → *"thay nhà cung cấp"*).
  2. Bổ sung vào phần giới hạn công bố của `AI03–AI06`: **Điều 11 Luật 134** (trách nhiệm minh bạch khi tương tác trực tiếp với con người và gắn nhãn/dấu máy đọc cho âm thanh, hình ảnh, video AI) chưa được mô hình hóa tự động — cần người làm sản phẩm AI/chatbot rà riêng.
  3. Bổ sung gợi ý ngắn về `I` Điều 9, Điều 12 khoản 3 và Điều 12 khoản 7 vào `A08` / `AI03` / `AI04`.

### 3.5. Giai đoạn `S04=PRE_BETA`, kiểm toán 13 biến thể, nhãn PDF và quy tắc tắt chế tài (`V`, `W`)

#### a) Quy tắc tắt chế tài (`sanctionRefs=[]`) khi `S04=PRE_BETA` hoặc `S04=U` và rà soát `V`, `W` ở `LIVE`

- **Xác nhận quy tắc tắt ở `PRE_BETA` / `U` (`L9`, `L18`):** Cả NĐ 330/2026/NĐ-CP (`V` Điều 1–2, Điều 43, 55, 56) và NĐ 363/2026/NĐ-CP (`W` Điều 1–2, Điều 9) đều xử phạt **hành vi vi phạm hành chính đã thực hiện hoặc đang thực hiện** (ví dụ thu thập/xử lý không có đồng ý hợp lệ, bắt đầu xử lý/chuyển dữ liệu cá nhân mà không lập/gửi hồ sơ). Khi sản phẩm mới ở `PRE_BETA` (chưa xử lý dữ liệu người dùng thật) hoặc chưa xác định `S04=U`, việc giữ trạng thái `GAP` như danh sách việc phải hoàn tất trước ra mắt đồng thời **tắt tuyệt đối `sanctionRefs=[]` và ẩn khối tra cứu chế tài trên cả UI lẫn PDF** là chuẩn xác, tránh quy kết sai.
- **Ba phát hiện nghiêm trọng về chế tài ở trạng thái `S04=LIVE`:**
  1. **`DL01 → W` (`CR-01`):** Nguyên văn `W` **Điều 9 khoản 1** phạt 30–50 triệu đồng *"đối với **cơ quan, tổ chức quy định tại khoản 2 Điều 2 Nghị định này**"* và **Điều 6 khoản 2** xác nhận Điều 9 là mức phạt đối với tổ chức (loại trừ cá nhân khoản 1 và hộ kinh doanh khoản 3 Điều 2). Trong khi đó `T102` (`S03=INDIV, S04=LIVE`) hiện đưa `DL01` vào `sanctionRefs`. Cần Chủ nội dung pháp lý chốt Phương án A (giữ ánh xạ theo `L9`/`T102`, bổ sung pin `Điều 2 khoản 3, Điều 6 khoản 2` và cảnh báo rõ trong `guide`) hoặc Phương án B (thu hẹp `DL01 → W` chỉ áp cho `S03=ORG ∧ S04=LIVE`).
  2. **`CN05 → V` và `CN06 → V` (`CR-03`):**
     - `CN05 → V` hiện chỉ ghi `Điều 43 khoản 1 điểm b, c, đ`, bỏ sót **`khoản 1 điểm e`** (*không bảo đảm đồng ý với từng mục đích*) và **`khoản 2 điểm b`** (*thu thập, xử lý khi chủ thể im lặng/không phản hồi, coi im lặng là đồng ý*, khung phạt 50–70 triệu) — hai hành vi được hỏi trực tiếp tại `P09`.
     - `CN06 → V` hiện chỉ ghi `Điều 43 khoản 1 điểm d`, bỏ sót **`khoản 1 điểm g`** (*không ghi nhận, không lưu trữ nhật ký về sự đồng ý, không chứng minh được đã có sự đồng ý*) — khớp trực tiếp nhất với `P10`.
     - Cần bổ sung lưu ý tại cả 4 dòng `V` về **Điều 2 khoản 3 & Điều 7 khoản 1**: hộ kinh doanh và cá nhân áp mức phạt tiền bằng **1/2** mức phạt tổ chức tại Mục 6 Chương II (và khung phạt 1%–5% doanh thu tại Điều 56 khoản 3 chỉ áp cho tổ chức).
  3. **`HS02 → V` (`CR-10`):** Ghi nhận tiểu tiết câu chữ điểm a khoản 1 Điều 55 ghi *"tại trụ sở doanh nghiệp"*, trong khi điểm b và Điều 21 Luật 91 áp cho mọi chủ thể thuộc diện (kể cả hộ kinh doanh mất miễn trừ như `T104`).

#### b) Kiểm toán toàn bộ 13 biến thể lời khuyên (`SPEC §6`) và dự thảo câu chữ duyệt sẵn cho `DATA01` / `WEB02`

Kiểm tra tổ hợp xác nhận cả **13 biến thể đều đôi một loại trừ nhau** (không có bộ đáp án hợp lệ nào khớp ≥ 2 biến thể cùng lúc — thỏa `QA28`, `QA35`, `L15`). Dưới đây là kết quả duyệt từng biến thể và yêu cầu câu chữ cho `data/guidance.json` v2:

| # | Mã · Trạng thái | Điều kiện `when` | Đánh giá pháp lý | Yêu cầu câu chữ cho `action` / `completion` (`DATA01` / `WEB02`) |
|---:|---|---|---|---|
| 1 | `AI08` · `REVIEW` | `{S04: PRE_BETA}` | **Đạt** (`G` Đ10 k5 đ) | Nêu rõ chưa phát sinh kỳ đánh giá hằng năm do chưa mở cho người dùng thật; ghi nhận mốc ngày mở beta và đặt lịch đánh giá tuân thủ định kỳ 01 năm/lần kể từ ngày bắt đầu xử lý dữ liệu thật. |
| 2 | `AI08` · `REVIEW` | `{S04: LIVE, A13: FIRST}` | **Đạt** (`G` Đ10 k5 đ) | Giữ tinh thần mẫu T01: ghi căn cứ xác định chưa tới kỳ đầu, phân công người theo dõi và đặt lịch rà lại trước mốc đến hạn; khẳng định đây mới là bước chuẩn bị, chưa hoàn thành đánh giá. |
| 3 | `AI08` · `REVIEW` | `{S04: LIVE, A13: CHECK}` | **Đạt** (`G` Đ10 k5 đ) | Rà với pháp chế/chủ sản phẩm để chốt phạm vi áp dụng, chủ thể chịu trách nhiệm và mốc tính kỳ đánh giá 01 năm/lần; không tự suy miễn hoặc trễ hạn. |
| 4 | `AN05` · `REVIEW` | `{S04: PRE_BETA, N07: Y}` | **Đạt** (`N` Đ25 k2 b, `K` Đ20 k3) | Đã có cơ chế lưu tối thiểu 12 tháng cho nhật ký thuộc diện nhưng chưa có dữ liệu vận hành thật; lập lịch kiểm tra lại bằng chứng lưu trữ thực tế sau khi mở beta. |
| 5 | `AN05` · `REVIEW` | `{S04: LIVE, N07: Y, N08: EARLY}` | **Đạt** (`N` Đ25 k2 b, `K` Đ20 k3) | Hệ thống mới chưa đủ thời gian quan sát 12 tháng; kiểm tra xác nhận không bị xóa/mất nhật ký sớm và đặt mốc kiểm tra định kỳ tới khi đủ 12 tháng (`T88`). |
| 6 | `HS02` · `REVIEW` | `{S03: INDIV}` | **Đạt logic · Yêu cầu sửa chặt câu chữ (`CR-02`, `CR-05`)** | **Phải nêu rõ:** Điều 21 Luật 91 (và `Mẫu số 10 + 02b` NĐ 356/392) áp dụng cho cả cá nhân là bên kiểm soát/xử lý; cá nhân và nhóm nhỏ chưa đăng ký hộ kinh doanh **không** tự hưởng miễn trừ khoản 3 Điều 38. Cần rà ngay với tư vấn pháp lý để (i) xác định người đứng tên và chuẩn bị hồ sơ theo Mẫu 10 + 02b (nếu xử lý dữ liệu thật), hoặc (ii) đánh giá nhu cầu đăng ký hộ kinh doanh/doanh nghiệp trước khi mở rộng. |
| 7 | `HS02` · `GAP` | `{S04: PRE_BETA}` | **Đạt · Bổ sung `02a/02b` (`CR-02`)** | Chuẩn bị trước thành phần hồ sơ ĐGTĐ xử lý (Báo cáo Mẫu 10, Thông báo `02a` cho tổ chức / đối chiếu `02a–02b` cho hộ kinh doanh, hợp đồng xử lý); **nêu rõ chưa phát sinh mốc 60 ngày cho tới ngày đầu tiên xử lý dữ liệu người dùng thật**. |
| 8 | `HS04` · `REVIEW` | `{S03: INDIV}` | **Đạt** (`P` Đ33 k2) | Nêu rõ khoản 2 Điều 33 Luật 91 ghi chủ thể là *"cơ quan, tổ chức"*; cá nhân/nhóm chưa lập pháp nhân không tự áp chế độ miễn Điều 38(3) nhưng cần rà phạm vi áp dụng khi chuyển đổi tư cách và tối thiểu phân công rõ một thành viên làm đầu mối bảo vệ dữ liệu. |
| 9 | `XB01` · `GAP` | `{S04: PRE_BETA}` | **Đạt · Bổ sung `01b` (`CR-02`)** | Nêu rõ Điều 20 Luật 91 áp dụng cho cả tổ chức, hộ kinh doanh và cá nhân (không miễn theo Điều 38); gợi ý rà lại kiến trúc lưu/gọi API nước ngoài trước khi mở beta hoặc chuẩn bị sẵn Báo cáo Mẫu 09 + Thông báo `01a` (tổ chức) / `01b` (cá nhân); **chưa phát sinh mốc 60 ngày cho tới ngày đầu tiên chuyển dữ liệu người dùng thật**. |
| 10 | `HT03` · `REVIEW` | `{S03: HOUSEHOLD}` | **Đạt · Bổ sung `R` Đ3 k5 (`CR-06`)** | Nêu rõ `R` Điều 3 khoản 5 định nghĩa dịch vụ trực tuyến do doanh nghiệp/CQNN cung cấp và Điều 31 khoản 1 gắn chủ quản với người đứng đầu cơ quan, tổ chức (trong khi `N` Điều 2 khoản 8 và `R` Điều 2 nhắc tới cá nhân); rà tư cách chủ quản, trách nhiệm bên cho thuê hạ tầng tại Việt Nam và thủ tục cấp độ nếu phát sinh. |
| 11 | `HT03` · `REVIEW` | `{S03: INDIV}` | **Đạt · Bổ sung `R` Đ3 k5 (`CR-06`)** | Tương tự mục 10 cho cá nhân/nhóm nhỏ đặt máy chủ hoặc hệ thống tại Việt Nam (`H01=Y`): phân định rõ vai trò của người thuê máy chủ/VPS với đơn vị cung cấp hạ tầng tại Việt Nam và rà phạm vi áp dụng NĐ 331 khi thương mại hóa. |
| 12 | `CN10` · `REVIEW` | `{P13: CHECK}` | **Đạt · Bổ sung `G` Đ7 k6 (`CR-07`)** | Rà xem việc đưa dữ liệu nhạy cảm lên cloud/đối tác có cấu thành chuyển giao theo Điều 17 Luật 91 và Điều 7 NĐ 356 hay không (loại trừ trường hợp cung cấp theo yêu cầu cụ thể của chính chủ thể dữ liệu tại khoản 6 Điều 7); nếu thuộc diện thì bổ sung cả thỏa thuận khoản 1 và đủ nhóm biện pháp bảo mật khoản 2. |
| 13 | `CL07` · `REVIEW` | `{C09: CHECK}` | **Đạt** (`G` Đ12 k2 a) | Xác minh riêng xem hợp đồng cloud này có phát sinh thủ tục hành chính cụ thể nào về BVDLCN không (tách biệt với `HS02`, `HS05`, `XB01`); không mặc định phát sinh thủ tục mới chỉ vì ký hợp đồng cloud. |

#### c) Duyệt nhãn PDF v1.3 và đối chiếu với `fixtures/Bao-cao-mau.pdf` (bản 1.2) (`CR-09`)

1. **Nhãn giai đoạn bắt buộc (UI & PDF):**
   - `PRE_BETA`: **`Chuẩn bị mở beta`** · Tiêu đề khối ưu tiên: **`Việc nên hoàn tất trước khi mở beta`** · Ghi một dòng tại trang 1: *"Chỉ dẫn tra cứu chế tài hành chính (NĐ 330, NĐ 363) không hiển thị vì hoạt động đang ở giai đoạn chuẩn bị mở beta, chưa xác lập hành vi xử lý dữ liệu người dùng thật."*
   - `LIVE`: **`Đã có người dùng thật`** · Tiêu đề khối ưu tiên: **`Việc nên làm trước`** (bảo toàn 100% nhãn bản 1.2 cho `T01`).
   - `UNKNOWN` (`S04=U`): **`Chưa xác định giai đoạn người dùng thật`** · Ẩn hoàn toàn khối tra cứu chế tài tương tự `PRE_BETA`.
2. **Nhãn tư cách chủ thể (`entityKind`) chuẩn hóa cho UI & PDF:**
   - `ORG`: **`Doanh nghiệp / Tổ chức ngoài nhà nước`**
   - `HOUSEHOLD`: **`Hộ kinh doanh`**
   - `INDIV`: **`Cá nhân / Nhóm chưa lập pháp nhân`**
   - `UNKNOWN`: **`Chưa xác định tư cách chủ thể`**
3. **Câu miễn trừ trách nhiệm bắt buộc (cập nhật so với `fixtures/Bao-cao-mau.pdf` bản 1.2):**
   - `fixtures/Bao-cao-mau.pdf` bản 1.2 trang 1 ghi *"Công cụ không xác minh hồ sơ thực tế."* — khi dựng lại `fixtures/Bao-cao-mau.pdf` bản 1.3 (49 thẻ, thêm `AN07=NA`) và `fixtures/Bao-cao-mau-T101.pdf` (`PRE_BETA`, 0 chế tài), bắt buộc dùng nguyên văn câu miễn trừ tại [PRD 1.3 §2](../PRD-Tuan-thu-so.md#L142): *"Báo cáo dựa trên thông tin tự khai và các quy định đã được mô hình hóa tại phiên bản ghi trên báo cáo. Công cụ không xác minh mã nguồn, hạ tầng hay hồ sơ thực tế. Kết quả không thay thế chứng nhận, tư vấn hoặc thẩm định pháp lý chính thức."*
4. **Ánh xạ vai trò chủ trì cho `HOUSEHOLD` / `INDIV`:** `data/guidance.json` và PDF cần hiển thị hộp ghi chú ngắn giải thích cách đọc vai trò chủ trì (ví dụ *"Lãnh đạo doanh nghiệp"* tại `HS04` hay *"Phụ trách bảo vệ dữ liệu"* được đọc là chủ hộ kinh doanh hoặc người chịu trách nhiệm chính trong nhóm nhỏ).

---

## 4. Phần III · Danh sách 10 phiếu yêu cầu chỉnh sửa (`CR-01` – `CR-10`) cho `DEV03`, `DATA01`, `WEB02`, `LAW03`

| Mã CR | Mức độ | Đối tượng nhận | Mã câu / Tiêu chí tác động | Nội dung yêu cầu hiệu chỉnh / quyết định trước mốc `M5` | Tác động tới định lý / ca chuẩn |
|---|---|---|---|---|---|
| **`CR-01`** | **Cao** | `LAW03` → `DEV03` / `WEB02` / `DATA01` | `DL01 → W` (`sanctionRefs`) | `W` Điều 9 khoản 1 + Điều 6 khoản 2 chỉ phạt *"cơ quan, tổ chức quy định tại khoản 2 Điều 2"*. Luật sư chốt giữa: **(A)** giữ `DL01` trong `sanctionRefs` ở `LIVE` để bảo toàn `L9`/`T102`, bổ sung `Điều 2 khoản 3, Điều 6 khoản 2` vào pin và ghi cảnh báo rõ trong `guide` cho `INDIV`/`HOUSEHOLD`; hoặc **(B)** chỉ bật `DL01 → W` khi `S03=ORG ∧ S04=LIVE`. | PA A: Không đổi `L9`, `T102`. PA B: Cập nhật `L9`, `T102`, `phase1.json`. |
| **`CR-02`** | **Cao** | `DATA01` / `WEB02` / `WEB03` | `HS02`, `XB01`, `HS05` (`guidance.dossiers`, `types.ts`) | Bổ sung cặp biểu mẫu cá nhân từ Phụ lục NĐ 356 & Điều 43–45 NĐ 392: **`Mẫu số 01b`** (`XB01` cá nhân), **`Mẫu số 02b`** (`HS02` cá nhân), **`Mẫu số 03a/03b`** (`HS05`). Cập nhật hiển thị `dossier` theo `entityKind` (`ORG → 01a/02a`, `INDIV → 01b/02b`, `HOUSEHOLD → đối chiếu 01a–01b / 02a–02b`) và cập nhật pin Phụ lục D. | Không đổi logic Lean / trạng thái; cập nhật `Dossier` ở `types.ts` & `guidance.json`. |
| **`CR-03`** | **Cao** | `DEV03` / `DATA01` / `WEB02` | `CN05 → V`, `CN06 → V`, `HS02 → V`, `XB01 → V` | Mở rộng pin `CN05 → V` thành `Điều 43 khoản 1 điểm b, c, đ, e và khoản 2 điểm b`; mở rộng `CN06 → V` thành `Điều 43 khoản 1 điểm d, g`. Bổ sung vào `guide` của cả 4 mục `V` lưu ý mức phạt 1/2 đối với cá nhân và hộ kinh doanh (`V` Điều 2 khoản 3 & Điều 7 khoản 1; khoản 3 Điều 56 % doanh thu chỉ áp cho tổ chức). | Không đổi trạng thái hay `sanctionRefs`; chỉ cập nhật metadata trích dẫn & `guide`. |
| **`CR-04`** | **Cao** | `LAW03` → `DEV03` / `WEB02` | `HS05` (`P` Đ20 k3 vs Đ38 k2–3) | Giải quyết giao thoa miễn Điều 22 tại Điều 38(2)-(3) với nghĩa vụ cập nhật hồ sơ chuyển xuyên biên giới tại Điều 20(3). Luật sư chốt giữa: **(A)** giữ `HS05=EXEMPT` (`T39`) nhưng bổ sung cảnh báo rõ trên thẻ `EXEMPT` của `HS05` yêu cầu rà riêng nghĩa vụ cập nhật hồ sơ `XB01` và ghi mốc cập nhật ngay **10 ngày** (`G` Điều 20 khoản 2); hoặc **(B)** không áp `relief` cho nhánh `X06` trong `HS05`. | PA A: Bảo toàn `L6`, `L16`, `T39`. PA B: Cập nhật biểu thức `HS05` & `T39`. |
| **`CR-05`** | **Trung bình-Cao** | `DATA01` / `WEB02` | `HS02` (biến thể `REVIEW`, `{S03: INDIV}`) | Biên tập câu chữ biến thể `HS02 (REVIEW, INDIV)` nêu rõ Luật 91 Điều 21 và NĐ 356/392 (`Mẫu 02b`) có áp dụng cho cá nhân, không tự hưởng miễn trừ Điều 38(3); cần rà ngay giữa nộp theo Mẫu 10 + 02b hoặc đăng ký hộ kinh doanh/doanh nghiệp. | Không đổi logic Lean (`L17`). |
| **`CR-06`** | **Trung bình** | `DATA01` / `WEB02` / `LAW03` | `HT03`, `H01` (`R` Đ3 k5, Đ39 k1) | Bổ sung căn cứ `R` Điều 3 khoản 5 (*"dịch vụ trực tuyến do doanh nghiệp hoặc cơ quan nhà nước cung cấp"*) vào giải thích `HT03` (`HOUSEHOLD`, `INDIV`) và gợi ý `H01`. Ghi cảnh báo mốc chuyển tiếp **`01/01/2027`** (6 tháng từ `01/07/2026` theo `R` Điều 39 khoản 1) vào ghi chú `HT03` và lịch rà trước ngày `01/01/2027`. | Không đổi logic Lean (`L17`). |
| **`CR-07`** | **Trung bình** | `DATA01` / `WEB02` | `CL06` (`C08`), `CN10` (`P13–P14`), `HS01` (`E02`) | (1) `C08`/`CL06`: làm rõ cách rà thông tin đầu mối bảo vệ dữ liệu cho `INDIV` và chủ thể miễn `HS04`; (2) `P13`/`CN10`: thêm ngoại lệ `G` Điều 7 khoản 6 và nêu rõ thỏa thuận 7 nội dung khoản 1 chưa kiểm tra tự động trong `P14`; (3) `HS01`: nêu rõ `G` Điều 22 khoản 1 yêu cầu là tổ chức/doanh nghiệp thành lập theo pháp luật VN khi `S03 ∈ {HOUSEHOLD, INDIV}` chọn `E02=Y`. | Không đổi logic Lean (`L12`, `L14`). |
| **`CR-08`** | **Trung bình** | `DATA01` / `WEB02` | `A08`, `A11`, `DL02`, `CN08`, `HS02`, `AI03–AI06` | (1) Xóa chữ *"doanh nghiệp"* sót lại từ bản 1.2 trên các mục hiển thị cho `INDIV`/`HOUSEHOLD`: `A11` title (*→ bên triển khai*), `A08` help (*→ nhà cung cấp*), `DL02` note, `CN08` note, `HS02` action (*→ chủ thể vận hành / đơn vị, hộ kinh doanh*). (2) Bổ sung công bố giới hạn về **Điều 11 Luật 134** (minh bạch/gắn nhãn AI chưa đánh giá tự động) và gợi ý ngắn từ `I` Điều 9, Điều 12 khoản 3 & khoản 7 cho `AI03–AI04`. | Không đổi logic Lean. |
| **`CR-09`** | **Thấp-Trung bình** | `WEB02` / `WEB03` | PDF v1.3, `fixtures/Bao-cao-mau.pdf`, `HS04` | Chuẩn hóa nhãn `entityKind`, `stage` (`Chuẩn bị mở beta` / `Đã có người dùng thật` / `Chưa xác định...`), ánh xạ vai trò *"Lãnh đạo doanh nghiệp"* ở `HS04` cho `HOUSEHOLD`/`INDIV`, cập nhật câu miễn trừ v1.3 (thêm *"mã nguồn, hạ tầng"*), dựng lại `fixtures/Bao-cao-mau.pdf` (49 mã) và tạo `fixtures/Bao-cao-mau-T101.pdf`. | Không đổi logic Lean (`L15`, `L18`). |
| **`CR-10`** | **Thấp (Ghi chú)** | `WEB02` / `LAW03` | `CN02`, `AN05`, `SC01`, `HS02 → V` | Ghi nhận công bố giới hạn vào phương pháp/ghi chú: (1) `G` Điều 4 khoản 2 dùng cụm *"cơ quan, tổ chức"* (giữ `CN02` cho cá nhân theo `P` Điều 37 k1c & Đ30 k3); (2) `AN05` không bao phủ nghĩa vụ gỡ bỏ 24h/06h tại `N` Điều 25 k2b; (3) `SC01` tương thích với mốc 24h/72h/ngay lập tức của chủ quản HTTT tại `R` Điều 31 k2d; (4) tiểu tiết *"tại trụ sở doanh nghiệp"* tại `V` Điều 55 k1a. | Không đổi logic Lean. |

> **Nguyên tắc khóa tương thích (Bất biến 10):** Không tự sửa `expected` của `T01–T120` hay sửa `docs/SPEC-Tuan-thu-so.md` trong phạm vi `LAW02`. Các mục thuần câu chữ/trình bày (`CR-02`, `CR-03`, `CR-05`–`CR-10`) có thể đưa thẳng vào Wave 3 (`WEB02`/`DEV03`) sau khi Luật sư duyệt phiếu này; hai mục có phương án chạm định lý/ca chuẩn (`CR-01` PA B, `CR-04` PA B) chỉ thực thi khi có quyết định bằng văn bản của Chủ sản phẩm và Chủ nội dung pháp lý.

---

## 5. Phần IV · Ranh giới phối hợp với `LAW01` và danh mục ký duyệt `LAW03`

1. **Phần việc giữ nguyên phạm vi cho `LAW01` (chưa thực hiện thay trong `LAW02`):**
   - Lập tệp `docs/legal-notes/sources-sha256.md` lưu mã băm SHA-256 chính thức của toàn bộ 15 tài liệu nguồn tải từ liên kết Phụ lục A.
   - Hoàn tất biên bản đối chiếu giao thoa sâu cho 09 dòng đang để `law02Verdict=pending_law01` thuộc cụm **`DL06`, `DL07`, `AN03`** (và gộp biên bản giao thoa `XB01` với `DL06/DL07/AN03`).
2. **Danh mục 5 quyết định bắt buộc Luật sư / Chủ nội dung pháp lý ký duyệt trước khi mở công khai (`LAW03` / `M6`):**
   - [ ] Chốt Phương án A hay B cho **`CR-01`** (`DL01 → W` trên `S03=INDIV`/`HOUSEHOLD` tại `S04=LIVE`).
   - [ ] Chốt Phương án A hay B cho **`CR-04`** (`HS05` cập nhật hồ sơ chuyển xuyên biên giới khi hưởng `relief`).
   - [ ] Phê duyệt cập nhật **`CR-02`** (`Mẫu 01b/02b/03b`), **`CR-03`** (bổ sung `V` Điều 43 k1e, k1g, k2b) và câu chữ **`CR-05`–`CR-09`** (gồm 13 biến thể và nhãn PDF).
   - [ ] Rà soát hiệu lực và mốc chuyển tiếp **`01/01/2027`** (`R` Điều 39 khoản 1), **`01/03/2027`** (`A` Điều 35, `J` Điều 4) và **`01/07/2027`** (nguồn `Z`).
   - [ ] Hoàn tất thử nghiệm quan sát 15 người dùng (`LAW03`), điền `reviewer`, `reviewedDate`, `releaseSha256` và chuyển các dòng đạt trong [data/legal-review.csv](../../data/legal-review.csv) từ `pending` sang `approved`.
