# SPEC · Đặc tả triển khai website tự đánh giá tuân thủ số

**Hợp đồng phiên bản 1.4 · 18/12/2026 · Tiếng Việt · Múi giờ Asia/Ho_Chi_Minh**  
**Đồng bộ với** [PRD 1.3](PRD-Tuan-thu-so.md), [ADR-001](adr/ADR-001.md), [ADR-002](adr/ADR-002.md), [ADR-003](adr/ADR-003.md), [ADR-004](adr/ADR-004.md), [ADR-005](adr/ADR-005.md) và danh mục `vn-2026.12.18` (`schemaVersion=4`, `manifestVersion=4`, `state=approved`, `reviewed=true`).

> **Trạng thái đồng bộ (cập nhật 24/12/2026):** Đặc tả này đã được triển khai và phát hành ở bản `vn-2026.12.18` (`state="approved"`, `reviewed=true`, hiệu lực `2026-12-18` đến trước `2027-07-01`, `enableZ=false`). Hai cấu hình `full` (`74` câu / `49` tiêu chí) và `core` (`66` câu / `44` tiêu chí) đã xuất bảng v4 từ Lean 4 với 19 nhóm định lý `L1–L19` (145 định lý công khai, không `sorry`/tiên đề tự thêm), đối chiếu 120 ca chuẩn, 20 ca biên và 10.000 lượt ngẫu nhiên khớp Lean ↔ TypeScript. Sổ rà `data/legal-review.csv` đã được Công ty TNHH Luật Tân Sơn phê duyệt `118/118` ngày `2026-12-16`, `releaseSha256` khớp gói xuất (`efad7ea4…`). Lớp giao diện hiện hành theo [ADR-003](adr/ADR-003.md) và [ADR-005](adr/ADR-005.md): Focus Canvas một quyết định/màn, 4 Phiếu nhận diện thực tế ánh xạ vào biến Lean 4, dashboard kết quả, xuất PDF A4/DOCX/Markdown. Các câu chữ “bản thử”, “dự thảo”, “đội giao diện” trong tài liệu chỉ còn là mốc lịch sử.

## 1. Bắt đầu từ một ca chạy được

### Chuyển từ 1.3 sang 1.4 (Hợp đồng v4 theo ADR-004)

Gói `vn-2026.12.18` nâng `schemaVersion=4` và `manifestVersion=4` (giữ `guidanceVersion=2`, 74 câu hỏi, 49 tiêu chí, 15 nguồn). Theo [ADR-004](adr/ADR-004.md), toàn bộ 4 luật kiểm tra mâu thuẫn hậu kiểm (`V1–V4`) và trạng thái chặn `CONFLICT` được gỡ bỏ khỏi trải nghiệm người dùng bằng 4 thay đổi cấu trúc trong Lean 4: (1) thêm `flowDirectSensitive` vào `excluded` và ẩn câu thừa `E03` qua `skipWhen`; (2) dời `D06` sang Bước 6 ngay sau `X03`, ẩn `D06` qua `skipWhen=xBorderSpecialImplied` và mở rộng `DL07` gồm `X01=ABROAD ∨ X03=Y ∨ D06=Y`; (3) đưa `A01=N` vào `when` của `X04` và vị từ `employeeOnly`; (4) thêm ràng buộc cấp lựa chọn `disallowWhen` khóa `X01=FZONE` khi `C01=N` và tự xóa lựa chọn không hợp lệ khi quay lại sửa. Định lý `L19_zero_contradictions` chứng minh mọi trạng thái sau `normalize` đều không còn mâu thuẫn nội tại.

### Chuyển từ 1.2 sang 1.3

Gói `vn-2026.12.14-draft.4` dùng `schemaVersion=3` (kèm `manifestVersion=3` và `guidance` phiên bản cấu trúc 2). Giữ nguyên toàn bộ mã câu, điều kiện và tiêu chí của bản 1.2 (vốn mở rộng từ 1.1 bằng P13–P14, C07–C09, A13–A14, N08 và CN10, CL05–CL07, AI08). Bản 1.3 thực hiện [ADR-002](adr/ADR-002.md): thêm `S03` (tư cách chủ thể vận hành: doanh nghiệp, hộ kinh doanh, cá nhân/nhóm chưa lập pháp nhân) và `S04` (giai đoạn sản phẩm: đã có người dùng thật hoặc sắp mở beta) ngay sau `S02`; thêm tiêu chí rà soát riêng `AN07` trong cả `core` và `full`. Cập nhật điều kiện hiện cho `E01, E05–E07, A13–A14, X04, N02–N08, H02–H05`, mở rộng 9 điều kiện dùng lại và khóa tương thích ngược cho doanh nghiệp đang vận hành (`S03=ORG, S04=LIVE`, định lý `L16`). Dùng nguyên gói mới. Không ghép câu trả lời, bảng hay tệp kê khai v2 vào bản v3, không di chuyển dữ liệu phiên và không tự chọn đáp án cho câu mới. Giữ cấu trúc tĩnh, bảy bước, sáu trạng thái và danh mục 15 văn bản.

| Phần việc | Điểm vào | Điều kiện nghiệm thu đầu tiên |
|---|---|---|
| Giao diện báo cáo | `fixtures/report.T01.json`, `fixtures/report.T101.json` và PDF mẫu | T01 đủ 49 thẻ ở full (7 việc mở, 3 ưu tiên, 2 nhánh rà riêng, `AN07=NA`); T101 đủ 49 thẻ ở full với nhãn `PRE_BETA`, 18 việc mở và 0 liên kết chế tài. |
| Câu hỏi | `data/catalog.json` và `data/guidance.json` | Hiển thị theo thứ tự mảng, không sắp xếp theo số ID. Có thể đi từ T69 đến T70 bằng sửa đáp án và đổi `S03`/`S04` xóa đúng nhánh ẩn. |
| Quy tắc Lean | Mục 4–5 và Phụ lục B–D | Viết các biểu thức theo kiểu hữu hạn, chứng minh `L1–L19`, sau đó kiểm tra trực tiếp và qua bảng. |
| Nghiệp vụ | `data/legal-review.csv` và Phụ lục F | Kiểm tra văn bản gốc, phần áp dụng và diễn giải riêng từng mục, kể cả ranh giới hộ kinh doanh, cá nhân và `PRE_BETA`. |
| Kiểm thử | `node qa/verify-preview.mjs` | Chạy trên gói đã giải nén, không cần API, mạng hay dữ liệu người dùng thật. |

### Quyết định triển khai theo ADR-001 và ADR-002

| Phạm vi | Văn bản | Câu hỏi | Tiêu chí | Kết quả phải giao |
|---|---|---:|---:|---|
| Phase 1 · P0 · `core` | 11 nguồn, gồm 9 nguồn lập tiêu chí và 2 nguồn tra cứu chế tài | 66 | 44 | Đánh giá một hoạt động cho doanh nghiệp, hộ kinh doanh, cá nhân và nhóm nhỏ (sắp mở beta hoặc đã có người dùng thật), tra cứu căn cứ, xếp việc và xuất PDF. Bao gồm đánh giá hằng năm khi AI xử lý dữ liệu cá nhân và rà riêng `AN07`. |
| Phase 1 · P1 · `full` | 14 nguồn, gồm 11 nguồn P0 và 3 nguồn chuyên về AI | 74 | 49 | Bổ sung vai trò, phân loại, thông báo, thay đổi rủi ro và chuyển tiếp của hệ thống AI cho cả tổ chức và cá nhân. |
| Phase 1 · Chuẩn bị hiệu lực | 1 nguồn chờ hiệu lực, mã Z | 0 thêm | 0 thêm | Ghi nguồn, ngày, quan hệ sửa đổi, tình huống chuyển tiếp và điều kiện chặn bản cũ. |
| Phase 2 · Mở rộng | Chọn sau khi có kết quả Phase 1 | Chưa chốt | Chưa chốt | Mở rộng theo nghiệp vụ, ngành hoặc nghĩa vụ thương mại/thuế có nhu cầu, giữ cách truy xuất và kiểm chứng của Phase 1. |

Hai dòng đầu là **số lũy kế**. P0 và P1 là thứ tự giao việc trong cùng Phase 1. Toàn bộ danh mục có 15 văn bản. Tại mốc thiết kế, 12 văn bản gắn với các tiêu chí, 2 văn bản cung cấp chỉ dẫn tra cứu chế tài, 1 văn bản chờ áp dụng. Mỗi lượt chỉ hiện câu phù hợp với tư cách chủ thể, giai đoạn và dữ kiện đã khai.

**Cấu hình là lựa chọn khi dựng bản.** Không đặt bộ chọn giai đoạn triển khai cho người dùng. `core` gồm D, H, Q, P, G, M, N, K, R, V, W. `full` thêm A, I, J. Chỉ phát hành một cấu hình đã duyệt trong một bản web. Z chỉ có trên trang lộ trình và trong mục ghi chú nguồn chờ hiệu lực. Không tính Z vào số nguồn đang xét, số kết quả, dấu vết hoặc ưu tiên.

1. Giải nén gói, chạy `node qa/verify-preview.mjs` tại thư mục có README. Lệnh không cần cài gói phụ thuộc. Bộ mẫu phải qua 120 ca trên mỗi cấu hình, 81 tổ hợp và 20 ca kiểm tra phiên bản.
2. Giao đội giao diện dựng T01 từ `fixtures/report.T01.json` và T101 từ `fixtures/report.T101.json` rồi nối với `fixtures/policy.preview.json`, `data/phase1.json` và `data/guidance.json`. Đội quy tắc bắt đầu với chủ thể (`S03`), giai đoạn (`S04`), luồng dữ liệu và các ngoại lệ của XB01 tại mục 5. Người rà nguồn mở `data/legal-review.csv` và kiểm tra các dòng XB01, HS02, HS04 và AN07 trước.
3. Khi làm `core`, lấy `profiles.core.questions` và `profiles.core.rules` làm danh sách cho phép. Giữ `S03–S04` và `AN07`, bỏ `A05–A12` và `AI03–AI07`, giữ `A01–A04, A13–A14` cùng `AI01, AI02, AI08`. Lấy nguyên thứ tự từ danh mục. Giữ các điều kiện có thể đi tới từ câu hỏi, xung đột và tiêu chí còn lại. Nếu có tham chiếu ngoài tập thì dừng dựng. Bảng mẫu dùng chung đồ thị full cho cả hai để đối chiếu. Bản sinh từ Lean loại bỏ nút không truy cập được và đánh số lại ổn định.
4. Sau khi hoàn thành `core`, thêm nhánh AI và chạy lại cả hai cấu hình. Với các lượt hợp lệ giống nhau ở phần chung, trạng thái 44 mã chung phải giống nhau. Ba ưu tiên và tổng các nhóm được tính lại trên tập thực tế. Không giả định thứ tự ưu tiên giống nhau sau khi bổ sung tiêu chí.

### Ca khởi đầu

Mốc đầu tiên là tái hiện T01 từ dữ liệu có sẵn, sau đó thay bộ đáp án bằng giao diện thật. Trong ca này, doanh nghiệp đã lưu nhóm dữ liệu cần xét ở Việt Nam nhưng chưa hoàn tất hồ sơ chuyển. **AN03 phải là OK và XB01 phải là GAP.** Đổi X06 thành U làm XB01 chuyển sang UNKNOWN và bỏ chỉ dẫn tra cứu tương ứng trong ca này vì E06 vẫn xác nhận có hồ sơ đã gửi. Một thiết kế cho phép AN03 xóa XB01 là sai.

| Tệp trong gói | Vai trò và cách sử dụng |
|---|---|
| `data/catalog.json` | Hợp đồng để khởi tạo mô hình Lean và nội dung hiển thị cho 74 câu (hỗ trợ `skipWhen` và `disallowWhen` cấp lựa chọn), 47 điều kiện dùng lại, 49 tiêu chí và 15 nguồn. Mảng câu hỏi xác định thứ tự. |
| `data/phase1.json` | Danh sách mã cho từng cấu hình, nhóm nguồn, trạng thái rà soát, 5 liên kết chế tài (gắn điều kiện `S04=LIVE`) và mốc Z. |
| `data/guidance.json` | Bốn nhóm ví dụ luồng (gồm ngữ cảnh doanh nghiệp và vibe coding), 13 biến thể lời khuyên, hai bộ hồ sơ, 8 gợi ý vận hành (4 bản 1.2 + 4 cho vibe coding) và ghi chú vai trò cho nhóm nhỏ. Chỉ dùng để trình bày. |
| `data/abc-34.json` và `data/abc-34.csv` | 34 dòng đối chiếu tài liệu đào tạo. Chỉ dùng để rà nội dung, không phát cùng ứng dụng. |
| `fixtures/report.T01.json` và `fixtures/report.T101.json` | Đối tượng Report hoàn chỉnh của ca doanh nghiệp T01 full và ca cá nhân vibe coding sắp mở beta T101 full, gồm dấu vết, căn cứ, việc cần làm, minh chứng và điều kiện hoàn thành. |
| `data/legal-review.csv` | 118 dòng rà nguồn, gồm 112 liên kết tiêu chí với vị trí trích dẫn, 5 liên kết chế tài và 1 dòng theo dõi Z. Bản phát hành `vn-2026.12.18`: `118/118` dòng `approved`, `reviewer="Công ty TNHH Luật Tân Sơn"`, `reviewedDate=2026-12-16`, `releaseSha256` khớp gói xuất. |
| `data/core-cases.json` | 120 lượt chuẩn (`T01–T100` gắn `S03=ORG, S04=LIVE` và `T101–T120`) đã bỏ nhánh AI chuyên biệt và tính lại kết quả cho core. |
| `data/boundaries.json` | 20 tình huống B01–B20. Mỗi lượt lấy `base` rồi ghi đè các trường trong `overrides` và đối chiếu `expected`. Dữ liệu duyệt giả chỉ dùng ở kiểm thử. |
| `data/catalog.schema.json` | JSON Schema 2020-12 để kiểm tra cấu trúc `schemaVersion=4`. Bổ sung kiểm tra ngữ nghĩa tại mục 3. |
| `data/decision-81.json` | Kết quả tham chiếu cho mọi tổ hợp bốn giá trị ba ngôi. Không dùng làm đầu vào định nghĩa hàm quyết định của Lean. |
| `data/cases.json` | 120 tình huống đầu cuối của full (`T01–T120`). Mỗi `answers` là toàn bộ đáp án hiện, `assertions` là kỳ vọng trọng tâm, `expected` là kết quả chuẩn đầy đủ. |
| `fixtures/policy.preview.json` | Bảng tra đầy đủ hợp đồng v4 của bản `vn-2026.12.18`, khớp byte với `build/full/policy.json` do Lean 4 xuất (`policySha256=efad7ea4…`). `fixtures/manifest.preview.json` là manifest `full` tương ứng; bản `core` sinh lại bằng `lake exe exportPolicy --profile core --out build/core`. |
| `qa/verify-preview.mjs` | Chạy `node qa/verify-preview.mjs` từ thư mục đã giải nén để đối chiếu bảng tra mẫu với 81 tổ hợp, 120 ca trên từng cấu hình và 20 ca phiên bản. Chỉ đọc tệp cục bộ, dùng thư viện chuẩn của Node.js. |
| `fixtures/Bao-cao-mau.pdf` và `fixtures/Bao-cao-mau-T101.pdf` | Báo cáo mẫu A4 hiện hành cho `T01` (doanh nghiệp `LIVE`) và `T101` (cá nhân `PRE_BETA`), dùng đối chiếu nghĩa, số liệu và cách trình bày. Ứng dụng còn có báo cáo mẫu mặc định `T103` (hộ kinh doanh) và xuất đủ PDF A4/DOCX/Markdown. |

Các phụ lục cuối tài liệu cung cấp bản đọc cho người triển khai và người rà luật. Nếu tài liệu, dữ liệu hay kiểm thử không khớp, dừng phát hành và xử lý sai khác bằng một thay đổi có người duyệt. Không tự cập nhật đáp án chuẩn để làm kiểm thử đạt.

### Kiến trúc được chọn

Một kho mã, một thư mục tĩnh để triển khai. Đề xuất Vite, TypeScript thuần, HTML ngữ nghĩa và CSS. Dùng Lean 4 với Lake trong quá trình dựng bản phát hành. Dùng thư viện PDF chạy cục bộ, chẳng hạn pdf-lib với fontkit. Khóa phiên bản công cụ và phụ thuộc trong kho. Không có endpoint để đánh giá, lưu phiên, gửi sự kiện hoặc tạo PDF.

| Giai đoạn | Đầu vào | Xử lý và đầu ra |
|---|---|---|
| Biên tập | Điều khoản, câu hỏi, diễn giải đã lập hồ sơ | Thay đổi mô hình pháp lý trong Lean, nội dung tiếng Việt, ví dụ phản chứng và ca chuẩn trong cùng đề xuất sửa. |
| Dựng | Quy tắc Lean có kiểu, nội dung và hồ sơ duyệt | Lean kiểm tra mô hình, chứng minh tính chất và sinh đồ thị bảng tra hữu hạn cho cấu hình đã chọn. Bộ kiểm thử đối chiếu kết quả với trình đọc của trình duyệt. |
| Phân phối | Gói bảng tra, nội dung, phông PDF | Đóng cùng phiên bản JS và CSS. Máy chủ chỉ cung cấp tài nguyên tĩnh, không nhận dữ liệu khảo sát. |
| Trình duyệt | Đáp án trong RAM + lưu tạm `sessionStorage` theo tab | Xác định câu hiện, tra bảng, tạo một đối tượng báo cáo bất biến. Màn hình và PDF cùng dùng đối tượng này. Tự động lưu đáp án, bước/câu hiện tại và màn hình đang xem vào `sessionStorage` (khóa phiên bản `tuanthuso.session.v1`); lỗi storage hoặc lệch schema thì âm thầm fallback về RAM-only. Không lưu khi xem báo cáo mẫu (`T103`/`T101`/`T01`). Mỗi tab là một phiên độc lập: tab mới trống; bản nhân bản tab có thể giữ snapshot `sessionStorage` do trình duyệt sao chép lúc mở (kèm `startedAt` và hạn 8 giờ) rồi tách hoàn toàn; sửa, tải lại, xóa phiên hoặc xuất ở một tab không ảnh hưởng tab khác. |

**Lý do chọn cách này.** Không cần cài Lean trên điện thoại, chạy máy chủ Lean hay viết lại từng điều luật bằng TypeScript. Tính đúng của kết luận còn phụ thuộc vào cách diễn giải, dữ kiện, trình xuất bảng và giao diện. Phải công bố ranh giới này ở trang phương pháp.

## 2. Ranh giới mô-đun và trạng thái

| Đường dẫn đề xuất trong kho | Trách nhiệm |
|---|---|
| `data/` | Dữ liệu khởi tạo, nội dung hiển thị, sổ nguồn, ca chuẩn. Không đưa ca kiểm thử hoặc thông tin người duyệt vào bản web. |
| `policy/Model.lean` | Kiểu ba giá trị, kiểu kết quả, cây biểu thức, kiểm tra kiểu và danh mục. |
| `policy/Sources.lean` và `policy/Law/` | Khai báo phiên bản điều khoản, sự kiện áp dụng và các nghĩa vụ có kiểu. Tách `Data.lean`, `Personal.lean`, `Cyber.lean`, `AI.lean`, `References.lean` và `Schedule.lean`. |
| `policy/Profiles.lean` | Lắp hai cấu hình, nối quy định sửa đổi và kiểm tra xung đột. Duyệt danh sách mã hữu hạn. |
| `policy/Decide.lean` và `policy/Proofs.lean` | Hàm thuần, các định lý và kiểm tra giả thiết. |
| `policy/Export.lean`, `policy/ExportPolicy.lean`, `policy/EvalCases.lean` | Hai lệnh Lake của dự án: `exportPolicy` sinh bảng + guidance + manifest và `evalCases` chạy mô hình trực tiếp; `scripts/check-axioms.mjs` quét toàn bộ tiên đề. |
| `web/src/session.ts` | Điều hướng, thu gọn nhánh, hủy kết quả và xóa phiên. |
| `web/src/lookup.ts` | Đọc bảng tra, kiểm tra biên và trả dấu vết. Không có điều kiện theo mã luật hoặc tên nhà cung cấp. |
| `web/src/report.ts` | Gom trạng thái, xếp ưu tiên, xác định dữ kiện còn thiếu, dựng nội dung theo mẫu đã duyệt. |
| `web/src/ui/`, `web/src/pdf.ts`, `web/src/{docx,markdown,report-doc}.ts` | Kết xuất từ cùng đối tượng `Report` (không gọi lại bộ đánh giá trong trình xuất). PDF A4 dùng `pdf-lib` + fontkit, DOCX dùng `docx`, Markdown thuần. |
| `tests/` và `dist/` | Kiểm thử ở máy dựng. Chỉ triển khai nội dung tĩnh đã kiểm của `dist/`. |

### Máy trạng thái

| Đang ở | Sự kiện và điều kiện | Trạng thái kế, tác dụng |
|---|---|---|
| BOOT | Xác thực phiên bản, tài sản và thời gian thành công | HOME. Nếu lỗi vào BLOCKED, vẫn đọc được phương pháp và liên hệ. |
| HOME | Bắt đầu | FORM, đặt con trỏ vào S01. Chưa hiện các câu khác. |
| HOME | Chọn nhóm ví dụ | Giữ `flowKind` trong RAM. Khi bỏ qua, chọn OTHER. Không ghi đáp án. Nhóm này không tính vào số câu. |
| FORM, SUMMARY, REPORT | Muốn đánh giá luồng khác | Xác nhận xóa. Nếu đồng ý, loại toàn bộ dữ liệu và tác vụ của phiên trước rồi về HOME. Nếu hủy, giữ nguyên phiên. |
| FORM | S01=N hoặc U | OUT hoặc UNSURE. Giải thích phạm vi, cho sửa S01. Không sinh PDF. |
| FORM | S01=Y hoặc thay một đáp án hợp lệ (kể cả S03, S04) | Tính lại toàn bộ câu hiện (`when=T` và `skipWhen≠T`), loại dữ liệu cũ không còn hợp lệ (gồm nhánh ẩn và lựa chọn bị khóa bởi `disallowWhen` như `X01=FZONE` khi `C01=N`). Hiện cảnh báo ngay nếu S02=Y. |
| FORM | Tiếp tục, còn câu trống ở bước | Giữ bước, báo số câu trống và tập trung vào câu đầu. Nếu đủ, sang bước hiện tiếp theo hoặc SUMMARY. |
| SUMMARY | Hợp lệ và bấm Xem kết quả | REPORT sau kiểm tra hiệu lực lần nữa (không còn trạng thái chặn `CONFLICT`; định lý `L19` đảm bảo 0 điểm chưa khớp). |
| REPORT | Sửa | FORM. Vô hiệu hóa bản PDF và báo cáo cũ ngay. Giữ dữ liệu còn hiệu lực, cho quay lại SUMMARY sau khi kiểm tra. |
| REPORT | Tải PDF | EXPORTING. Chống bấm lặp. Khi hoàn thành hoặc lỗi, quay lại REPORT. Lỗi không xóa đáp án. |
| Mọi trạng thái có phiên | Xác nhận xóa hoặc đổi hoạt động | Hủy tác vụ xuất, hủy liên kết Blob, bỏ tham chiếu dữ liệu, xóa biểu mẫu và về HOME. |
| Mọi trạng thái | Nội dung không hợp lệ, sai phiên bản, hết hạn | BLOCKED. Dừng tính và xuất, hủy báo cáo và đề nghị tải lại bản mới. |

Trong HOME, FORM, SUMMARY và REPORT, trang phương pháp và chính sách là nội dung nội bộ có thể đóng, mở mà không rời tab hay mất dữ liệu; các trang thông tin dùng đường dẫn tĩnh sạch (`/scope`, `/privacy`, `/about`, `/contact`, alias `/transparency`) được prerender cho SEO nhưng không tải lại trang. Không ghi mã câu hỏi, câu trả lời, số liệu kết quả hoặc tên luồng vào URL, tiêu đề tab hay lịch sử. Nút “Quay lại” của ứng dụng chỉ đổi bước. Không bật hộp thoại `beforeunload`; phiên khảo sát đang làm được giữ tạm qua `sessionStorage` của riêng tab (khóa `tuanthuso.session.v1`, tự xóa khi đóng tab, bấm xóa phiên / làm lại từ đầu hoặc hết 8 giờ; fallback RAM-only). Mỗi tab là một phiên độc lập: tab mới trống; bản nhân bản tab có thể giữ snapshot trình duyệt (gồm `startedAt` và hạn 8 giờ) rồi tách hoàn toàn; sửa, tải lại, xóa phiên hoặc xuất ở một tab không ảnh hưởng tab khác. Không dùng `localStorage`, `BroadcastChannel`, Web Locks hay ID phiên để đồng bộ hoặc phân tách tab; không thêm modal hay trình quản lý phiên.

**Đồng bộ lớp trình bày ADR-005.** Trong ứng dụng hiện hành, các tên trạng thái nội bộ trên vẫn được giữ nhưng người dùng trải qua: **HOME** (Hero + báo cáo mẫu `T103`) → **Briefing** (bản đồ 7 chuyên đề, xác nhận `S01=Y` hoặc rẽ nhánh `N/U`) → **4 Phiếu nhận diện thực tế** (`CHK_DATA` ánh xạ `P01/P03`; `CHK_CLOUD` → `C01`; `CHK_AI` → `A01`; `CHK_ONLINE` → `N01`) → **Focus Canvas** một câu/màn trên các chuyên đề thích ứng → **Roadmap** sau khi hoàn tất phần nhận diện → **REPORT** dạng dashboard; **SUMMARY** (`Xem lại & sửa câu trả lời`) là màn hình tổng hợp tùy chọn mở từ kết quả, không còn là chốt chặn bắt buộc. Phiếu nhận diện và `flowKind` chỉ là lớp trình bày ánh xạ tường minh, không thay đổi logic Lean 4 đã phê duyệt.

**Ranh giới luồng.** Cho xem bốn mục `guidance.flows` tại HOME. Trong FORM chỉ hiện `hint` cạnh câu thuộc `focus` khi câu đó đang hiện. Trên báo cáo ghi nhãn luồng đã chọn. Biến `flowKind` không tham gia `Env` của Lean, điều kiện hiện, xung đột, dấu vết, nguồn, ưu tiên hay kết quả. Chọn ACCOUNT không thiết lập P01=Y, chọn LOG không thiết lập N01=Y, chọn CONTENT không thiết lập A01=Y. T93–T95 là ba bộ đáp án khác nhau. Không lưu quan hệ giữa các lượt.

**Tình huống lẫn nhiều loại.** Nút “Tôi có nhiều luồng” chỉ hiện hướng dẫn tách và ví dụ. Không tự nhân bản câu trả lời dùng chung. Không cộng nghĩa vụ qua các lượt. Tại trang kết quả, nhắc tải báo cáo trước khi chuyển luồng. Khi S02=Y vẫn ưu tiên cảnh báo sự cố.

### Chữ ký giao tiếp trong trình duyệt

```ts
type Tri = 'F' | 'T' | 'U'
type Status = 'GAP' | 'UNKNOWN' | 'REVIEW' | 'OK' | 'EXEMPT' | 'NA'
type Answers = Readonly<Partial<Record<string, string>>>
type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7
interface Trace {
  decisive: string[]          // mã câu có giá trị quyết định
  missing: string[]           // câu hiện có đáp án U cần làm rõ
  values: [Tri, Tri, Tri, Tri] // scope, exempt, review, check
}
type Edition = 'core' | 'full'
type EntityKind = 'ORG' | 'HOUSEHOLD' | 'INDIV' | 'UNKNOWN'
type ProductStage = 'LIVE' | 'PRE_BETA' | 'UNKNOWN'
interface Reference { source: 'V' | 'W', pin: string, guide: string }
type FlowKind = 'CONTENT' | 'ACCOUNT' | 'LOG' | 'OTHER'
interface Dossier {
  kind: string
  question: 'E06' | 'X06'
  trigger: string
  report: '09' | '10'
  notice: '01a' | '02a'
  attachments: string[]
  pins: string[]
}
interface Finding {
  id: string
  status: Status
  title: string
  trace: Trace
  why: string
  cites: {source: string, pin: string}[]
  owner: string
  action: string
  evidence: string
  completion: string
  tipIds: string[]
  dossier?: Dossier
  note: string
  priority: 0 | 1 | 2 | 3
  reference?: Reference      // chỉ khi có chỉ dẫn tra cứu hợp lệ
}
interface Report {
  release: string
  asOf: string
  generatedAt: string
  profile: string[]         // nhãn mô tả hoạt động
  edition: Edition
  entityKind: EntityKind
  stage: ProductStage
  flowKind: FlowKind
  sanctionRefs: string[]    // mã tiêu chí, không phải mã nghị định
  counts: Record<Status, number>
  firstThree: string[]
  findings: Finding[]
  disclaimer: string
}
type Outcome = {mode:'OUT'|'UNSURE'|'BLOCKED'}
  | {mode:'INCOMPLETE', errors:string[]}
  | {mode:'REPORT', report:Report}
declare function normalize(a:Answers): {visible:string[], answers:Answers}
declare function evaluate(a:Answers, now:Date, flow:FlowKind): Outcome
declare function makePdf(report:Report): Promise<Uint8Array>
```

Mã câu, mã quy tắc và giá trị đáp án được kiểm tra khi nạp. `now` được truyền vào để kiểm thử, không lấy từ trường người dùng tự nhập. Chỉ tạo `generatedAt` một lần khi dựng báo cáo, theo ISO 8601 có múi giờ. Không băm câu trả lời để làm mã báo cáo. Nếu cần nhận diện, chỉ ghi mã phiên bản chung.

## 3. Kiểu dữ liệu, nhánh và kiểm tra hợp lệ

### Cấu trúc đầu vào

Mỗi câu có `id, title, when, options, help`. Mọi lựa chọn là mã chuỗi và nhãn tiếng Việt. Không có nhập tự do. Chọn Có cho câu có nhiều thành phần chỉ khi đáp ứng tất cả, trừ câu ghi rõ “ít nhất một”. Có một thành phần chắc chắn thiếu thì chọn Không. Chưa kiểm tra đủ để khẳng định thì chọn Chưa rõ. Quy tắc này phải hiện như hướng dẫn dùng chung.

- `Y` và `N` là Có và Không. `NO` là một mã riêng trong X01 và A09. `U` luôn là Chưa rõ. Khi không có khóa là chưa trả lời hoặc câu bị ẩn. Phân biệt hai trường hợp bằng danh sách câu hiện.
- Câu ẩn không được lưu. Khi đọc biểu thức, khóa vắng và `U` đều cho giá trị logic U. Trước khi xuất kết quả, mọi câu đang hiện phải có lựa chọn tường minh. Không tự ghi U thay người dùng.
- `S03` dùng miền riêng `ORG | HOUSEHOLD | INDIV | U` cho tư cách chủ thể vận hành. `S04` dùng miền riêng `LIVE | PRE_BETA | U` cho giai đoạn đối với người dùng thật. `D02=UNSET` là biết chắc chưa phân loại, khác với `D02=U`. Trong E06 và X06, `OLD` chỉ dùng nếu xác nhận hồ sơ đúng loại đã được tiếp nhận trước 01/01/2026 và bao phủ hoạt động. `SENT` ghi nhận việc lập, giữ sẵn và gửi theo cơ chế mới. `MISSING` là còn thiếu một trong các việc đó.
- Ở A06, `OLD` chỉ thời điểm hệ thống AI hoạt động trước 01/03/2026. Không dùng chung kiểu enum cho các câu khác nghĩa dù trùng nhãn mã. Các bước hiển thị lần lượt là S, D, P, E, C cùng A, X, N cùng H.
- Một tiêu chí có `id, title, scope, exempt, review, check, cites, owner, action, evidence, completion, priority, note`. Các tham chiếu `{source,pin}` ghép với `sources[source]` để hiện tên, số hiệu, điều, khoản, điểm nếu có và URL. Không tự tách số từ văn bản để tính kết quả.

### Ngôn ngữ biểu thức giới hạn

| JSON | Ngữ nghĩa |
|---|---|
| `true`, `false` | Hằng T hoặc F. |
| `["in","P02","CTRL","BOTH"]` | T nếu giá trị đã biết nằm trong tập, F nếu đã biết và ngoài tập, U nếu vắng hoặc chưa rõ. |
| `["ref","controller"]` | Tham chiếu điều kiện đã đặt tên. Không cho phép chu trình. |
| `["not",e]` | Đảo T và F. Giữ nguyên U. |
| `["all",a,b,...]` | Có F thì F. Tất cả T thì T. Còn lại U. |
| `["any",a,b,...]` | Có T thì T. Tất cả F thì F. Còn lại U. |

Chỉ nhận sáu dạng trên. Không `eval`, không biểu thức JavaScript, không API ngoài. Kiểm tra lược đồ ở bước dựng, sau đó bác bỏ khóa JSON trùng, ID trùng, mã lựa chọn không có trong câu, so trực tiếp với U, nguồn không tồn tại, URL ngoài danh sách duyệt, tham chiếu vòng và điều kiện hiện phụ thuộc chính câu đó hoặc câu phía sau. Kiểm tra cả tham chiếu gián tiếp qua `ref`. Mỗi câu ngoài S01 phải ảnh hưởng đến ít nhất một kết quả hoặc một kiểm tra mâu thuẫn. Kiểm tra tất cả tiêu chí có thể được kích hoạt bằng một tình huống hợp lệ.

### Thuật toán cập nhật một lượt

1. Chặn sự kiện sửa câu ẩn, ID không nhận diện hoặc mã đáp án ngoài miền. Ở kiểm thử dữ liệu nhập hoàn chỉnh, từ chối khóa lạ. Với thao tác sửa nhánh hợp lệ, chấp nhận rằng trạng thái cũ có thể còn đáp án cần bỏ.
2. Tạo bản đồ rỗng. Đưa S01 vào trước. Chỉ khi S01=Y mới duyệt phần còn lại theo thứ tự mảng. Cổng này áp dụng cả cho các câu có `when=true`.
3. Tính `when` và `skipWhen` (nếu có) với bản đồ mới. Chỉ khi `when=T` và `skipWhen≠T` câu mới hiện. Sao chép lựa chọn còn hợp lệ (không bị `disallowWhen=T` chặn) của câu hiện vào bản đồ. Nếu câu bị ẩn hoặc lựa chọn cũ bị `disallowWhen=T` vô hiệu hóa khi quay lại sửa câu trước, không sao chép. Thứ tự phụ thuộc chặt nên một lượt là đủ. Tính lại từ đầu khi sửa để tránh dùng bộ nhớ đệm cũ.
4. Nếu quay lại nhánh đã xóa, bắt đầu từ trống. Khi thay đổi một dữ kiện nhưng giữ cùng câu con, giữ đáp án và cho người dùng kiểm tra trên SUMMARY. Đánh dấu những câu con phụ thuộc câu vừa sửa để dễ soát.
5. Trước đánh giá, kiểm tra cổng S01 rồi tới câu hiện còn trống. Không còn bước chặn mâu thuẫn `CONFLICT`: mọi điểm chưa khớp cũ (`V1–V4`) đã bị triệt tiêu bằng cấu trúc `when`, `skipWhen` (`E03`, `D06`) và `disallowWhen` (`X01.FZONE`) — được chứng minh bởi định lý Lean 4 `L19_zero_contradictions`.
6. Đánh giá tất cả tiêu chí của cấu hình từ cùng bản đồ chuẩn hóa. Không dừng ở tiêu chí đầu tiên. Sau khi gom kết quả, nếu tổng sáu nhóm khác `profiles[edition].rules.length` (44 hoặc 49) hay một mã bị lặp, dừng hiển thị và báo lỗi nội dung.

| Trường hợp cũ | Cách phòng ngừa bằng thiết kế ở hợp đồng v4 (ADR-004) |
|---|---|
| `V1` (`P03=Y, P02∈{BOTH,PROC}` ↔ `E03=N`) | Đưa `flowDirectSensitive` vào `excluded` và ẩn êm `E03` bằng `skipWhen=flowDirectSensitive`. |
| `V2` (`D06=N` ↔ `X01=ABROAD ∨ X03=Y`) | Dời `D06` sang Bước 6 ngay sau `X03`, ẩn êm bằng `skipWhen=xBorderSpecialImplied` và mở rộng `DL07` gồm `X01=ABROAD ∨ X03=Y ∨ D06=Y`. |
| `V3` (`X04=Y` ↔ `A01=Y`) | Đưa `A01=N` vào `when` của `X04` và vị từ `employeeOnly` để tự ẩn `X04` khi có hoặc chưa rõ AI. |
| `V4` (`C01=N` ↔ `X01=FZONE`) | Khóa lựa chọn `X01.FZONE` bằng `disallowWhen=(C01=N)`, hiển thị **Lựa chọn tạm khóa** kèm nút 1 chạm đổi sang *Có dùng đám mây* ở Bước 5; tự xóa `X01=FZONE` nếu quay về Bước 5 chọn `C01=N`. |

Không tự ý đổi lựa chọn của người dùng một cách âm thầm; mọi thao tác đồng bộ (như đổi Bước 5 sang Có dùng đám mây từ lựa chọn tạm khóa ở Bước 6) đều do người dùng chủ động bấm xác nhận.

## 4. Hợp đồng quyết định

Với mỗi tiêu chí, tính bộ `(scope, exempt, review, check)`. Lần lượt là điều kiện kích hoạt, ngoại lệ hẹp, tình huống cần chuyên gia và việc đã thực hiện. Áp từ dòng trên xuống, dấu * nhận cả ba giá trị.

| scope | exempt | review | check | Kết quả | Số tổ hợp |
|---|---|---|---|---|---:|
| F | * | * | * | NA | 27 |
| U | * | * | * | UNKNOWN | 27 |
| T | U | * | * | UNKNOWN | 9 |
| T | T | * | * | EXEMPT | 9 |
| T | F | U | * | UNKNOWN | 3 |
| T | F | T | * | REVIEW | 3 |
| T | F | F | U | UNKNOWN | 1 |
| T | F | F | F | GAP | 1 |
| T | F | F | T | OK | 1 |

Ba điểm dễ sai cần ghi thành kiểm thử bắt buộc.

- Nếu chỉ một thành phần trong phép HOẶC đã đúng, toàn điều kiện có thể đã đúng dù thành phần khác là U. Ví dụ X03=Y và X02=U vẫn kích hoạt nhánh chuyển. Nếu một điều kiện loại trừ đã đúng, hai điều kiện loại trừ còn lại chưa rõ không khôi phục ngoại lệ.
- Khi điều kiện kích hoạt chính là U, không được trả NA. Khi kích hoạt T và ngoại lệ U, không thể trả OK hay GAP. Một trường ẩn thiếu dữ kiện không được ghi đè kết luận đã xác định độc lập.
- Các tiêu chí chỉ nhằm chuyển rà soát có `review=true, check=false`. Chúng chỉ có thể cho REVIEW, UNKNOWN, NA hoặc EXEMPT nếu có ngoại lệ. Không bao giờ ghi “Đã thực hiện” cho việc chưa được mô hình hóa.

**Ví dụ XB01.** Khi P01=Y và có bất kỳ đường chuyển nào ở X01, X02, X03, xét ngoại lệ lưu dữ liệu người lao động trên cloud. Nếu không thuộc trường hợp đó, X05=Y dẫn tới REVIEW, X05=U dẫn tới UNKNOWN. Nếu X05=N mới xét X06. OLD hoặc SENT dẫn tới OK ở đúng tiêu chí hồ sơ, MISSING dẫn tới GAP. Điều kiện `relief` của doanh nghiệp nhỏ không được đưa vào tiêu chí này. Khi không có cloud, biểu thức `cloud ∧ X04=Y` cho F dù X04 ẩn.

**Ví dụ hồ sơ xử lý.** HS02 dùng `controller`, ngoại lệ `relief` và E06. HS03 dùng vai trò chỉ xử lý và chuyển rà soát thỏa thuận. HS04 xem đầu mối tổ chức. HS05 chỉ xem tín hiệu cần cập nhật của hồ sơ đã gửi. Thiếu hồ sơ mới và có nghĩa vụ cập nhật hồ sơ cũ là hai vấn đề khác nhau.

### Hợp đồng năm tiêu chí mới và một tiêu chí sửa

Bảng dưới dùng với cổng chung mục 4. Chỉ xét các nhánh khi `scope=T`. Nếu scope bằng F hoặc U, áp dụng NA hoặc UNKNOWN theo thứ tự trước mọi điều kiện khác. Các mã này đều thuộc core và full. Phụ lục C có nguyên văn, Phụ lục D có đủ biểu thức và căn cứ. Thứ tự lưu A13–A14 ngay sau A04, AI08 ngay sau AI02 nhằm giữ nhánh bảo vệ dữ liệu hoạt động ở core.

| Mã | Khi thuộc phạm vi | Kết quả và câu bị ẩn |
|---|---|---|
| CN10 | Dữ liệu nhạy cảm và P13 là Y hoặc CHECK | P13=N loại phạm vi. CHECK → REVIEW, U → UNKNOWN. Chỉ Y mới hỏi P14. P14 Y/N/U → OK/GAP/UNKNOWN. Không đọc quốc gia hay X06. |
| CL05 | `cloudSigner` | C07 Y/N/U → OK/GAP/UNKNOWN. Không tính từ C06 hoặc nội dung luật điều chỉnh chung. |
| CL06 | `cloudSigner` | C08 Y/N/U → OK/GAP/UNKNOWN. Có đầu mối E07 không tự kết luận đã cung cấp thông tin. |
| CL07 | `cloudSigner` | C09 DONE/MISSING/CHECK/U → OK/GAP/REVIEW/UNKNOWN. Thiếu dữ kiện về thủ tục và có tranh luận phạm vi phải phân biệt. Chưa xác định phát sinh không trả GAP. |
| AI08 | `personalAI` | A13 FIRST hoặc CHECK → REVIEW, U → UNKNOWN, DUE mới hỏi A14. A14 Y/N/U → OK/GAP/UNKNOWN. Không sử dụng A06 thay mốc của kỳ hằng năm. |
| AN05 | `provider` | N07 N/U → GAP/UNKNOWN. Chỉ N07=Y mới hỏi N08. N08 Y/N/EARLY/U → OK/GAP/REVIEW/UNKNOWN. EARLY thể hiện chưa đủ thời gian quan sát theo cách kiểm tra của sản phẩm. |

**Giới hạn pháp lý và diễn giải.** Đối chiếu G Điều 7 khoản 2 và P Điều 17 trước khi áp dụng CN10. Giữ REVIEW nếu chưa rõ lưu trữ trên cloud có thuộc nghiệp vụ chuyển giao. G Điều 12 khoản 2 điểm a được tách thành ba nội dung. CL05 chỉ kiểm tra phần nêu trong hợp đồng, CL06 hỏi việc cung cấp thông tin, CL07 ghi nhận tự khai về thủ tục. Không bắt buộc ba nội dung đều phải nằm trong một điều khoản hợp đồng. CL04 tiếp tục giới hạn ở điểm b, c. Phải chỉ ra các điểm d, đ, e, g chưa được đánh giá trọn vẹn, kể cả khi CL03 kiểm tra một phần quyền truy cập. Với AI08 dùng G Điều 10 khoản 5 điểm đ. Cần người phụ trách xác định kỳ và chủ thể. Không tự tạo ngày trễ, kỳ miễn hoặc kết luận về mức phạt. AN05 chỉ kiểm tra loại nhật ký tại N Điều 25 khoản 2 điểm b và K Điều 20 khoản 3, không suy thời gian lưu từ ví dụ ABC.

**Phản ví dụ bắt buộc.** T69 cho CL04=OK, CL05=GAP. T75 cho AI01=OK, AI02=OK, AI08=GAP. T83 cho CN10=GAP, XB01=OK. T88 cho AN05=REVIEW dù N07=Y. T100 cho HS04=EXEMPT nhưng CL06=GAP và AI08=GAP. Bất kỳ cách rút gọn nào làm mất khác biệt này phải bị từ chối.

### Hợp đồng mở rộng chủ thể và giai đoạn ở bản 1.3

Các quy tắc sau áp cùng cổng chung mục 4 cho cả `core` và `full`. Khi `S03=ORG` và `S04=LIVE`, toàn bộ 48 tiêu chí bản 1.2 (43 ở `core`) giữ nguyên trạng thái và `AN07=NA`.

| Yếu tố | Điều kiện áp dụng | Kết quả và câu bị ẩn |
|---|---|---|
| `S03=HOUSEHOLD` | Hộ kinh doanh đã đăng ký tại Việt Nam | Ẩn `E01, E05, X04, N02–N08, H02–H05`. Vẫn hỏi `E02–E04` để xét loại trừ khoản 3 Điều 38 (`HS02–HS05` được `EXEMPT` khi `¬excluded`, mất miễn trừ ngay khi `E02/E03/E04=Y`). `XB01` không hưởng miễn trừ `relief` và không tự dùng `employeeOnly`. `AN01–AN06=NA`, `HT01–HT02=NA`; `N01=Y → AN07=REVIEW`, `H01=Y → HT03=REVIEW`. |
| `S03=INDIV` | Cá nhân hoặc nhóm nhỏ chưa lập pháp nhân / chưa đăng ký hộ kinh doanh | Ẩn `E01, E03–E07, X04, N02–N08, H02–H05`. `relief=F` và `employeeOnly=F` (không tự miễn `HS02–HS05` hay `XB01`). `HS02` (khi `controller`) và `HS04` (khi `personal`) trả `REVIEW`. `anyFile` loại nhánh `E06` bằng `¬isIndiv` để không tạo `HS05=UNKNOWN` giả khi không có hồ sơ chuyển. `AN01–AN06=NA`, `HT01–HT02=NA`; `N01=Y → AN07=REVIEW`, `H01=Y → HT03=REVIEW`. `DL01–DL07, CN01–CN10, CL01–CL07, AI01–AI08, XB01, SC01` vẫn đánh giá đầy đủ. |
| `S03=U` | Chưa xác định tư cách chủ thể | Ẩn các câu phụ thuộc `isOrg`, `smallGroup`, `¬isIndiv`. Các tiêu chí phụ thuộc chủ thể (`HS02, HS04, AN01–AN07, HT01–HT03`, và `XB01` khi `cloud=T`) trả `UNKNOWN` với câu gốc `S03`. Không tự suy `ORG`, `HOUSEHOLD` hay `EXEMPT`. |
| `S04=PRE_BETA` | Sắp mở beta cho người dùng thật | Ẩn `A13–A14` và `N08`. `AI08` (khi `personalAI`) trả `REVIEW`. Với `ORG` và `N01=Y`, `N07=N → AN05=GAP`, `N07=Y → AN05=REVIEW`. Các yêu cầu cần chuẩn bị trước ra mắt (`CN01–CN10, CL01–CL07, AI01–AI04, XB01, DL01–DL04`) vẫn giữ trạng thái `GAP` nếu chưa làm, gắn biến thể trước ra mắt và `sanctionRefs=[]`. |
| `S04=U` | Chưa rõ giai đoạn người dùng thật | Ẩn `A13–A14` và `N08`. `AI08` (khi `personalAI`) và `AN05` (khi `ORG, N01=Y, N07=Y`) trả `UNKNOWN` với câu gốc `S04`. Không gắn `sanctionRefs` khi chưa xác nhận `LIVE`. |

**Giới hạn pháp lý và diễn giải bản 1.3.** Điều 1, 2 và 20 Luật 91, Điều 3 Luật 60, Điều 3 Luật 134 và Điều 10, 12 NĐ 356 áp dụng cho cả tổ chức và cá nhân. Khoản 3 Điều 38 Luật 91 và Điều 41 NĐ 356 nêu đích danh “Hộ kinh doanh, doanh nghiệp siêu nhỏ” nên không mở rộng tự động sang cá nhân hoặc nhóm chưa đăng ký (`S03=INDIV`). Điểm b khoản 6 Điều 20 Luật 91 dùng chữ “Cơ quan, tổ chức” nên `employeeOnly` chỉ bật cho `S03=ORG` (hộ kinh doanh muốn đối chiếu chọn `X05=Y` để rà riêng). Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể “doanh nghiệp”, còn Điều 31 NĐ 331 gắn chủ quản hệ thống thông tin với người đứng đầu cơ quan, tổ chức; vì vậy cá nhân và hộ kinh doanh được chuyển rà riêng tại `AN07` và `HT03` thay vì tự áp nghĩa vụ của doanh nghiệp hoặc bỏ trống.

**Phản ví dụ bắt buộc bản 1.3.** `T101` (`PRE_BETA`) và `T102` (`LIVE`) chứng minh `sanctionRefs` tắt khi `PRE_BETA` và bật khi `LIVE` trên cùng cấu hình. `T103` và `T104` chứng minh hộ kinh doanh được `HS02=EXEMPT, HS04=EXEMPT` nhưng vẫn `XB01=GAP`, và mất ngay miễn trừ khi dính dữ liệu nhạy cảm `E03=Y`. `T109` và `T110` chứng minh chỉ dùng AI viết mã không kích hoạt nhánh AI, còn đưa dữ liệu thật của người dùng beta vào công cụ AI kích hoạt `SC01`, `AI01`, `XB01`. `T118` chứng minh cá nhân không chuyển xuyên biên giới cho `HS05=NA`, không trả `UNKNOWN` giả.

## 5. Kiểm chứng bằng Lean 4

### Mô hình hóa quy định trong Lean

**Quy tắc sau khi khởi tạo có một nơi định nghĩa duy nhất trong mã Lean.** `data/catalog.json` là bản mô tả của đặc tả và dữ liệu mẫu để bắt đầu. Ở lần triển khai đầu, chuyển các điều kiện, câu hỏi, quan hệ và trích dẫn thành giá trị Lean có kiểu. Có thể sinh mã khởi tạo một lần rồi soát từng mục. Từ đó, đội phát triển sửa ngữ nghĩa ở `policy/Law` và các mô-đun Lean liên quan. Tách các chuỗi tiếng Việt ra theo ID. Sinh lại phần logic trong danh mục để so sánh với hợp đồng đã duyệt, không đồng thời duy trì một bộ điều kiện riêng trong JSON hoặc TypeScript. Không tự lấy kết quả từ mô hình để sửa các ca chuẩn.

| Kiểu cần xây | Thành phần tối thiểu | Ràng buộc |
|---|---|---|
| `SourceId`, `Pin` | Mã nguồn, bản văn bản, điều, khoản, điểm hoặc mục phụ lục, ngày đầu và ngày kết thúc nếu có | Mã hữu hạn, không dùng chuỗi trống. Nguồn dự kiến chỉ được chứa trong lịch theo dõi. Vị trí dẫn dạng văn bản phải được tách thành danh sách vị trí riêng khi nhập mô hình. |
| `FactId`, `Choice q`, `Env` | Mã câu, miền đáp án theo câu, trạng thái vắng hoặc đã khai | `in` chỉ nhận lựa chọn thuộc câu đó. Hỏi dữ kiện thực tế, giữ U khác vắng ở bước hoàn tất. |
| `Subject`, `NormId` | Vai trò theo từng chế độ, ID nội bộ ổn định, phiên bản | Phân biệt chủ quản dữ liệu, chủ quản hệ thống, bên kiểm soát, bên xử lý, bên chuyển, nhà cung cấp và bên triển khai AI. Một hoạt động có thể đồng thời mang nhiều vai trò. |
| `Norm` | ID, chủ thể, nguồn, loại yêu cầu, sự kiện, thời điểm, điều kiện thuộc diện, ngoại lệ, điều kiện cần rà soát, việc đã làm, mã hành động và minh chứng | Có ít nhất một căn cứ chính. Nghĩa vụ, trường hợp phải rà riêng và chỉ dẫn chế tài là ba kiểu riêng. Với yêu cầu có hạn, lưu sự kiện gốc và chỉ dẫn thời hạn. |
| `Relation` | Quan hệ sửa, thay thế, ngoại lệ giới hạn, chuyển tiếp, dẫn chiếu | Ghi rõ đích là khoản hoặc nghĩa vụ. Chỉ áp dụng trên phạm vi đã duyệt. Nếu hai cách hiểu xung đột mà chưa phân định thì chuyển rà riêng hoặc chặn phát hành tiêu chí. |
| `Criterion` | Mã kết quả, tập nghĩa vụ liên quan, bốn biểu thức, thứ tự, gợi ý | Một mã chỉ phát một kết quả. Chỉ gộp các yêu cầu cùng tình huống đã giải thích được cách trả lời. Không suy từ câu trả lời gộp ra hành vi vi phạm riêng. |
| `Coverage` | Mỗi vị trí pháp lý có trạng thái `modeled`, `manualReview`, `outOfScope` hoặc `pending` | Ghi phần đã diễn giải, giới hạn, người duyệt và ca phản ví dụ. Cấm lấy số văn bản làm tỷ lệ bao phủ. Tách trạng thái mô hình khỏi trạng thái duyệt. |

**Ví dụ làm trước cho XB01.** Tạo ba điều kiện theo P Điều 20 khoản 1 điểm a, b, c cho vị trí lưu, người nhận và nền tảng. Gộp bằng `any` rồi ràng buộc dữ liệu cá nhân để có `xBorder`. Điều kiện này dẫn tới nghĩa vụ hồ sơ ở khoản 2, trường hợp đặc biệt ở khoản 6, phần giải thích ở G và sửa thủ tục ở M. Đặt `employeeOnly` làm ngoại lệ đúng mục tiêu XB01. Với các trường hợp khác, `otherException` chuyển rà soát trước khi đọc X06. Giữ hai mốc tiếp nhận tại P Điều 39 và M Điều 49 dưới dạng chỉ dẫn riêng. Không tính hạn nếu thiếu ngày. Ở T01, bốn giá trị là `T,F,F,F`. Kết quả GAP dẫn tới gợi ý tra V Điều 56. Thay X06 bằng U thì chỉ còn UNKNOWN, không còn gợi ý chế tài.

**Ví dụ giao thoa.** Tách tập dữ liệu thuần phi cá nhân khỏi tập đồng thời có dữ liệu cá nhân và thuộc danh mục Q. Đọc H Điều 16 khoản 2 theo G Điều 42 khoản 3. Với phần giao thoa đủ điều kiện, DL07 dẫn rà soát, DL06 không sinh thêm yêu cầu cho cùng phần dữ liệu đó. HS02 và XB01 vẫn được đánh giá độc lập. Khi không tách được luồng, ghi rõ phần cần pháp chế xác minh.

**Luồng kiểm tra một thay đổi.** Gắn từng `NormId` với vị trí trong sổ nguồn, mã câu có tác động, quy tắc, hành động, ca đúng và ca sát biên. Trước duyệt, nối lại bằng khóa `(ruleId, source, pin)` thay vì dựa vào số thứ tự dòng CSV. Với Z dùng mã nguồn và vị trí dự kiến. CI dừng khi phát hiện nguồn hết hiệu lực, thiếu mốc sửa đổi, mã chưa có nội dung, quan hệ đích rỗng, trích dẫn chưa duyệt hoặc sai khác danh mục không được chấp thuận. Bản nội bộ cho phép pending và chặn xuất bản công khai.

### Biểu diễn và biên dịch

Từ các định nghĩa trên, tạo danh mục hữu hạn trong Lean. Mỗi câu đã biết miền đáp án. Mỗi quy tắc là bốn cây biểu thức đã liên kết ID. Chữ ký dưới đây mô tả hợp đồng cần viết, chưa phải mã đã kiểm chứng.

```lean
inductive Tri where | f | t | u
inductive Result where | na | unknown | exempt | review | gap | ok
-- eval    : Env → Expr → Tri
-- decide  : Tri → Tri → Tri → Tri → Result
-- compile : Expr → TableGraph
-- run     : Env → TableGraph → Tri
```

Phần triển khai tối thiểu dùng các bảng nhỏ, tránh duyệt tích tất cả 74 miền đáp án.

1. Lean sinh một nút hằng hoặc bảng theo từng phép thử `in`. Miền đầu vào của nút đọc câu là các mã lựa chọn, gồm U. Thiếu khóa khi đánh giá biểu thức đi cùng hàng U, nhưng vẫn phải kiểm tra hoàn tất riêng trước đó.
2. Tham chiếu dùng lại một nút đã sinh. Thu gọn `all` và `any` thành chuỗi nút nhị phân theo thứ tự trái sang phải. Với mỗi phép NOT có 3 hàng, AND hoặc OR có 9 hàng. Dùng lại cùng bảng toán tử khi được. Mọi tham chiếu chỉ trỏ tới nút trước.
3. Sinh bảng quyết định 81 hàng từ chính hàm `decide` và danh sách bốn nút đầu ra của mỗi tiêu chí. Cũng sinh nút điều khiển `when` và các mâu thuẫn. Mã web chỉ đọc nút, ánh xạ mã đáp án, tra bảng và định dạng kết quả.
4. Đóng cùng nội dung đã duyệt, URL và thông tin phiên bản. Chỉ xuất một bản để trình duyệt sử dụng. Không đưa mã Lean, bộ dữ liệu thử hay một bộ quy tắc viết tay khác vào trang.

**Hợp đồng bảng dùng trên web.** Định dạng bảng mẫu là v4 (`schemaVersion=4`). Khi dựng bản thật, ghép bảng v4 với một tệp kê khai cùng phiên bản (`manifestVersion=4`) và tệp hướng dẫn (`guidance` phiên bản cấu trúc 2) theo hợp đồng bên dưới. Mọi chỉ số bắt đầu từ 0. Mã logic có thứ tự `F=0, T=1, U=2`. Bảng một chiều dùng chỉ số đầu vào, hai chiều dùng `3*left+right`. Bảng kết quả dùng `27*scope + 9*exempt + 3*review + check`. Bản ghi có `schemaVersion, release, asOf, validFrom, validUntilExclusive, state, timezone, sources, statusLabels, tables, nodes, questions, rules`; câu hỏi có thể mang `skipWhen`, từng lựa chọn có thể mang `disallowWhen` (không còn mảng `conflicts`). Các vị trí chứa biểu thức trong câu hỏi, điều kiện ẩn và tiêu chí trở thành chỉ số nút. Đối tượng `predicates` không cần phát hành. Thay vào đó, giữ liên kết từ nút về mã câu để giải thích.

| Thành phần | Dạng dữ liệu cụ thể |
|---|---|
| `tables` | `not:Tri[3]`, `and:Tri[9]`, `or:Tri[9]`, `decide:Status[81]`. Giá trị đầu ra là chuỗi mã. |
| Nút hằng | `{"op":"const","value":"T"}` |
| Nút theo câu | `{"op":"read","q":"P01","byCode":{"Y":"T","N":"F","U":"U"}}`. Phải có đủ các mã đúng miền của câu. |
| Nút một đầu vào | `{"op":"not","arg":2}` |
| Nút hai đầu vào | `{"op":"and","left":2,"right":5}` hoặc `or`. Giữ thứ tự toán hạng để giải thích ổn định. |
| Đầu ra | Mỗi câu có `when` là ID nút. Mỗi lỗi có `when`. Mỗi tiêu chí có bốn ID nút như mục 4. Các trường văn bản giữ nguyên. |

**Tệp kê khai phát hành.** Sinh cùng một lần với bảng. Gồm `manifestVersion=4`, `release`, `edition`, `asOf`, `validFrom`, `validUntilExclusive`, `state`, `reviewed`, `enableZ`, `reconciledZ`, `sources`, `ruleIds`, `questionIds`, `sanctions` và hai trường `policySha256`, `guidanceSha256`. Các trường nguồn, mã, ánh xạ lấy từ mô hình đã lọc. `sources` ở đây là danh sách ID, còn bảng chứa dữ liệu nguồn theo ID. `policySha256` là SHA-256 của byte bảng cuối cùng, không tự băm chính tệp kê khai. Đối chiếu nội dung trùng giữa hai tệp trước khi chạy. Đóng bảng, tệp kê khai và guidance cùng phiên bản vào bản web. Dùng `integrity` là kết quả kiểm tra thực tế, cấm tin một cờ tự khai từ gói.

Trình đọc phải từ chối chỉ số âm, trỏ sai miền, mã trạng thái không biết, đồ thị vòng hoặc bảng thiếu hàng. Dùng phép thử tại chỉ số 27, 28 và 29, lần lượt phải ra GAP, OK, UNKNOWN. Không dùng phép ép kiểu đúng hoặc sai của JavaScript cho chuỗi `"F"`.

### Các mệnh đề phải có chứng minh trước khi ra mắt

| ID | Phát biểu bắt buộc | Cách xác minh |
|---|---|---|
| L1 | Mỗi bộ bốn giá trị nhận một kết quả duy nhất, đủ 81 tổ hợp. | Hàm thuần tổng, vét cạn kiểu hữu hạn và đối chiếu ma trận tham chiếu. |
| L2 | `decide a e r c = ok ↔ (a=t ∧ e=f ∧ r=f ∧ c=t)`. Tương tự GAP với c=f. | Phân trường hợp bốn biến. |
| L3 | NA khi và chỉ khi a=f. EXEMPT khi và chỉ khi a=t và e=t. REVIEW khi và chỉ khi a=t, e=f, r=t. | Chứng minh riêng từng tương đương. Kiểm tra không có hai trạng thái cho một bộ đầu vào. |
| L4 | Với biểu thức hợp lệ và môi trường đúng kiểu, `run env (compile expr) = eval env expr`. | Quy nạp cấu trúc biểu thức, chứng minh đúng cho nút thử, phép phủ định, phép gộp và tham chiếu đã giải. |
| L5 | Nếu hai môi trường trùng trên tập câu mà biểu thức đọc, kết quả bằng nhau. | Quy nạp trên biểu thức. Áp dụng cho XB01 với thay đổi chỉ ở E01–E05 trên cùng dữ liệu chuyển. |
| L6 | Với danh mục cụ thể, ngoại lệ doanh nghiệp chỉ có thể tác động đến HS02–HS05. Câu trả lời về lưu trong nước không quyết định XB01. | Kiểm tra tập phụ thuộc đã mở rộng của từng tiêu chí, kể cả điều kiện hiện. Chứng minh trên dữ liệu danh mục được sinh cùng phiên bản. |
| L7 | Mọi quy tắc đang chạy đều dùng nguồn đúng cấu hình và nằm trong khoảng hiệu lực đã định. Z không thể hoạt động trước ngày hẹn. | Chứng minh điều kiện lọc theo ngày, tách ngày hiệu lực khỏi cờ phê duyệt. |
| L8 | Chiếu full xuống core giữ kết quả từng mã chung (44 mã) trên đầu vào hợp lệ tương ứng. | Kiểm tra tập phụ thuộc rồi áp dụng L5 cho bốn cây của từng mã. Tách số đếm và thứ tự ưu tiên. |
| L9 | Liên kết chế tài chỉ tồn tại cho mã có ánh xạ, kết quả GAP và `S04=LIVE` (không gắn khi `S04=PRE_BETA` hoặc `S04=U`). Bỏ liên kết không thay kết quả. | Chứng minh trên hàm gắn liên kết sau quyết định và kiểm tra biên `T101`, `T102`, `T116`. |
| L10 | Trên tập đã xác định là dữ liệu cá nhân, DL06 không cùng kích hoạt với DL07. Đổi vai trò AI không tạo ngoại lệ hồ sơ chuyển. | Giải các biểu thức thực tế của phiên bản và xét các trường hợp có thể đạt. |
| L11 | Với `personalAI=T`, AI08 là OK khi và chỉ khi `S04=LIVE`, `A13=DUE` và `A14=Y`. Cả `S04=PRE_BETA` và `A13=FIRST` đều cho REVIEW, không thể cho GAP. | Khai triển điều kiện. Chứng minh thay đổi A02, A06 độc lập với AI08 khi giữ dữ kiện liên quan. |
| L12 | Với cùng `cloudSigner=T`, kết quả CL04 không quyết định CL05. Thay đổi một trong C06–C09 không đổi ba mã còn lại. | L5, phụ thuộc sau khi giải tham chiếu và phản ví dụ T69, T71. |
| L13 | AN05=OK kéo theo `S03=ORG`, `S04=LIVE`, `N01=Y`, `N07=Y`, `N08=Y`. Khi `S03=ORG, N01=Y, N07=Y`, cả `S04=PRE_BETA` và `N08=EARLY` chỉ cho REVIEW. | Phân trường hợp và chứng minh không suy lịch sử từ cấu hình. |
| L14 | Khi dữ liệu nhạy cảm đã xác định và P13=CHECK, CN10=REVIEW. X04 không quyết định CN10, P13 không quyết định XB01. | Chứng minh độc lập khi các dữ kiện chung được giữ nguyên. |
| L15 | Xóa toàn bộ dữ liệu trình bày (gồm 4 nhóm luồng, 13 biến thể và 8 gợi ý vận hành) không thay đổi các trạng thái, số đếm, thứ tự ưu tiên hoặc liên kết chế tài của mô hình thuần. | Tách tham số đánh giá khỏi mô hình hiển thị. Kiểm thử tích hợp TypeScript để xác nhận phần ngoài Lean. |
| L16 | Với mọi môi trường hợp lệ có `S03=ORG` và `S04=LIVE`, trạng thái toàn bộ 48 tiêu chí bản 1.2 (43 ở `core`) giữ nguyên như bản 1.2 và `AN07=NA`. | Khai triển trực tiếp trên `S03=ORG, S04=LIVE` và đối chiếu hồi quy 100 ca cũ `T01–T100`. |
| L17 | Với `S03=INDIV`: `relief=F`, `employeeOnly=F`, `HS02` (khi `controller`) và `HS04` (khi `personal`) là REVIEW. Với `S03=HOUSEHOLD`: `relief=T ↔ ¬excluded` và `XB01` độc lập với `relief`. Với `S03 ∈ {HOUSEHOLD, INDIV}`: `AN01–AN06=NA`, `HT01–HT02=NA`, `N01=Y → AN07=REVIEW`, `H01=Y → HT03=REVIEW`. | Phân trường hợp trên `S03`, kiểm tra tập phụ thuộc sau giải tham chiếu và đối chứng `T103–T109`, `T118`. |
| L18 | Với `S04=PRE_BETA`: `sanctionRefs=[]`; `personalAI=T → AI08=REVIEW`; `(S03=ORG ∧ N01=Y ∧ N07=Y) → AN05=REVIEW`; đồng thời không tự xóa `GAP` của `CN01–CN10`, `CL01–CL07`, `AI01–AI04`, `XB01`, `DL01–DL04`. | Phân trường hợp trên `S04` và đối chứng `T101`, `T111`, `T113–T114`. |

Kiểm tra L6 theo nghĩa **ngoại lệ**. E02 còn trực tiếp kích hoạt HS01 về kinh doanh dịch vụ. Mệnh đề chỉ giới hạn ảnh hưởng của điều kiện `relief`, không giới hạn mọi đáp án của nhóm E. So sánh môi trường hợp lệ, giữ nguyên các trường liên quan khác. Điều kiện `P03`, `P02` và `E03` từng tạo `V1` ở bản v3; từ v4 `E03` bị ẩn theo cấu trúc nên `V1` không còn xuất hiện (L19).

**Tránh chứng minh nhầm đối tượng.** Đặt các định nghĩa trong mô-đun Lean thuần, kiểm lại khi thay đổi và dùng cùng giá trị để đánh giá trực tiếp và xuất bảng. Nếu dùng hàm kiểm tra hữu hạn, phải nêu nó kiểm tra tính chất gì và chứng minh hàm đó suy ra tính chất mong muốn. Không coi một mệnh đề về vài ca mẫu là chứng minh tổng quát. Không dùng `sorry`, `admit`, tiên đề tự thêm hoặc bước tin kết quả biên dịch để thay chứng minh. Trong CI, dùng `#print axioms` cho các định lý công bố, chỉ chấp nhận danh sách con của `propext`, `Classical.choice`, `Quot.sound`. Lưu log gắn với phiên bản.

**Điều nằm ngoài chứng minh.** Tính đúng của bản dịch từ luật, việc xác định vai trò, dữ liệu tự khai, trình đọc JSON, mã xuất tệp, trình duyệt, ngày trên thiết bị và nội dung PDF vẫn cần rà soát hoặc kiểm thử. Chỉ khi có kết quả kiểm tra tự động (CI) mới được viết “Lean 4 đã kiểm chứng các tính chất logic được công bố cho phiên bản này”. Trang phương pháp liên kết danh sách định lý và mã phiên bản. Tài liệu kỹ thuật chính thức gồm [kiểm tra chứng minh Lean](https://lean-lang.org/doc/reference/latest/ValidatingProofs/) và [Lake](https://lean-lang.org/doc/reference/latest/Build-Tools-and-Distribution/Lake/).

## 6. Giải thích, xếp việc và PDF

### Tạo dấu vết

Giữ mã câu và cạnh đồ thị cạnh mỗi giá trị. Với `all` ra F lấy các nhánh F, với `any` ra T lấy các nhánh T. Nếu kết quả là U lấy những nhánh U và điều kiện đã biết cần cho ngữ cảnh. Các trường hợp còn lại lấy toàn bộ nhánh quyết định. `not` dùng dấu vết của con. Hợp nhất theo thứ tự câu, loại trùng. Dừng dấu vết quyết định tại cột đầu tiên xác định kết quả theo mục 4.

Nếu gặp một lá không hiện, lần ngược `when` về câu cha đang hiện có U. Không hướng dẫn người dùng sửa câu bị ẩn. Nếu không tìm thấy câu gốc cho UNKNOWN, coi là lỗi mô hình cần sửa trước khi phát hành. Với mỗi mã trong `missing`, hiện câu hỏi, gợi ý tra cứu và nút sửa. Nhóm các tiêu chí bị chặn bởi cùng một câu gốc khi hiển thị, vẫn giữ số đếm từng tiêu chí. Nếu nhiều gốc, sắp mã câu theo thứ tự khảo sát.

| Trạng thái | Câu giải thích do mẫu cố định tạo |
|---|---|
| GAP | Nêu điều kiện kích hoạt, việc được khai còn thiếu, việc cần làm và tài liệu nên kiểm tra. |
| UNKNOWN | Nêu điều đã biết, câu còn thiếu và phương thức xác minh. Chỉ gợi ý hành động khắc phục dưới dạng có điều kiện. |
| REVIEW | Trình bày dấu hiệu và câu hỏi cụ thể để pháp chế hoặc chuyên gia giải quyết. |
| OK | Nhắc đúng nội dung được khai, giới hạn kiểm tra và bằng chứng nên giữ. Không khẳng định đã xem tài liệu. |
| EXEMPT | Nêu dữ kiện tạo ngoại lệ, điều khoản, phạm vi và những nghĩa vụ vẫn độc lập. Không in hành động mặc định như một lệnh phải thực hiện. |
| NA | Nêu điều kiện không được kích hoạt, chỉ dẫn xem lại nếu hoàn cảnh thay đổi. |

**Xếp thứ tự.** Chỉ đưa GAP, REVIEW và UNKNOWN vào danh sách hành động. Sắp theo `priority` tăng dần, sau đó GAP trước REVIEW trước UNKNOWN, rồi ID theo thứ tự ASCII tăng dần. Lấy tối đa ba mã đầu cho `firstThree`. Ưu tiên 0 chỉ dành cho tín hiệu sự cố, 1 là kiểm tra sớm, 2 là việc tiếp theo, 3 là cải thiện quy trình. Đây là lựa chọn sản phẩm, không ấn định thời hạn pháp luật hay mức phạt. Hiển thị số lượng theo kết quả gốc, không thay đổi khi lọc. Nếu cùng một câu gốc chặn nhiều việc ưu tiên, có thể hiện một nút sửa chung nhưng không đổi thứ tự ba mã.

**Xử lý thời hạn.** V1 không yêu cầu nhập ngày thực tế. Với HS02, nhắc 60 ngày từ ngày đầu xử lý theo khoản 1 Điều 21 Luật 91 nếu thuộc diện. Với XB01, nhắc 60 ngày từ ngày đầu chuyển theo khoản 2 Điều 20. Không đếm từ khi dùng công cụ, không suy “quá hạn” từ MISSING và không tự động cộng hai thời hạn. Với sự cố phải đọc đầy đủ điều kiện SC01. Không áp một mốc giờ cho mọi loại sự cố.

### Chỉ dẫn tra cứu chế tài

Duyệt theo thứ tự cố định CN05, CN06, HS02, XB01, DL01. **Chỉ khi `S04=LIVE`**, lọc các mã có `status=GAP`, giữ thứ tự trên trong `sanctionRefs`. Khi `S04=PRE_BETA` hoặc `S04=U`, đặt `sanctionRefs=[]` và không gắn trường `reference` cho bất kỳ thẻ nào (hiển thị một dòng ghi chú ở phần phạm vi rằng tra cứu chế tài chỉ bật khi đã có người dùng thật). Với từng mã trong `sanctionRefs`, gắn `reference` vào thẻ, hiển thị “Điều khoản cần đối chiếu thêm” cùng nội dung `guide`, nguồn và vị trí. PDF giữ cùng ý nghĩa. Không thêm thẻ kết quả, không đổi thứ tự ưu tiên, không tính mức phạt, không suy đoán đối tượng bị xử phạt. Mọi trạng thái khác đều bỏ trường `reference`.

| Mã | Nguồn | Vị trí | Việc xác minh |
|---|---|---|---|
| CN05 | V | Điều 43 khoản 1 điểm b, c, đ | Xác định cụ thể việc ép đồng ý, cài mặc định hoặc thiếu thông tin. |
| CN06 | V | Điều 43 khoản 1 điểm d | Phân biệt cơ chế xin đồng ý không kiểm chứng được với việc thất lạc một bản ghi. |
| HS02 | V | Điều 55 khoản 1 điểm a–b | Tách việc lập, duy trì và gửi. Đối chiếu ngày xử lý đầu tiên, ngoại lệ và chuyển tiếp. |
| XB01 | V | Điều 56 khoản 1 điểm a, b, đ | Phân biệt chưa lập, chưa sẵn sàng và chưa gửi. Xác nhận ngày đầu chuyển và ngoại lệ. |
| DL01 | W | Điều 1 khoản 2, Điều 2 khoản 2, Điều 9 khoản 1 điểm a, Điều 35 | Xác nhận hành vi, chủ thể có nghĩa vụ và thời điểm. Loại trừ phần thuộc nghị định xử phạt về an ninh mạng, bảo vệ dữ liệu cá nhân. |

### Hợp đồng hướng dẫn thực hiện

`data/guidance.json` có phiên bản cấu trúc 2, thuộc cùng bản phát hành với bảng v4. Trong bản thật, `guidanceSha256` kiểm tra đúng byte UTF-8 đã duyệt. Tệp kê khai ghép sai phiên bản, thiếu mã câu hay có hai biến thể cùng khớp phải chặn dựng. Các trường của nguồn hướng dẫn không thay đổi kết quả. Không có đường gọi mạng, biểu thức thực thi hay giá trị tự do trong hướng dẫn.

1. Tạo `status`, `trace`, `counts`, `firstThree` và `sanctionRefs` từ bảng. Chỉ gắn nội dung sau khi hoàn tất bước này. Sao chép `owner, evidence, action, completion, note` theo ID. Xây `why` bằng nhãn câu và câu trả lời quyết định theo thứ tự hiển thị. Kèm nút sửa cho câu đang hiện. Không hiển thị mã U, T hay F như câu chữ người dùng. Với `entityKind ∈ {HOUSEHOLD, INDIV}`, hiển thị thêm ghi chú hướng dẫn cách đọc vai trò chủ trì cho cá nhân hoặc nhóm nhỏ chưa có phòng ban riêng.
2. Lọc `variants` theo `rule`, `status` và toàn bộ cặp câu/đáp án ở `when` trên bản đồ đã chuẩn hóa. Chỉ thay `action` và `completion` nếu có đúng một biến thể. Không thay trạng thái. Bản 1.3 có **13 biến thể đôi một loại trừ nhau**:
   - `AI08` (`REVIEW`): `{S04: PRE_BETA}`, `{S04: LIVE, A13: FIRST}`, `{S04: LIVE, A13: CHECK}`.
   - `AN05` (`REVIEW`): `{S04: PRE_BETA, N07: Y}`, `{S04: LIVE, N07: Y, N08: EARLY}`.
   - `HS02`: (`REVIEW`, `{S03: INDIV}`) và (`GAP`, `{S04: PRE_BETA}`).
   - `HS04`: (`REVIEW`, `{S03: INDIV}`).
   - `XB01`: (`GAP`, `{S04: PRE_BETA}`).
   - `HT03` (`REVIEW`): `{S03: HOUSEHOLD}` và `{S03: INDIV}`.
   - `CN10`: (`REVIEW`, `{P13: CHECK}`).
   - `CL07`: (`REVIEW`, `{C09: CHECK}`).
   Tổ hợp khác giữ lời khuyên cơ sở.
3. Với GAP hiện “Việc cần làm” (khi `PRE_BETA` nhấn mạnh hoàn tất trước ngày mở beta) và “Khi nào coi là xong?”. Với REVIEW hiện “Việc cần xác minh” kèm mốc rà lại nếu đã biết. Với UNKNOWN đưa câu thiếu lên trước và nêu hướng khắc phục dưới điều kiện. Trạng thái OK hiển thị minh chứng nên giữ. EXEMPT chỉ nêu phạm vi ngoại lệ và các nghĩa vụ độc lập. NA chỉ nêu lý do. Không kết xuất hành động mặc định thành yêu cầu cho EXEMPT hoặc NA.
4. Với ba trạng thái đang mở, đặt `tipIds` bằng các mục `operationalTips` có `appliesTo` chứa mã thẻ, theo thứ tự mảng. Các trạng thái khác dùng `[]`. Bản 1.3 có **8 gợi ý vận hành**, gồm 4 mục từ bản 1.2 (sao lưu/khôi phục, đào tạo, kiểm tra đầu vào AI, trao đổi nhà cung cấp) và 4 mục dành cho nhóm làm sản phẩm bằng vibe coding:
   - `TIP_VC_PROMPT` (gắn `AI01, CN01, SC01`): Tách dữ liệu thật, nhật ký có định danh và dump cơ sở dữ liệu khỏi công cụ AI viết mã; dùng dữ liệu giả khi tạo mã và gỡ lỗi.
   - `TIP_VC_DEFAULTS` (gắn `CL03, CL01, CN05, CN06`): Rà các cấu hình mặc định do AI sinh ra trước khi mở beta (phân quyền theo hàng RLS/security rules, khóa truy cập lộ ở trình duyệt, thư mục công khai, ô đồng ý đánh dấu sẵn và lưu phiên bản chính sách đã đồng ý).
   - `TIP_VC_TRACKING` (gắn `CN01, CN02, HS02, XB01`): Kiểm kê các SDK đo lường, ghi lại phiên và theo dõi hành vi cài sẵn trong template để tắt phần không cần thiết, tránh phát sinh dữ liệu nhạy cảm và chuyển xuyên biên giới ngoài ý muốn.
   - `TIP_VC_OWNERSHIP` (gắn `CL04, CL05, AN07, HS04`): Với nhóm nhỏ chưa lập pháp nhân, ghi rõ một tài liệu nội bộ liệt kê người đứng tên từng tài khoản cloud/domain/AI, vùng lưu trữ và cách thu hồi quyền khi thay đổi thành viên.
   Khi in nhóm gợi ý, gộp theo ID và nêu các mã liên quan. Gắn nhãn “Gợi ý vận hành”. Không phát sinh nguồn, cảnh báo vi phạm, thời hạn hoặc tiêu chí mới.
5. `completion` mô tả điều kiện để người phụ trách kiểm tra lại. Thiếu ảnh hoặc không tải tệp lên trang không phải lý do đổi trạng thái. Người dùng muốn cập nhật phải sửa đáp án và đánh giá lại. Không tạo nút “Đã xong” tự sửa trạng thái. Thời điểm theo dõi nội bộ phải ghi riêng với mốc pháp luật. Không gán thời hạn của ABC cho người dùng.

### Hai bộ hồ sơ

| Đích | Mốc cần xác minh khi thuộc diện | Thành phần hướng dẫn | Căn cứ |
|---|---|---|---|
| HS02, E06 | Ngày đầu xử lý, đối chiếu mốc 60 ngày | Báo cáo 10, thông báo 02a, bản sao hợp đồng hoặc thỏa thuận xử lý và tài liệu bảo vệ dữ liệu liên quan | P Điều 21 khoản 1, G Điều 19 khoản 2, 4 và Phụ lục, M Điều 44 khoản 1 |
| XB01, X06 | Ngày đầu chuyển, đối chiếu mốc 60 ngày | Báo cáo 09, thông báo 01a, bản sao hợp đồng hoặc văn bản chuyển giao ràng buộc trách nhiệm hai bên và tài liệu liên quan của bên chuyển | P Điều 20 khoản 2, G Điều 18 khoản 2, 4 và Phụ lục, M Điều 43 khoản 1 |

Chỉ gắn `dossier` từ `guidance.dossiers[ruleId]` khi mã ở bảng này có trạng thái GAP với MISSING hoặc OK với SENT. Khi `S04=PRE_BETA` và trạng thái GAP với MISSING, vẫn hiển thị thành phần hồ sơ để chuẩn bị trước nhưng biến thể hướng dẫn ghi rõ chưa phát sinh mốc 60 ngày cho tới ngày đầu xử lý hoặc chuyển dữ liệu người dùng thật. Với `S03=INDIV`, `HS02` ở trạng thái REVIEW nên không gắn `dossier` và không ra lệnh nộp tự động; `XB01` vẫn gắn `dossier` bình thường vì Điều 20 áp dụng cho cả cá nhân. Với MISSING dùng động từ “kiểm tra phần còn thiếu”, không mặc định phải làm lại tất cả. Với SENT hiển thị để đối chiếu những gì đã gửi, giữ riêng biên nhận và kết quả thẩm định. Với OLD, kể cả khi OK, ẩn chỉ dẫn lập mới và hiện giải thích chuyển tiếp. Với UNKNOWN, REVIEW, EXEMPT và NA, không ra lệnh nộp. HS05 tách riêng cập nhật sau khi có thay đổi. Không tự lập hồ sơ thay người dùng. Đọc điều khoản nhận hồ sơ trước ngày 15/11/2026 tại M Điều 49 khoản 3 nếu liên quan.

Đầu mối nội bộ nên đối chiếu sáu bước riêng gồm lập, giữ sẵn, gửi, tiếp nhận, xử lý phản hồi và cập nhật. Chỉ ghi nhận những gì E06, X06 và X07 thật sự hỏi. Không gán tình trạng của bộ này cho bộ kia hoặc nội suy thời hạn xử lý phản hồi khi chưa có văn bản tiếp nhận. Phiên bản đầu chưa hỏi ngày thực và không tính hạn cá biệt.

### Hợp đồng xuất báo cáo

- Tệp A4 dọc, lề tối thiểu 15 mm, cỡ chữ nội dung tối thiểu 10 pt, dòng chú thích từ 8,5 pt. Nhúng phông hỗ trợ tiếng Việt, giữ văn bản tìm kiếm và sao chép được. Có số trang, ngày giờ tại Việt Nam, mã phiên bản, cấu hình đánh giá, nhãn tư cách chủ thể (`entityKind`), nhãn giai đoạn (`Chuẩn bị mở beta` hoặc `Đã có người dùng thật`) và nhãn “Tự đánh giá”. Tên mặc định `tu-danh-gia-YYYY-MM-DD.pdf`.
- Trang đầu có hồ sơ tóm tắt (gồm tư cách chủ thể và giai đoạn), sáu số đếm, tối đa ba việc đầu (tiêu đề “Việc nên hoàn tất trước khi mở beta” khi `stage=PRE_BETA`), giới hạn (gồm phần ngoài phạm vi với cá nhân/nhóm nhỏ) và cảnh báo khẩn nếu có. Không in khối tra cứu chế tài khi `stage ≠ LIVE`. Các trang sau có đầy đủ việc còn lại, người phụ trách gợi ý (kèm ghi chú vai trò cho nhóm nhỏ khi cần), minh chứng, điều kiện và căn cứ. Nhóm OK, EXEMPT, NA có thể trình bày dạng bảng ngắn. Mỗi mã xuất hiện trong phần chi tiết đúng một lần. Có bảng giải nghĩa mã nguồn và liên kết văn bản. Không in toàn bộ câu trả lời thô.
- Tính ngắt dòng bằng độ rộng phông thực tế. Đo chiều cao trước khi vẽ. Nếu thẻ không vừa, sang trang mới. Nếu thẻ dài hơn trang, ngắt theo đoạn, in lại mã và tiêu đề. Lặp đầu bảng, không tách một dòng dữ liệu qua hai trang. Tránh chỉ dùng màu để diễn đạt.
- Tạo bytes cục bộ bằng [PDFDocument](https://pdf-lib.js.org/docs/api/classes/pdfdocument) và phông nhúng đã đóng gói. Dùng Blob `application/pdf` và liên kết tải. Không tải phông hay thư viện khi nhấn nút. Nếu trình duyệt buộc mở xem trước, cho “Mở PDF để lưu”. Nếu gặp lỗi tạo tệp, giữ kết quả, hiện “Thử lại” và “In để lưu PDF” bằng CSS in. Không tự mở hộp thoại chia sẻ.
- Bổ sung xuất **Word (`.docx`)** dùng thư viện `docx` (A4, lề >= 15 mm, ngôn ngữ `vi-VN`, heading outline, link nguồn, nhúng phông tiếng Việt) và **Markdown** thuần với mục lục anchor tương ứng, dựng cùng nguồn `Report` qua `web/src/report-doc.ts`; báo cáo mẫu gắn watermark `BÁO CÁO MẪU — KHÔNG PHẢI KẾT QUẢ CỦA ĐƠN VỊ` ở mọi trang PDF/DOCX và đầu Markdown. Mọi định dạng ẩn chế tài `V`/`W` khi `stage ≠ LIVE` và xuất `Hồ sơ vận hành tự khai` tách biệt khỏi 49/44 nghĩa vụ khi có Phiếu nhận diện.
- Tạo trực tiếp từ `Report`, không từ ảnh chụp DOM. Loại liên kết chứa dữ liệu phiên và metadata có danh tính. Hủy URL khi thay báo cáo, xóa phiên hoặc rời trang và sau khi tác vụ tải đã có đủ thời gian nhận tệp. Với tác vụ cũ hoàn thành sau khi sửa, kiểm tra mã thế hệ phiên rồi bỏ kết quả. Không được ghi tệp cũ.

## 7. Quyền riêng tư, an toàn và khả năng tiếp cận

### Giới hạn dữ liệu

| Dữ liệu | Ở đâu và trong bao lâu | Ràng buộc |
|---|---|---|
| Đáp án và kết quả | Lưu tạm trong `sessionStorage` của riêng tab (fallback RAM-only) đến khi xóa phiên, đóng tab hoặc hết 8 giờ | Không cookie, `localStorage`, `IndexedDB`, Cache API, service worker, chuỗi truy vấn, fragment hoặc sao chép lên máy chủ. Chỉ dùng 1 khóa có phiên bản (`tuanthuso.session.v1`) bọc `try/catch`; không lưu khi xem báo cáo mẫu (`T101`/`T01`). Không dùng `localStorage`, `BroadcastChannel`, Web Locks hay ID phiên. Mỗi tab là một phiên độc lập; tab mới trống; bản nhân bản tab có thể kế thừa snapshot `sessionStorage` do trình duyệt sao chép lúc tạo (giữ `startedAt` và hạn 8 giờ) rồi tách hoàn toàn; sửa, tải lại, xóa phiên hoặc xuất ở một tab không ảnh hưởng tab khác. |
| PDF, DOCX, Markdown | RAM đến khi hủy, sau đó chỉ còn bản người dùng chủ động lưu | Giải thích rằng nút xóa phiên không xóa tệp đã tải và hệ điều hành có thể đồng bộ tệp theo cài đặt cá nhân. |
| JS, CSS, nội dung pháp lý, phông | Tài nguyên tĩnh chung, có thể lưu đệm theo mã phiên bản | Cùng một gói cho mọi nhánh. Không tải tài nguyên tùy câu trả lời hoặc theo loại báo cáo. |
| Địa chỉ IP, thời điểm và nhật ký kỹ thuật của hosting | Phụ thuộc nhà cung cấp và nghĩa vụ áp dụng cho đơn vị vận hành | Kiểm kê trước vận hành. Không ghi nội dung khảo sát. Cấu hình tối thiểu hóa, phân quyền và thời hạn theo từng loại. |
| Truy cập văn bản nguồn | Chỉ khi người dùng chủ động mở trang của bên xuất bản | Hiển thị cảnh báo chuyển trang, không kèm dữ liệu phiên. Đường dẫn cố định, `rel="noopener noreferrer"`, không tự tải trước. |

Không hứa xóa vật lý RAM, tệp, nhật ký bắt buộc hoặc dữ liệu mà trình duyệt và hệ điều hành kiểm soát. Không dùng trình theo dõi, ghi lại phiên, dịch vụ báo lỗi từ xa, phông từ nhà cung cấp ngoài, quảng cáo hay tiện ích xã hội. Không ghi đáp án vào console hoặc thông báo lỗi. Không nhận văn bản tự do, tệp, tên người, số điện thoại, tên công ty, mã nguồn, khóa truy cập/API key hay địa chỉ hệ thống.

**Cấu hình sản xuất đề xuất** khi phông PDF và gói bảng đã nhúng vào JS. Ứng dụng không gọi fetch khi chạy. Dùng HTTPS, tài nguyên và đường dẫn cố định. Kiểm thử trên bản dựng thật vì máy chủ phát triển có thể có kết nối riêng.

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; worker-src 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Không nhúng script hoặc CSS nội tuyến. Hiện nội dung bằng text node, không đưa chuỗi vào `innerHTML`. Gửi các header từ hosting. Dùng `autocomplete="off"` và điều khiển giá trị biểu mẫu bằng trạng thái trong bộ nhớ (đồng bộ tạm thời vào `sessionStorage` của tab). Xóa DOM chứa dữ liệu khi `pagehide` (giữ `sessionStorage` để khôi phục khi tải lại tab), và khôi phục lại nếu `pageshow.persisted` còn phiên hợp lệ. Không bật `beforeunload`; không dựa duy nhất vào sự kiện đóng tab. Tham khảo [connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) và [pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event).

### Nghĩa vụ của chính website

Trước khi công khai, người vận hành lập một phiếu kiểm tra riêng cho domain, dịch vụ hosting, CDN nếu có, hỗ trợ kỹ thuật, nhật ký và hộp thư tiếp nhận. Mỗi mục ghi chủ thể, trường dữ liệu, mục đích, căn cứ, bên nhận, vị trí xử lý, thời gian lưu, cơ chế xóa, người có quyền truy cập, cách đáp ứng quyền và xử lý sự cố. Xác định vai trò thực tế theo Điều 2 Luật 91, xem Điều 3, 4, 11, 19–23, 33, 37–39 và NĐ 356 đã sửa nếu có dữ liệu cá nhân. Kiểm tra riêng rủi ro dữ liệu hành vi ở điểm l khoản 1 Điều 4 NĐ 356.

Đối chiếu tư cách cung cấp dịch vụ và chủ quản hệ thống với Điều 25, 40–41 Luật 116, Điều 19–20 NĐ 333 và Điều 2, 20, 31, 39 NĐ 331 theo vai trò. Kiểm tra nghĩa vụ quản trị dữ liệu số và các quy định chuyên ngành áp dụng cho mô hình website, kể cả yêu cầu về thông tin và thủ tục nếu phát sinh. Không suy rằng website miễn phí, không tài khoản hoặc không lưu đáp án thì được miễn mọi nghĩa vụ. Không tự đặt thời hạn lưu toàn bộ log là 0, 12 hay 24 tháng.

Công khai đúng tên, đầu mối của đơn vị vận hành, thông báo quyền riêng tư thực tế, phạm vi dịch vụ, lịch sử bản quy tắc và kênh báo sai. Hướng dẫn chỉ gửi mã tiêu chí, phiên bản, nguồn và mô tả đã loại thông tin nhạy cảm. Không tự đính kèm báo cáo hoặc đáp án. Nếu chưa xác định được cách hosting xử lý log, chưa đủ cơ sở để công bố cam kết về log. Phiếu kiểm tra và thông báo này phụ thuộc nhà cung cấp thật, phải hoàn thành trước phát hành.

### Chỉ tiêu kỹ thuật đề xuất

| Chỉ tiêu | Ngưỡng nghiệm thu và cách đo |
|---|---|
| Khả năng tiếp cận | Mục tiêu [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Radio có fieldset và legend, nhãn rõ, thao tác bàn phím, focus nhìn thấy, thông báo nhánh qua vùng live, tương phản chữ thường từ 4,5:1. Mục tiêu chạm 44 × 44 CSS px. |
| Di động | 360, 390, 768 và 1280 CSS px. Thử thêm 320 px và zoom 200%. Không cuộn ngang, không bị thanh nút che câu cuối, điều khoản và URL xuống dòng được. |
| Tải trang | Đề xuất tổng tài nguyên tải ban đầu ≤ 2 MiB sau nén kể cả phông. Đo 10 lần tải lạnh trên thiết bị Android tầm trung, kết nối thử 10 Mbps, độ trễ 80 ms. Mục tiêu trung vị tới khi bấm bắt đầu ≤ 3 giây. |
| Phản hồi | Trên cùng thiết bị, 30 lượt. p95 cập nhật nhánh và tính kết quả mỗi thao tác ≤ 100 ms. p95 tạo PDF dài nhất ≤ 4 giây. Đo bằng công cụ cục bộ khi thử. |
| Tương thích | Hai bản ổn định gần nhất lúc phát hành của Chrome, Edge, Firefox trên máy tính và Safari trên macOS. Kiểm tra riêng Chrome Android và Safari iOS, gồm mở, lưu, in và quay lại. |
| Hoạt động khi mất mạng | Sau khi HOME sẵn sàng, ngắt mạng vẫn hoàn tất, sửa và tạo PDF trong tab đang mở. Không hứa mở mới ngoại tuyến. |

## 8. Pháp lý, phiên bản và quản trị thay đổi

### Mốc kiểm tra

Bản phát hành `vn-2026.12.18` đối chiếu nội dung tới `18/12/2026`, hiệu lực `2026-12-18` đến trước `2027-07-01`. Đây là mốc nội dung, không phải cam kết toàn bộ luật áp dụng cho từng sản phẩm hoặc chủ thể đã được rà đủ. Phụ lục A liệt kê văn bản gốc. Kiểm tra lại văn bản mới, sửa đổi, bãi bỏ, chuyển tiếp và phạm vi chuyên ngành trước mỗi lần duyệt.

| Trường hợp dễ nhầm | Quy tắc xử lý bắt buộc |
|---|---|
| Lựa chọn cho doanh nghiệp nhỏ, khởi nghiệp và quy định cho siêu nhỏ, hộ kinh doanh | Khoản 2–3 Điều 38 Luật 91 và Điều 41 NĐ 356. Nhóm nhỏ hoặc khởi nghiệp có khoảng lựa chọn 5 năm từ ngày luật có hiệu lực. Nhóm siêu nhỏ và **hộ kinh doanh** (`S03=HOUSEHOLD`) có chế độ miễn có điều kiện riêng. Xét cả kinh doanh dịch vụ xử lý (`E02`), trực tiếp xử lý dữ liệu nhạy cảm (`E03`, gồm dữ liệu theo dõi hành vi dùng dịch vụ trên mạng) và mốc tích lũy từ 100.000 chủ thể (`E04`). Không suy từ doanh thu hay số nhân viên. |
| Cá nhân hoặc nhóm nhỏ chưa lập pháp nhân (`S03=INDIV`) | Luật 91 Điều 1, 2, 20, Luật 60 Điều 3, Luật 134 Điều 3 và NĐ 356 Điều 10, 12 áp dụng cho cả tổ chức và cá nhân. Tuy nhiên khoản 3 Điều 38 chỉ ghi “hộ kinh doanh, doanh nghiệp siêu nhỏ”, khoản 2 Điều 33 ghi “cơ quan, tổ chức”, điểm b khoản 6 Điều 20 ghi “cơ quan, tổ chức”, còn Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể “doanh nghiệp”. Không tự miễn `HS02–HS05` hay `XB01`; chuyển `HS02`, `HS04`, `AN07`, `HT03` sang `REVIEW` và công bố rõ nghĩa vụ đăng ký kinh doanh, thuế nằm ngoài Phase 1. |
| Giai đoạn chuẩn bị mở beta (`S04=PRE_BETA`) và vibe coding | Dự án chạy thử cục bộ bằng dữ liệu giả chưa chốt luồng mở beta dừng tại `S01=N`. Khi đã chốt luồng mở beta (`PRE_BETA`), vẫn kiểm tra đầy đủ yêu cầu cần chuẩn bị trước ra mắt nhưng ẩn `A13–A14`, `N08` và tắt `sanctionRefs`. Chỉ dùng AI viết mã trên dữ liệu giả không bật `A01`; đưa dữ liệu thật của người dùng beta vào công cụ AI viết mã là luồng xử lý riêng (và có thể kích hoạt `SC01`). |
| Phạm vi ngoại lệ | Trong thiết kế chỉ HS02–HS05 dùng `relief`. Không miễn Điều 20 về chuyển xuyên biên giới theo quy mô hay tư cách hộ kinh doanh. Ngoại lệ lưu cloud dữ liệu lao động tại điểm b khoản 6 Điều 20 chỉ áp tự động cho `S03=ORG` trong đúng tình huống. Các trường hợp còn lại tại khoản 6 và khoản 3 Điều 17 NĐ 356 (kể cả khi hộ kinh doanh muốn đối chiếu điểm b) chuyển rà soát qua `X05=Y`. |
| Mốc hồ sơ | Khoản 2 Điều 39 Luật 91 xét hồ sơ đã tiếp nhận trước 01/01/2026. Điều 43–45 NĐ 392 sửa phần thủ tục của NĐ 356 từ 15/11/2026, xem khoản 3 Điều 49 cho hồ sơ nhận trước mốc này. Không dùng ngày tự khai gửi để thay ngày cơ quan tiếp nhận. V1 không kết luận kết quả thẩm định. |
| Hợp nhất và giao thoa | Đọc Luật Dữ liệu đã được Luật 116 sửa. Áp dụng bản sửa khoản 2 Điều 16 NĐ 165 tại khoản 3 Điều 42 NĐ 356 cho tập đồng thời là dữ liệu cá nhân và thuộc danh mục. Chuyển chuyên gia khi không tách được tập hỗn hợp. |
| An ninh mạng | Điều 44 Luật 116 xác định hiệu lực từ 01/07/2026. Dùng Điều 25 và 41 cùng NĐ 333. Vị trí lưu, thời gian lưu theo yêu cầu và thời gian lưu nhật ký thuộc diện là ba kiểm tra khác nhau. Không suy ngược từ “cloud trong nước” hay từ câu trả lời X01. |
| AI | Khoản 4 Điều 30 Luật 91 nói về rủi ro xử lý dữ liệu cá nhân. Điều 9–10 và 35 Luật 134 xử lý phân loại, vai trò và chuyển tiếp của hệ thống. Bản full dùng AI03–AI07 cùng I và J. Không xác nhận phân loại hoặc ngoại lệ của danh mục chỉ bằng tự khai. |
| Hệ thống thông tin | H01 kiểm tra diện áp dụng theo Điều 2 NĐ 331. Tách người chủ quản khỏi đơn vị vận hành. Hồ sơ đã có cấp độ theo chế độ cũ phải đối chiếu Điều 39, không đòi lập lại vô điều kiện. |
| Chế tài | V và W chỉ dẫn đối chiếu. Với W, xem ngoại lệ phạm vi tại khoản 2 Điều 1 trước khi áp dụng. Không cộng hai chế độ cho cùng một hành vi. |

Khi thay đổi nhà cung cấp, gửi hồ sơ chưa chắc đã giải quyết nghĩa vụ cập nhật. Trình bày tình trạng và chứng cứ riêng.

Điều kiện thời gian trong bản này cố định cho giai đoạn đã chọn. `relief` giả định còn trong khoảng lựa chọn nêu trên. Bộ dựng phải từ chối dùng nguyên biểu thức này cho khoảng hiệu lực vượt ngày 31/12/2030. Khi văn bản khác làm thay đổi nghĩa vụ trong thời gian sớm hơn thì cắt khoảng ở thời điểm đó. Không hỗ trợ hồi cứu theo ngày tùy ý.

### Quy tắc chuyển tiếp và cổng phiên bản

**Bản đánh giá trong gói.** A06 chia ba khoảng để nhận diện thời điểm vận hành. Khi doanh nghiệp cung cấp hoặc triển khai AI khai thời điểm trước 01/03/2026, hoặc có tín hiệu danh mục ở A09, chuyển sang AI07. AI06 xử lý tín hiệu danh mục hoặc mức tự phân loại cao. Có dấu hiệu thuộc ngoại lệ ở A09 vẫn chuyển rà riêng. Không suy rằng mọi hệ thống dùng AI đều rủi ro cao. Cần đối chiếu Điều 35 Luật 134, Điều 46 NĐ 142 và Điều 4 QĐ 33 theo đúng hệ thống, lĩnh vực và lệnh tạm dừng nếu có. Đặc biệt, rà lại các mốc 01/03/2027 và 01/09/2027 trước khi duyệt bản đi qua những ngày này. Các câu hiện tại không đủ xác định hạn riêng từng doanh nghiệp.

**Cổng dùng chung.** Khóa ngày địa phương theo Asia/Ho_Chi_Minh. Chạy lại kiểm tra khi mở trang, trước tính, trước xuất, lúc trả tệp và khi tab hoạt động lại. Trạng thái lỗi được ưu tiên hơn REPORT. Bộ thử B01–B20 dùng `from`, `until` cho `validFrom`, `validUntilExclusive` và `today` cho ngày Việt Nam. Dùng so sánh ngày lịch hợp lệ định dạng YYYY-MM-DD. Đo thêm tuổi phiên bằng thời gian đơn điệu, kiểm tra cả đồng hồ tường khi máy ngủ hoặc đổi giờ. Không cam kết phát hiện mọi sai lệch đồng hồ khi ngoại tuyến.

1. Chặn nếu gói chưa duyệt, bị thu hồi, có nhãn draft, thiếu phê duyệt theo cấu hình, sai mã băm hoặc sai cấu trúc. `reviewed` chỉ đúng khi đã duyệt các nguồn đang dùng và các chỉ dẫn liên quan. Z chờ hiệu lực không làm hỏng bản trước mốc.
2. Chặn ngày không hợp lệ, ngoài đoạn `[validFrom, validUntilExclusive)`, tuổi phiên âm, không hữu hạn hoặc từ 480 phút. Khi HOME chưa có phiên, tuổi bằng 0.
3. Trước 01/07/2027 bắt buộc `enableZ=false`. Từ 01/07/2027, chỉ cho chạy bản thay thế khi cả `enableZ` và `reconciledZ` đúng, có mô hình thay thế đã duyệt và phiếu rà quan hệ. Mọi bản Phase 1 hiện tại phải bị chặn tại mốc đó hoặc sớm hơn nếu khoảng hiệu lực đã hết. Không tự động chuyển trạng thái khi tới ngày.
4. B01–B20 chỉ giả lập cờ và thời gian. `BASE` là cho phép kiểm tra bản trước mốc, `Z_ACTIVE` là cho phép kiểm tra bản thay thế giả định sau mốc. Cả hai còn phải vượt các kiểm tra cấu trúc, nội dung, phiên và câu trả lời. Không có đánh giá doanh nghiệp theo Z trong bộ mẫu.

**Việc chuẩn bị Z thuộc Phase 1.** Ghi ngày từ [thông tin công bố của Bộ Công an](https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/quoc-hoi-thong-qua-luat-an-ninh-du-lieu-1795173003). Các dòng sau là đặc tả kiểm tra cho đợt cập nhật, dựa trên [bản tra cứu để đối chiếu Điều 26–28](https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Luat-An-ninh-du-lieu-2026-so-39-2026-QH16-716278.aspx). Trước khi viết quy tắc sử dụng công khai phải đối chiếu lại bản chính thức và hướng dẫn áp dụng. Chưa đưa các trường dự kiến này vào 66 câu.

| Mốc cần kiểm tra | Dữ kiện bổ sung và ca bắt buộc trước kích hoạt |
|---|---|
| Z Điều 26 khoản 1 và khoản 2, nhất là điểm c | Rà sửa N và phần bãi bỏ Điều 23 của D. Đánh dấu các liên kết phụ thuộc D, N, H, P, G, K, R. Tìm mọi dẫn chiếu trực tiếp và gián tiếp, gồm DL06 và DL07. Dừng nếu bản mới còn áp dụng căn cứ cũ hết hiệu lực, hoặc làm mất phần chuyển tiếp còn hiệu lực. |
| Z Điều 27 khoản 1–2 | Hỏi hệ thống trước hay từ ngày hiệu lực, cấp độ hệ thống và tình trạng doanh nghiệp nhỏ và vừa theo căn cứ tương ứng. Hệ thống cũ từ cấp 3, thử mốc 24 và 36 tháng của điểm a. Cấp 4–5 có nhóm yêu cầu riêng tại điểm b với mốc 24 tháng. Ca doanh nghiệp nhỏ và vừa cấp 4 phải giữ hai nhóm riêng. Không tái sử dụng E01 để mặc định quy mô hoặc suy từ cấp hệ thống ra cấp rủi ro dữ liệu. |
| Z Điều 28 khoản 1 | Tách văn bản chấp thuận còn hạn, hết hạn và hồ sơ mới gửi. Thử khi thay đổi mục đích, loại dữ liệu, bên nhận, quốc gia hoặc vùng lãnh thổ và biện pháp bảo vệ. Ép rà lại trước khi tiếp tục dùng kết quả cũ. Không dùng `SENT` hay `OLD` thay bằng chứng chấp thuận. |
| Z Điều 28 khoản 2 | Tách hồ sơ đã tiếp nhận còn chờ giải quyết trước mốc và hồ sơ mới. Kiểm tra yêu cầu áp dụng cơ chế mới. Chưa rõ thông tin thì yêu cầu xác minh hoặc rà riêng. |

### Duyệt và phát hành

1. Người rà pháp lý ghi cho từng thay đổi mã, bản gốc, vị trí điều khoản, ngày áp dụng, đối tượng, điều kiện, loại trừ, cách diễn giải, phần chưa mô hình hóa và ví dụ ngược. Kiểm tra từng liên kết, lưu bản đối chiếu và dấu SHA-256 của bản nguồn có thể tải trong kho duyệt nội bộ. Bản danh mục hiện chỉ có liên kết.
2. Người triển khai sửa mô hình Lean cùng nội dung liên quan, thêm ít nhất một ca đúng và một ca sát ranh giới. Người rà pháp lý duyệt câu hỏi, lời giải thích và đáp án kỳ vọng. Người phụ trách kỹ thuật kiểm tra kết quả Lean, bảng xuất, giao diện, PDF và quyền riêng tư. Ghi người duyệt, ngày, mã thay đổi và phiên bản đã duyệt trong kho. Không thu thông tin người dùng để phục vụ việc này.
3. Dùng phiên bản mới khi có bất kỳ thay đổi nào ảnh hưởng nội dung hoặc logic. Ghi `state=approved` chỉ sau duyệt, gắn bản ghi duyệt với mã băm chính xác của tệp sẽ phát hành. `draft` chỉ chạy ở bản nội bộ với nhãn rõ. `withdrawn` luôn chặn. Phiên bản có hậu tố draft không được lên môi trường công khai.
4. Gói có `asOf` là ngày nội dung được đối chiếu, `validFrom` bao gồm ngày đầu và `validUntilExclusive` loại ngày cuối. Bản phát hành `vn-2026.12.18` dùng `asOf=validFrom="2026-12-18"` và `validUntilExclusive="2027-07-01"`. Chế độ kiểm thử dùng ngày cố định trong khoảng hiệu lực để tái hiện các ca chuẩn. Không cho phép thay đồng hồ kiểm thử ở bản công khai. Đây là lịch rà soát do sản phẩm đặt, không phải ngày luật hết hiệu lực. Không tự gia hạn. Dùng ngày địa phương Việt Nam tạo bằng `Intl.DateTimeFormat` với `timeZone` cố định và `formatToParts`. Chặn nếu không đọc được ngày, ngày nằm ngoài khoảng, thiếu bản duyệt hoặc sai gói.
5. Tạo gói JSON đã kiểm tra, băm trên bytes UTF-8 đầu ra, nhúng bytes cùng giá trị băm mong đợi vào bản web. Kiểm tra lại trước khi nhận đáp án. So khớp băm phát hiện ghép sai tài nguyên, không chứng minh máy chủ an toàn trước việc thay cả mã và tệp. Đẩy bản tĩnh nguyên bộ. HTML kiểm tra lại khi tải mới, tài nguyên có tên theo mã băm có thể lưu lâu. Không cache đáp án.
6. Rà nguồn hằng tuần và khi có thông báo thay đổi. Nếu có sai sót trọng yếu, thay trang đầu bằng thông báo dừng xuất và đánh dấu thu hồi trong lịch sử. Chỉ quay về bản đã duyệt nếu còn phù hợp. Phiên đang mở ngoại tuyến không nhận được lệnh thu hồi tức thì. Kiểm tra lại thời hạn khi xem và tải, giới hạn tuổi phiên 8 giờ kể từ lúc vào khảo sát, sau đó yêu cầu tải lại. Không gửi yêu cầu ngầm trong phiên. Công bố rõ giới hạn này.

## 9. Kế hoạch kiểm thử

**Bốn tầng kiểm tra độc lập.** Soát điều khoản với người có chuyên môn. Chứng minh các tính chất ở mục 5. Đối chiếu kết quả trực tiếp của Lean với bảng đã tuần tự hóa, rồi với trình đọc TypeScript. Cuối cùng thao tác trên trình duyệt và đọc lại PDF. Không cho hai triển khai tự sinh kỳ vọng cho nhau khi chạy CI.

Bộ mẫu full hiện có 120 tình huống (`T01–T100` kế thừa bản 1.2 gắn `S03=ORG, S04=LIVE` và `T101–T120` mở rộng cho cá nhân, hộ kinh doanh, nhóm nhỏ vibe coding và giai đoạn `PRE_BETA`), gồm 118 báo cáo và 2 trường hợp dừng ở phạm vi (`T03–T04`). Năm ca từng bị chặn `CONFLICT` (`T31–T33, T49, T108`) nay được phòng ngừa cấu trúc và đều cho `REPORT`. Với `mode=REPORT`, chuyển `findings` thành `byRule` theo mã, so tất cả trạng thái, sáu số đếm, thứ tự `firstThree` và `sanctionRefs`. Tập mã câu hiện phải khớp khóa `answers` theo thứ tự danh mục. Các tình huống dùng dữ liệu giả, không chứng minh đúng về pháp lý.

| Bài kiểm thử bổ sung | Thao tác | Kết quả bắt buộc |
|---|---|---|
| QA01 | Dùng T01, đổi C01 thành N rồi Y | C02–C09 và X04 bị xóa khi ẩn. Khi hiện lại phải trống, chưa thể xuất. |
| QA02 | T01 đổi P01 thành N | Bỏ đáp án P02–P14, E, C và X. A01 và các nhóm N, H được xét riêng. Giữ câu về vai trò AI nếu còn phù hợp trong full. Không còn thông tin về hồ sơ xử lý ở báo cáo mới. |
| QA03 | T01 đổi X06 thành U | XB01 thành UNKNOWN, HS05 vẫn NA vì X07=N và E06=SENT. Tổng vẫn 49 ở full và 44 ở core. Gỡ liên kết chế tài của XB01. |
| QA04 | Bỏ một khóa đang hiện, sau đó đặt U | Lần đầu INCOMPLETE, sau đó có thể xét. Từ chối mã ngoài miền, không tự đổi thành U. |
| QA05 | Đổi X01, X02, X03 thành đường không chuyển ở T01 | X04–X06 bị xóa, XB01 thành NA. X07 còn hiện do E06. Không đổi AN03. |
| QA06 | Tạo vòng tham chiếu, nguồn rỗng, bảng thiếu hàng hoặc tráo bản JS | Ba lỗi đầu chặn dựng hoặc nạp, lỗi cuối chặn xuất. Không dùng mặc định hợp lệ. |
| QA07 | Dùng bản thử đã giả lập duyệt. Đặt đồng hồ 30/06/2027 23:59:59 rồi 01/07/2027 00:00:00 tại Việt Nam | Trước mốc còn dùng được, đúng mốc thì chặn. Kiểm tra cả lúc bấm PDF và khi tác vụ vừa hoàn tất. |
| QA08 | Chạy T01 và T34 sau HOME, ghi mọi yêu cầu mạng và vùng lưu trữ | Không có yêu cầu mới, không có đáp án trong URL, bộ nhớ bền, console, cookie hoặc form submit. Bấm nguồn bên ngoài được kiểm tra riêng. |
| QA09 | Xóa phiên khi PDF đang dựng, bấm quay lại, dùng bộ nhớ trang trước, tải lại, mở tab mới | Không tải tệp cũ, không phục hồi đáp án. Lượt khác không đọc được phiên trước. |
| QA10 | Chặn thư viện PDF, làm hỏng phông và mô phỏng trình duyệt không tự tải | Báo lỗi rõ, kết quả còn nguyên, có đường in hoặc lưu phù hợp. Không gửi lên máy chủ. |
| QA11 | Mở PDF T01, T19, T34, T42, T101, T102 và báo cáo có nội dung dài nhất | Trích xuất được dấu tiếng Việt, đủ 44 hoặc 49 mã tùy cấu hình trong phần chi tiết, đúng nhãn chủ thể/giai đoạn, tổng và nguồn. Không cắt dòng, mất tiêu đề hay sinh tệp có thông tin định danh. |
| QA12 | Ẩn hết câu của bước, đổi vai trò, sửa nhiều bước bằng bàn phím | Không kẹt bước, focus đúng, đọc được thông báo, không có nút chỉ dùng biểu tượng thiếu nhãn. |
| QA13 | Sinh tối thiểu 10.000 lượt theo nhánh với hạt giống cố định, gồm U | So Lean trực tiếp với trình đọc web cho từng lượt. Kiểm tra chuẩn hóa hai lần không đổi, mọi UNKNOWN có câu gốc, không tiêu chí trùng, không phát hành khi có xung đột. |
| QA14 | Kiểm tra ô ranh của E04, nhật ký và hồ sơ | 99.999 / 100.000 được phân nhánh khác nhau. Cơ chế 11 tháng không đạt N07. Cơ chế 12 tháng vẫn cần kiểm tra N08. Hồ sơ chỉ “đã gửi” trước năm 2026 chưa đủ chọn OLD. |
| QA15 | Chạy T51–T55, đổi H02 từ BOTH sang OWNER rồi OP | Chỉ giữ câu còn hiện, không tái dùng H03 hoặc H05 bị ẩn. HT03 không được xác nhận là đã làm. |
| QA16 | T01, T11, T12, T13, T27, T35, T48, T101, T102, T116. Kiểm tra thêm khi đổi câu từ N sang U hoặc Y và đổi S04 | Đủ 5 ánh xạ. T11 chỉ có CN05, CN06. T48 có HS02, XB01. T101 (`PRE_BETA`) và T116 (`S04=U`) có `sanctionRefs=[]`; T102 (`LIVE`) có đủ 4 mã. Không có liên kết cho UNKNOWN hoặc trạng thái khác GAP. Không sinh thêm tiêu chí. |
| QA17 | Chạy B01–B20 và thử thiết bị qua ngày Việt Nam khi đang xuất | Chỉ bản hợp lệ mới được hoàn tất. B12–B17 kiểm tra Z trước và sau mốc, kể cả trường hợp đã rà nhưng chưa bật. |
| QA18 | Chạy T56–T68 trên hai cấu hình | Loại 8 câu và 5 tiêu chí đúng khi dùng core. Các trạng thái chung giống nhau. Trên full, T60 chuyển rà danh mục, T63 giữ nhánh dữ liệu cá nhân. |
| QA19 | Dựng thử bản thay thế Z trong đợt cập nhật | Đạt các ca chuyển tiếp ở mục 8. Nếu chưa có bản đã duyệt thì chặn báo cáo tại mốc. Kiểm thử này là điều kiện kích hoạt Z. |
| QA20 | Thay một điều kiện trong Lean, bỏ một trích dẫn và sửa một mã nguồn ở bản xuất | So sánh hợp đồng báo sai khác. Dừng CI cho từng thay đổi chưa duyệt. Kiểm tra lại từ bản dựng sạch. |
| QA21 | Chạy T93–T95, sau đó giữ nguyên một bộ đáp án và chỉ thay nhãn luồng trong bộ thử | Khác biệt do dữ kiện. Đổi nhãn không làm thay đổi kết quả. Chuyển luồng thật xóa phiên cũ. |
| QA22 | T69–T74, T100. Sửa C05 từ Y sang N rồi Y | Xóa C06–C09. Câu vừa hiện lại để trống. Không nhận CL04 thay CL05. |
| QA23 | T75–T81. Sửa từ DUE sang FIRST, CHECK, U rồi lại DUE | A14 bị xóa. Rà riêng, thiếu thông tin và chưa thực hiện tách biệt. AI08 có trong cả hai cấu hình. |
| QA24 | T82–T87, T98. Đổi P13 từ Y sang CHECK | Xóa P14, trả REVIEW khi có dữ liệu nhạy cảm. Không áp cùng trạng thái cho XB01. |
| QA25 | T88–T92. Đổi N07 sang N hoặc U | Xóa N08. Không trả OK nếu lịch sử chưa được kiểm. Không áp thời hạn này cho mọi nhật ký. |
| QA26 | Đối chiếu T01 với `report.T01.json` và T101 với `report.T101.json` và PDF | T01 đủ 49 mã, 7 việc mở, 3 ưu tiên, `AN07=NA`; T101 đủ 49 mã, 18 việc mở, 3 ưu tiên, `sanctionRefs=[]`. Có điều kiện hoàn thành và giới hạn. Gợi ý vận hành không được tính thêm. |
| QA27 | T18, T19, T23, T48, T97, T99 | Mẫu 10/02a và 09/01a đúng bộ. OLD không bị yêu cầu lập mới. Chỉ SENT không chứng minh đã được chấp thuận. |
| QA28 | Đổi release trong guidance, sửa trùng biến thể hoặc thêm tham chiếu tới ABC | Từng thay đổi sai phải chặn phát hành. ABC, gợi ý vận hành và ca thử không có quyền tạo nghĩa vụ. |
| QA29 | Kiểm tra đường sửa trong T34 và T70, thẻ dài tiếng Việt và khóa trùng | Mỗi UNKNOWN trỏ tới ít nhất một câu hiện có giá trị U. Bản PDF không mất chữ, không mở liên kết chứa dữ liệu phiên. |
| QA30 | Chạy toàn bộ 100 ca cũ `T01–T100` với `S03=ORG, S04=LIVE` trên bản 1.3 | Toàn bộ 48 tiêu chí bản 1.2 (43 ở `core`) giữ nguyên trạng thái, `AN07=NA` và khớp định lý `L16`. |
| QA31 | Đổi `S03` lần lượt `ORG → HOUSEHOLD → INDIV → ORG` sau khi đã nhập đáp án | Xóa ngay dữ liệu các nhánh bị ẩn (`E01, E03–E07, X04, N02–N08, H02–H05`). Khi bật lại phải để trống, không tái dùng đáp án cũ. |
| QA32 | Đổi `S04` lần lượt `LIVE → PRE_BETA → U → LIVE` | Xóa ngay `A13–A14` và `N08` khi ẩn; gỡ toàn bộ `sanctionRefs` khi `S04 ≠ LIVE`; đổi nhãn giai đoạn và tiêu đề ưu tiên khớp giữa màn hình và PDF. |
| QA33 | Chạy `T103–T108` cho hộ kinh doanh | `T103` cho `HS02=EXEMPT, HS04=EXEMPT, XB01=GAP`; `T104–T106` hủy miễn trừ khi `E02/E03/E04=Y`; `T107` trả `UNKNOWN`; `T108` cho `REPORT` (E03 tự ẩn theo cấu trúc, không còn chặn `V1`). |
| QA34 | Chạy `T101, T109, T110, T117, T118` cho cá nhân và nhóm nhỏ | Không tự miễn `HS02/HS04/XB01`; `T118` cho `HS05=NA` (không `UNKNOWN` giả); `T109` dùng AI viết mã cho `AI01–AI08=NA`; `T110` lộ dữ liệu vào AI bật `SC01` ưu tiên 0. |
| QA35 | Kiểm tra 13 biến thể lời khuyên và 4 gợi ý vận hành vibe coding (`TIP_VC_*`) | Không có hai biến thể nào cùng khớp trên mọi tổ hợp. Xóa toàn bộ `operationalTips` và `variants` không đổi trạng thái, số đếm, ưu tiên hay chế tài (`L15`). |
| QA36 | Mở tab mới, nhân bản tab đang có phiên (hoặc mở bằng opener), rồi sửa, tải lại, xóa phiên và xuất báo cáo ở từng tab | Mỗi tab một phiên độc lập: tab mới trống; bản sao giữ `startedAt`/hạn 8 giờ rồi tách hoàn toàn; sửa/tải lại/xóa/xuất ở một tab không ảnh hưởng tab khác; tệp xuất đúng dữ liệu của từng tab. E2E tự động trên Chromium; Firefox, Safari và Edge kiểm thủ theo checklist dưới đây. |

**Checklist thủ công đa tab cho Firefox, Safari và Edge** (chạy trên bản dựng thật với dữ liệu giả, ghi lại kết quả từng trình duyệt):

- [ ] Tab mới mở trực tiếp hoặc qua liên kết `noopener`: trống, không có thanh phiên, `sessionStorage` không có khóa phiên.
- [ ] Nhân bản tab (hoặc mở bằng opener): bản sao giữ đúng câu trả lời, `startedAt` và hạn 8 giờ; tải lại bản sao vẫn khôi phục đúng phiên.
- [ ] Tách hoàn toàn: sửa đáp án ở một tab không đổi tab kia; tải lại tab đã sửa giữ thay đổi, tab kia giữ nguyên.
- [ ] Xóa phiên ở một tab: chỉ tab đó về HOME trống; tab kia vẫn còn phiên và tiếp tục được.
- [ ] Xuất PDF/Word/Markdown ở từng tab: tệp khớp dữ liệu của chính tab đó; thao tác xuất hoặc xóa ở tab này không ảnh hưởng tab kia.
- [ ] DevTools: không có `localStorage`, `BroadcastChannel`, Web Locks, cookie hay ID phiên; mỗi tab chỉ có tối đa một khóa `sessionStorage` tên `tuanthuso.session.v1`.

## 10. Thứ tự thực hiện và điều kiện bàn giao

| Mốc | Phần việc | Chứng cứ hoàn thành |
|---|---|---|
| M1 · Dữ liệu và T01/T101 | Kiểm tra lược đồ v4, kiểm tra ID, nguồn, chu trình. Đọc bảng tra mẫu trong fixtures và hiển thị báo cáo T01 (doanh nghiệp) cùng T101 (vibe coding sắp mở beta). | Người phụ trách sản phẩm và pháp lý có thể duyệt cả hai ca từ đầu đến cuối. |
| M2 · P0 | Viết kiểu, quy tắc core (66 câu, 44 tiêu chí), bộ đánh giá và lệnh sinh bảng bằng Lean. Chứng minh L1–L7, L9–L19 cho phần liên quan. | Các lệnh chạy sạch, không tiên đề ngoài danh sách, khớp 81 tổ hợp, 120 ca core và 20 ca phiên bản. |
| M3 · Trang đánh giá P0 | Hoàn thành điều hướng, xóa nhánh (kể cả khi đổi S03, S04), lỗi, sửa câu, dấu vết và trạng thái. | Có thể tái hiện T01, T19, T31, T34, T42, T101, T103, T108 từ trình duyệt. Kiểm thử ngẫu nhiên đạt. |
| M4 · PDF và riêng tư P0 | Xuất PDF (gồm nhãn chủ thể và giai đoạn), in dự phòng, kiểm tra mạng, thiết bị, đọc màn hình và nội dung dài. | Đạt FR01–FR11, FR13, FR23–FR26 phần P0 và các mục P0 của QA. Có biên bản kiểm thử và đối chiếu PDF. |
| M5 · P1 trong Phase 1 | Thêm A, I, J cùng AI03–AI07, hoàn thành L1–L19 và lịch theo dõi Z. | So sánh cả hai cấu hình. Đạt FR01–FR26, QA01–QA18 và QA20–QA35. QA19 phải đạt trước khi kích hoạt Z. |
| M6 · Phát hành | Rà nguồn hiện hành, duyệt từng tiêu chí, kiểm tra chính website và quy trình thu hồi. | Chỉ phát hành gói được duyệt, có thông báo thật và bản quay lui còn hiệu lực hoặc trang dừng an toàn. |

Các lệnh sau là giao diện vận hành hiện hành của kho triển khai (đã có trong `package.json`, `lakefile.toml` và `scripts/build-release.mjs`):

```sh
npm ci
npm run validate:catalog
lake build
lake exe evalCases --profile core data/core-cases.json build/core-results.json
lake exe evalCases --profile full data/cases.json build/full-results.json
lake exe exportPolicy --profile core --out build/core
lake exe exportPolicy --profile full --out build/full
npm run test:parity
npm run test:browser
npm run build:release -- --profile full
```

`evalCases` nhận mảng các lượt, trả mảng `{id,mode,byRule?,counts?,firstThree?,sanctionRefs?,errors?}` theo thứ tự đầu vào. Chỉ đọc `id` và `answers` để chạy mô hình. `exportPolicy` sinh `policy.json`, `guidance.json` và `manifest.json` trong thư mục đích. Dùng bản thử có gắn nhãn cho CI trước khi duyệt. `test:parity` so cả hai bản với ca chuẩn và chạy thử sinh thêm theo QA13. Khi có sai khác, phải chỉ ra cấu hình, mã ca, mã quy tắc, đầu ra mong đợi và thực tế trên dữ liệu giả.

Quy ước `test:browser` dựng bản thử cục bộ và chạy kiểm thử trên bản dựng đó. `build:release` xác minh lại phê duyệt, thời gian và mã băm, dựng bản sản xuất, kiểm tra nhanh đúng gói trước khi đưa vào `dist/`. Bất kỳ lỗi nào đều trả mã thoát khác 0. Không có bí mật hoặc chứng thư riêng nào phải chuyển tới trình duyệt.


### Danh sách giao việc đầu tiên

| Việc | Phụ thuộc | Bàn giao đầu tiên |
|---|---|---|
| DEV01 · Khởi tạo kho | Không | Khóa bản Node, trình quản lý gói, Lean và Lake. Đặt sáu thư mục data, policy, web, fixtures, qa, tests. Kiểm tra danh mục, ca chuẩn và phiên bản ở CI. |
| LAW01 · Rà cụm chuyển dữ liệu | Có thể song song DEV01 | Rà các dòng XB01, DL06, DL07, AN03. Ghi phạm vi, sửa đổi, ngoại lệ, ví dụ đối chứng và trạng thái thực tế. |
| DEV02 · Mô hình đầu tiên | DEV01 | Làm `Tri`, `decide`, biểu thức và XB01, AN03. Chạy 81 tổ hợp cùng T01, T12, T19 và ca X06=U trên phần đã làm. Chưa công bố kết quả hoàn chỉnh. |
| WEB01 · Mẫu đầu cuối | DEV01 | Dựng BOOT đến REPORT từ dữ liệu thử, sửa X06, xem căn cứ, gỡ chế tài, dựng PDF từ cùng Report. Không cần chờ Lean để bắt đầu giao diện. |
| WEB02 · Hoàn thiện hướng dẫn | WEB01 | Nạp guidance v2, gắn nhãn luồng, nhãn chủ thể/giai đoạn, 13 biến thể, 8 gợi ý vận hành (gồm 4 mục vibe coding), mốc, hướng dẫn hồ sơ và điều kiện hoàn thành. Chạy QA21–QA29, QA31–QA32, QA35. |
| LAW02 · Kiểm tra các nhánh mới | LAW01 | Đọc P Điều 1–2, 17, 20–21, 33, 38, G Điều 4, 7, 10, 12, 18–19, 41, M Điều 43–44, N Điều 25, 41, K Điều 19–20, R Điều 2, 20, 31 và A Điều 3. Xác nhận ranh giới hộ kinh doanh, cá nhân, `AN07`, `PRE_BETA` và nhãn dùng trong PDF. |
| DEV03 · Quy tắc mới | DEV02 | Chuyển tám câu và năm tiêu chí bản 1.2 cùng `S03`, `S04`, `AN07` và điều kiện mở rộng bản 1.3. Chạy T69–T120 và chứng minh L11–L19. |
| QA01a · Chống sai lệch | DEV02 và WEB01 | So đầu ra Lean, bảng và trình đọc cho từng mã đã triển khai. Ghi rõ mã còn thiếu. Chỉ đánh dấu P0 hoàn tất khi đủ 44 tiêu chí và qua QA30–QA35. |

**Phase 2.** Tạo một quyết định phạm vi mới cho nhóm nghiệp vụ được chọn sau thử nghiệm. Mỗi đề xuất phải liệt kê nguồn, ngày, chủ thể, dữ kiện mới, quan hệ với mã cũ và ca hồi quy. Mặc định giữ kiến trúc tĩnh. Không thu thêm câu trả lời để phục vụ việc chọn ngành. Cập nhật điều khoản trong phạm vi hiện hành theo quy trình mục 8 ngay cả khi Phase 2 chưa bắt đầu.

## Phụ lục A · Sổ nguồn chính

Các mã dưới đây được dùng nhất quán trong thẻ kết quả, PDF/DOCX/Markdown và dữ liệu. Ngày trong bảng là ngày văn bản có hiệu lực, với luật hợp nhất ghi ngày của luật gốc. Nguồn Z là thông tin công bố về hiệu lực, cần kiểm tra toàn văn trước khi sử dụng. V và W chỉ để đối chiếu chế tài. Bản phát hành `vn-2026.12.18` đã được Công ty TNHH Luật Tân Sơn phê duyệt toàn bộ 118 dòng sổ rà ngày `2026-12-16`.

| Mã | Văn bản và đường dẫn chính thức | Hiệu lực | Điểm cần chú ý |
|---|---|---|---|
| P | [Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15](https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf) | 01/01/2026 | Xem cả Điều 38 và 39 về lựa chọn, loại trừ và chuyển tiếp. |
| G | [Nghị định 356/2025/NĐ-CP](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf) | 01/01/2026 | Đọc Điều 18–20 cùng Nghị định 392. Khoản 3 Điều 42 sửa khoản 2 Điều 16 Nghị định 165. |
| M | [Nghị định 392/2026/NĐ-CP](https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf) | 15/11/2026 | Chương VII, Điều 48 và khoản 3 Điều 49. Tách hồ sơ đã tiếp nhận trước ngày hiệu lực. |
| D | [Luật Dữ liệu 60/2024/QH15](https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf) | 01/07/2025 | Dùng bản hợp nhất 42/VBHN-VPQH để đọc phần sửa bởi Luật 116 từ 01/07/2026. Ngày hiệu lực ở đây thuộc luật gốc. |
| H | [Nghị định 165/2025/NĐ-CP](https://congbao.chinhphu.vn/tai-ve-van-ban-so-165-2025-nd-cp-45395-57375) | 01/07/2025 | Xem Điều 12 và bản sửa khoản 2 Điều 16 tại G. |
| Q | [Quyết định 20/2025/QĐ-TTg](https://congbao.chinhphu.vn/tai-ve-van-ban-so-20-2025-qd-ttg-45396-57377?format=pdf) | 01/07/2025 | Mục I và II của Phụ lục. Nếu cùng thuộc hai mục thì ưu tiên chuyển nhánh cốt lõi để rà soát. |
| N | [Luật An ninh mạng 116/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf) | 01/07/2026 | Xem Điều 44–45. Không dùng mặc định hai luật cũ làm căn cứ hiện hành. |
| K | [Nghị định 333/2026/NĐ-CP](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm) | 19/08/2026 | Điều 19–20. Phân biệt dữ liệu phải lưu trong nước, thời điểm có yêu cầu và nhật ký phục vụ điều tra. |
| A | [Luật Trí tuệ nhân tạo 134/2025/QH15](https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf) | 01/03/2026 | Nhánh P1 xét vai trò, phân loại, thông báo và chuyển tiếp. Không tự cấp mức rủi ro. |
| R | [Nghị định 331/2026/NĐ-CP](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm) | 19/08/2026 | Chủ quản và đơn vị vận hành. Xác minh đối tượng trước khi xét cấp độ. |
| V | [Nghị định 330/2026/NĐ-CP](https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm) | 19/08/2026 | Chỉ dẫn tra cứu chế tài an ninh mạng và dữ liệu cá nhân. Không xác định vi phạm. |
| W | [Nghị định 363/2026/NĐ-CP](https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/2/470550-1790818796_v1_1790903052_signed.pdf) | 11/11/2026 | Xem Điều 1 khoản 2, Điều 2, 9 và 35. Tách hành vi thuộc phạm vi NĐ 330. |
| I | [Nghị định 142/2026/NĐ-CP](https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160) | 01/05/2026 | Phân loại, thông báo và rà soát khi thay đổi chức năng hệ thống AI. |
| J | [Quyết định 33/2026/QĐ-TTg](https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm) | 15/08/2026 | Đối chiếu mô tả từng mục, tiêu chí loại trừ, lộ trình và điều kiện chuyển tiếp. |
| Z | [Luật An ninh dữ liệu 39/2026/QH16](https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/quoc-hoi-thong-qua-luat-an-ninh-du-lieu-1795173003) | 01/07/2027 | Nguồn Bộ Công an xác nhận mốc hiệu lực. Chưa dùng để kết luận. Đối chiếu bản toàn văn chính thức và hướng dẫn trước kích hoạt. |

Đường dẫn tra cứu bổ sung gồm [Luật 91](https://vanban.chinhphu.vn/?docid=214590&pageid=27160), [Nghị định 356](https://vanban.chinhphu.vn/?docid=216387&pageid=27160), [Nghị định 392](https://vanban.chinhphu.vn/?classid=0&docid=220055&pageid=27160), [Luật Dữ liệu gốc](https://vanban.chinhphu.vn/?docid=212488&pageid=27160), [Luật 116](https://vanban.chinhphu.vn/?classid=1&docid=216499&pageid=27160) và [Nghị định 333](https://vanban.chinhphu.vn/?docid=219244&pageid=27160&typegroupid=4).

## Phụ lục B · Điều kiện dùng lại

Ký hiệu ∧ là và, ∨ là hoặc, ¬ là phủ định, ∈ là thuộc một trong các mã. T và F là hằng đúng và sai. U tuân theo mục 3. Tên tiếng Anh chỉ dùng trong mã và tài liệu kỹ thuật.

| Tên trong dữ liệu | Biểu thức |
|---|---|
| `isOrg` | `S03=ORG` |
| `isHousehold` | `S03=HOUSEHOLD` |
| `isIndiv` | `S03=INDIV` |
| `nonOrg` | `S03 ∈ {HOUSEHOLD, INDIV}` |
| `liveStage` | `S04=LIVE` |
| `preBeta` | `S04=PRE_BETA` |
| `hasDataRole` | `D01 ∈ {OWNER, MANAGER, BOTH}` |
| `manages` | `D01 ∈ {MANAGER, BOTH}` |
| `specialData` | `D02 ∈ {CORE, IMPORTANT}` |
| `personal` | `P01=Y` |
| `controller` | `(personal ∧ P02 ∈ {CTRL, BOTH})` |
| `processor` | `(personal ∧ P02=PROC)` |
| `sensitive` | `(personal ∧ P03=Y)` |
| `collects` | `(controller ∧ P07=Y)` |
| `consent` | `(collects ∧ P08=CONSENT)` |
| `smallGroup` | `((isOrg ∧ E01 ∈ {MICRO, SMALL}) ∨ isHousehold)` |
| `excluded` | `(E02=Y ∨ E03=Y ∨ E04=Y)` |
| `eligible` | `(smallGroup ∧ ¬excluded)` |
| `relief` | `(eligible ∧ (isHousehold ∨ (isOrg ∧ E01=MICRO) ∨ E05=Y))` |
| `cloud` | `(personal ∧ C01=Y)` |
| `personalAI` | `(personal ∧ A01=Y)` |
| `autoAI` | `(personalAI ∧ controller ∧ A03=Y)` |
| `xBorder` | `(personal ∧ (X01 ∈ {ABROAD, FZONE} ∨ X02=Y ∨ X03=Y))` |
| `employeeOnly` | `(cloud ∧ isOrg ∧ X04=Y)` |
| `otherException` | `X05=Y` |
| `anyFile` | `((controller ∧ ¬isIndiv ∧ ¬relief ∧ E06 ∈ {OLD, SENT}) ∨ (xBorder ∧ ¬employeeOnly ∧ ¬otherException ∧ X06 ∈ {OLD, SENT}))` |
| `provider` | `N01=Y` |
| `enterpriseProvider` | `(provider ∧ isOrg)` |
| `nonOrgProvider` | `(provider ∧ nonOrg)` |
| `localData` | `(enterpriseProvider ∧ N04 ∈ {ALL, PART})` |
| `systemVN` | `H01=Y` |
| `systemOrg` | `(systemVN ∧ isOrg)` |
| `systemOwner` | `(systemOrg ∧ H02 ∈ {OWNER, BOTH})` |
| `systemOperator` | `(systemOrg ∧ H02 ∈ {OP, BOTH})` |
| `aiVendor` | `(A01=Y ∧ A05 ∈ {VENDOR, BOTH})` |
| `aiDeployer` | `(A01=Y ∧ A05 ∈ {DEPLOY, BOTH})` |
| `aiRegulatedRole` | `(aiVendor ∨ aiDeployer)` |
| `aiListSignal` | `(aiRegulatedRole ∧ A09 ∈ {MATCH, EXCLUSION})` |
| `aiTransition` | `(aiRegulatedRole ∧ (A06=OLD ∨ aiListSignal))` |
| `aiClassified` | `(aiVendor ∧ A07=Y)` |
| `aiNotify` | `(aiClassified ∧ A08 ∈ {MED, HIGH})` |
| `cloudSigner` | `(cloud ∧ C05=Y)` |
| `aiYearDue` | `(personalAI ∧ liveStage ∧ A13=DUE)` |
| `sensitiveTransfer` | `(sensitive ∧ P13=Y)` |
| `logPlan` | `(enterpriseProvider ∧ N07=Y)` |

## Phụ lục C · Nội dung câu hỏi và điều kiện hiện

Cấu hình full dùng bảng dưới đây. Cấu hình core loại A05–A12 và các điều kiện chỉ dùng ở nhánh này. Sau cổng S01, hiển thị theo thứ tự dưới đây. Mọi câu có thêm lựa chọn U = Chưa rõ. Nếu cột cuối không ghi lựa chọn riêng thì dùng Y = Có và N = Không. Câu hỏi và gợi ý được phép xuống dòng trên màn hình. Không dùng mã kỹ thuật làm nhãn lựa chọn.

### S · Phạm vi

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| S01 | `T` | Đây có phải một hoạt động sản phẩm hoặc dịch vụ tại Việt Nam (của doanh nghiệp trong nước, hộ kinh doanh, nhóm làm sản phẩm hoặc cá nhân — ngoài khối cơ quan nhà nước) đã có người dùng thật hoặc đang chuẩn bị mở beta? | Mỗi lượt chọn một mục đích, một vai trò, một nhóm dữ liệu và một đường đi. Ví dụ chỉ xét việc gửi prompt người dùng tới API AI hoặc luồng tài khoản đăng nhập. Tách nhân viên khỏi khách hàng. Nếu dự án mới ở mức ý tưởng, chỉ chạy thử cục bộ bằng dữ liệu giả chưa chốt luồng mở beta, chỉ dùng cá nhân phi thương mại hoặc gồm nhiều luồng chưa tách, chọn Không. |
| S02 | `T` | Đang có sự cố an ninh mạng, lộ khóa truy cập hoặc dấu hiệu rò rỉ, vi phạm dữ liệu cá nhân liên quan đến hoạt động này? | Chỉ chọn tình trạng. Không nhập mô tả, khóa API hay dữ liệu mẫu. Tính cả trường hợp để công khai cơ sở dữ liệu, lộ khóa truy cập hoặc đưa nhầm dữ liệu thật của người dùng beta vào công cụ AI viết mã. Nếu có, kích hoạt xử lý sự cố ngay, không chờ kết quả đánh giá. |
| S03 | `T` | Chủ thể nào đang hoặc sẽ trực tiếp đứng tên vận hành sản phẩm hoặc hoạt động này tại Việt Nam? | `ORG` Doanh nghiệp trong nước hoặc tổ chức ngoài nhà nước đã thành lập hợp pháp tại Việt Nam. `HOUSEHOLD` Hộ kinh doanh đã đăng ký tại Việt Nam. `INDIV` Cá nhân hoặc nhóm cá nhân tại Việt Nam chưa thành lập doanh nghiệp, tổ chức hay hộ kinh doanh. Xét chủ thể thực tế đứng tên tài khoản hạ tầng, tên miền, hợp đồng hoặc nhận trách nhiệm với người dùng. Nhóm 2–5 người làm chung bằng vibe coding chưa lập pháp nhân thì chọn Cá nhân hoặc nhóm chưa đăng ký pháp nhân và cần thống nhất người chịu trách nhiệm chính. Không suy tư cách doanh nghiệp từ tên sản phẩm. |
| S04 | `T` | Hoạt động này đang ở giai đoạn nào đối với người dùng thật? | `LIVE` Đã có người dùng thật (đang chạy beta mở, phát hành công khai hoặc đang xử lý dữ liệu thật của người ngoài nhóm phát triển, khách hàng hay nhân sự). `PRE_BETA` Sắp mở beta cho người dùng thật (đã chốt luồng dữ liệu dự kiến, chuẩn bị đưa người dùng thật bên ngoài nhóm phát triển vào sử dụng). Tính là Đã có người dùng thật ngay khi có người thử nghiệm beta bên ngoài hoặc người dùng miễn phí phát sinh dữ liệu thật. Với Sắp mở beta, trả lời các câu phía sau theo cấu hình và quy trình hiện đã sẵn sàng trước ngày mở beta. |

### D · Quản trị dữ liệu số

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| D01 | `T` | Đơn vị, nhóm hoặc cá nhân vận hành có quyền quyết định đối với dữ liệu số hay quản lý dữ liệu theo yêu cầu của chủ sở hữu? | `OWNER` Chỉ chủ sở hữu. `MANAGER` Chỉ chủ quản. `BOTH` Cả hai. `NEITHER` Không thuộc hai vai trò. Theo Luật Dữ liệu, cả tổ chức và cá nhân đều có thể là chủ sở hữu (có quyền quyết định đối với dữ liệu của mình) hoặc chủ quản (xây dựng, vận hành, quản lý, khai thác theo yêu cầu của chủ sở hữu). Khác vai trò xử lý dữ liệu cá nhân. |
| D02 | `T` | Nhóm dữ liệu này đã được phân loại theo mức độ quan trọng chưa? | `CORE` Đã xếp cốt lõi. `IMPORTANT` Đã xếp quan trọng, ngoài nhóm cốt lõi. `OTHER` Đã đối chiếu và xếp dữ liệu khác. `UNSET` Chưa phân loại. Đối chiếu từng mục trong danh mục của Quyết định 20/2025/QĐ-TTg. Chọn cốt lõi nếu thuộc cả hai. Dữ liệu cá nhân nhạy cảm không tự động là dữ liệu cốt lõi. |
| D03 | `hasDataRole` | Đã có quy trình quản trị và đang kiểm tra chất lượng, tính toàn vẹn của dữ liệu? | Ví dụ quy định người được thay đổi dữ liệu và cách xử lý bản ghi sai. |
| D04 | `manages` | Đã đánh giá rủi ro xử lý và triển khai biện pháp bảo vệ tương ứng? | Kiểm tra sổ rủi ro và tình trạng thực hiện các biện pháp. |
| D05 | `manages` | Đã có cách tiếp nhận và thực hiện yêu cầu thu hồi, xóa hoặc hủy dữ liệu? | Có bước kiểm tra nghĩa vụ phải lưu trước khi xóa. |
| D06 | `specialData` | Có lưu dữ liệu từ Việt Nam ra ngoài nước, chuyển cho tổ chức hoặc cá nhân nước ngoài, hoặc xử lý trên nền tảng ngoài Việt Nam? | Xét cả ba trường hợp của Luật Dữ liệu. Chọn Có nếu có ít nhất một. Nếu chưa đủ thông tin để loại trừ cả ba, chọn Chưa rõ. |

### P · Dữ liệu cá nhân

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| P01 | `T` | Nhóm dữ liệu này có thể xác định hoặc giúp xác định một người cụ thể? | Xét dữ liệu có thể liên kết lại, bản sao, email đăng nhập/OAuth, định danh tài khoản BaaS, nhật ký có IP/thiết bị, dữ liệu công cụ phân tích/ghi lại phiên và prompt hoặc kết quả suy luận AI. Thay tên bằng mã khi còn bảng đối chiếu chưa loại trừ khả năng nhận diện. Đánh giá riêng nội dung, tài khoản và nhật ký. |
| P02 | `personal` | Ai quyết định mục đích, phương tiện và trực tiếp xử lý dữ liệu cá nhân? | `CTRL` Chúng tôi quyết định và giao bên khác xử lý. `BOTH` Chúng tôi quyết định và trực tiếp xử lý. `PROC` Chỉ xử lý thay bên khác theo yêu cầu. `THIRD` Bên thứ ba khác. Đối chiếu công việc thực tế với hợp đồng. Nhóm làm sản phẩm quyết định tính năng và cấu trúc dữ liệu thường thuộc nhóm tự quyết định (`BOTH` hoặc `CTRL`). Mỗi lượt chỉ chọn một vai trò. |
| P03 | `personal` | Hoạt động này có dữ liệu cá nhân nhạy cảm? | Ví dụ sức khỏe, sinh trắc học, tài chính, định vị, **theo dõi hành vi dùng dịch vụ trên mạng** (gồm nhiều công cụ analytics/session replay cài sẵn trong template vibe coding). Xem đầy đủ Điều 4 NĐ 356. Lưu ý: trực tiếp xử lý dữ liệu nhạy cảm làm hộ kinh doanh và doanh nghiệp siêu nhỏ/nhỏ mất miễn trừ tại Điều 38 Luật 91. |
| P04 | `personal` | Đã xác định mục đích cụ thể và giới hạn xử lý trong đúng phạm vi đó? | Đối chiếu từng trường dữ liệu với mục đích, kể cả nhật ký, SDK đo lường và nội dung gửi sang nhà cung cấp AI/cloud. |
| P05 | `sensitive` | Đã giới hạn người được truy cập, quy định cách xử lý và áp dụng biện pháp bảo mật cho dữ liệu nhạy cảm? | Chỉ chọn Có nếu đã làm cả ba. |
| P06 | `controller` | Đã có quy trình, biểu mẫu, người phụ trách và đã hướng dẫn cá nhân thực hiện quyền của họ? | Ví dụ người dùng biết email hoặc biểu mẫu gửi yêu cầu xem, chỉnh sửa, xóa tài khoản/dữ liệu và có người trong nhóm thực hiện được thật trên cơ sở dữ liệu và bản sao. |
| P07 | `controller` | Trong hoạt động này có khâu thu thập dữ liệu cá nhân do bên vận hành quyết định? | Tính cả trường hợp thuê một bên khác hoặc dùng tiện ích đăng nhập/thu thập bên thứ ba theo yêu cầu. |
| P08 | `collects` | Trước khi thu thập, bên vận hành dựa vào căn cứ nào? | `CONSENT` Đã xin và nhận đồng ý trước khi thu thập. `OTHER` Dựa vào trường hợp pháp luật không yêu cầu đồng ý. `NONE` Chưa có đồng ý và chưa xác định căn cứ khác. Nếu mỗi mục đích có căn cứ khác nhau, đánh giá riêng. Việc có hợp đồng hoặc điều khoản sử dụng chung chưa đủ để tự xác nhận ngoại lệ. |
| P09 | `consent` | Người dùng được biết loại dữ liệu, mục đích, bên kiểm soát, quyền và nghĩa vụ, rồi tự chọn riêng từng mục đích? | Chọn Không nếu biểu mẫu (kể cả giao diện do AI sinh ra) có ô đánh dấu sẵn (`checked`), gộp đồng ý vào nút “Tiếp tục”, ép đồng ý việc khác, chỉ dẫn gây nhầm lẫn hoặc coi im lặng là đồng ý. |
| P10 | `consent` | Có lưu bằng chứng kiểm chứng được ai đồng ý, khi nào và đồng ý nội dung gì? | Ví dụ bản ghi trong cơ sở dữ liệu gắn mã người dùng, dấu thời gian, phiên bản chính sách và thao tác xác nhận. Không tải lên đây. |
| P11 | `(consent ∧ sensitive)` | Khi xin đồng ý, đã thông báo rõ đây là dữ liệu nhạy cảm? | Y / N / U |
| P12 | `processor` | Đã có thỏa thuận xử lý với bên giao dữ liệu trước khi nhận và chỉ xử lý trong phạm vi thỏa thuận? | Nếu đã nhận trước khi ký, chọn Không dù hiện đã ký. |
| P13 | `sensitive` | Đã xác định có chuyển giao dữ liệu cá nhân nhạy cảm theo Điều 7 NĐ 356 trong luồng này? | `Y` Có chuyển giao. `N` Đã xác minh không có chuyển giao. `CHECK` Cần rà phạm vi áp dụng. Chuyển giao có thể diễn ra trong nước. Nếu chỉ biết có dùng cloud mà chưa xác định được bản chất giao dịch, chọn Cần rà phạm vi. Nếu thiếu thông tin luồng thì chọn Chưa rõ. |
| P14 | `sensitiveTransfer` | Khi chuyển giao đã áp dụng đủ biện pháp bảo mật vật lý cho thiết bị lưu và truyền, mã hóa, ẩn danh dữ liệu và các biện pháp bảo mật khác cần thiết? | Có đủ các nhóm mới chọn Có. Biết chắc thiếu một nhóm thì chọn Không. Nếu chưa xác minh, chọn Chưa rõ. Không gửi bằng chứng cho website. |

### E · Quy mô và chủ thể

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| E01 | `(personal ∧ isOrg)` | Doanh nghiệp đã xác định thuộc nhóm nào theo hồ sơ pháp lý hiện tại? | `MICRO` Siêu nhỏ. `SMALL` Nhỏ hoặc khởi nghiệp đủ điều kiện, ngoài nhóm siêu nhỏ. `OTHER` Không thuộc các nhóm trên. Câu E01–E05 xét toàn doanh nghiệp. Không suy từ số nhân viên, tuổi công ty hay tên gọi startup. Nếu chưa xác nhận, chọn Chưa rõ. |
| E02 | `personal` | Chủ thể vận hành có kinh doanh dịch vụ xử lý dữ liệu cá nhân thuộc danh mục tại Điều 21 NĐ 356? | Ví dụ có thể gồm vận hành phần mềm tự động xử lý dữ liệu thay khách hàng. Kiểm tra dịch vụ bán cho khách, không suy từ việc mình sử dụng phần mềm hay công cụ bên ngoài. |
| E03 | `(personal ∧ smallGroup)` | Trên toàn doanh nghiệp hoặc hộ kinh doanh có trực tiếp xử lý dữ liệu cá nhân nhạy cảm? | Kể cả luồng khác như nhân sự, hồ sơ sức khỏe hoặc dữ liệu theo dõi hành vi dùng dịch vụ trên mạng. Nếu có, doanh nghiệp nhỏ/siêu nhỏ và hộ kinh doanh không được áp dụng miễn trừ Điều 38. |
| E04 | `(personal ∧ smallGroup)` | Tính từ khi bắt đầu hoạt động, doanh nghiệp hoặc hộ kinh doanh đã xử lý dữ liệu cá nhân của ít nhất 100.000 người khác nhau? | Đếm chủ thể trên toàn đơn vị, không đếm lượt gọi, số bản ghi hay chỉ người dùng hiện tại. |
| E05 | `(personal ∧ isOrg ∧ E01=SMALL ∧ eligible)` | Trong thời gian được lựa chọn, doanh nghiệp đã chọn không thực hiện nhóm nghĩa vụ tại khoản 2 Điều 38? | Gồm Điều 21, Điều 22 và khoản 2 Điều 33 của Luật 91. Nếu chưa xác nhận lựa chọn, chọn Chưa rõ. |
| E06 | `(controller ∧ ¬isIndiv ∧ ¬relief)` | Tình trạng hồ sơ đánh giá tác động xử lý dữ liệu cá nhân của doanh nghiệp hoặc hộ kinh doanh là gì? | `OLD` Hồ sơ theo NĐ 13 đã được cơ quan chuyên trách tiếp nhận trước 01/01/2026 và bao phủ hoạt động này. `SENT` Đã lập, giữ sẵn và gửi theo cơ chế từ 01/01/2026. `MISSING` Chưa hoàn tất việc lập, giữ sẵn hoặc gửi. Xét hồ sơ có bao phủ hoạt động này. Với giai đoạn sắp mở beta chưa chuẩn bị hồ sơ, chọn Chưa hoàn tất để nhận hướng dẫn chuẩn bị trước ra mắt. Gửi hồ sơ và được thẩm định đạt là hai việc khác nhau. |
| E07 | `(personal ∧ ¬isIndiv ∧ ¬relief)` | Đã chỉ định bộ phận hoặc nhân sự đủ năng lực, hoặc thuê bên cung cấp dịch vụ bảo vệ dữ liệu cá nhân đủ điều kiện? | Đối chiếu văn bản chỉ định, năng lực hoặc hợp đồng dịch vụ. |

### C · Cloud

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| C01 | `personal` | Dữ liệu cá nhân của luồng này có được xử lý trên dịch vụ điện toán đám mây? | Xét cả nền tảng BaaS/PaaS/serverless, cơ sở dữ liệu đám mây, dịch vụ đăng nhập, lưu tệp, gửi email, nhật ký/đo lường trên cloud và bản sao lưu khi đã xác định kiến trúc. |
| C02 | `cloud` | Dữ liệu cá nhân được mã hóa khi lưu, kể cả bản sao lưu trên cloud? | Kiểm tra cả cơ sở dữ liệu chính, kho tệp và bản sao lưu/export. |
| C03 | `cloud` | Dữ liệu cá nhân được mã hóa khi truyền qua các kết nối của dịch vụ cloud? | Kiểm tra HTTPS/TLS ở mọi chặng giữa trình duyệt, API, cơ sở dữ liệu, webhook và dịch vụ bên ngoài. |
| C04 | `cloud` | Đã phân quyền chặt chẽ và kiểm soát truy cập trái phép vào dữ liệu trên cloud? | Với sản phẩm làm bằng vibe coding, kiểm tra thêm quyền theo hàng (RLS/security rules), khóa truy cập đặc quyền không lộ phía trình duyệt, thư mục lưu tệp không mở công khai và quản lý tài khoản quản trị trong nhóm nhỏ. |
| C05 | `cloud` | Đơn vị, hộ kinh doanh hoặc cá nhân vận hành là bên ký hợp đồng xử lý dữ liệu cá nhân với đơn vị cung cấp cloud? | Xét hợp đồng liên quan đến xử lý dữ liệu, kể cả điều khoản điện tử (ToS/DPA trực tuyến) mà người sáng lập hoặc thành viên nhóm chấp nhận khi tạo tài khoản cloud/BaaS cho sản phẩm. Xác minh chủ thể đứng tên và từng mục đích. Nếu khách hàng chỉ định nền tảng hoặc dùng trung gian mà chưa rõ bên ký, chọn Chưa rõ. |
| C06 | `cloudSigner` | Đã làm rõ luồng dữ liệu, vai trò, trách nhiệm và ghi yêu cầu bảo mật, kỹ thuật, tổ chức vào hợp đồng? | Đối chiếu cả các phụ lục (DPA). Đây chỉ là một phần nội dung cần rà soát. |
| C07 | `cloudSigner` | Hợp đồng có nêu rõ việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân? | Xem bản đang áp dụng và phụ lục. Điều khoản mẫu của nền tảng cloud nước ngoài, điều khoản chọn luật chung hoặc tên quốc gia đặt máy chủ chưa tự trả lời câu hỏi này. Nếu thiếu, chọn Không; nếu chưa rõ cách hiểu, chọn Chưa rõ. |
| C08 | `cloudSigner` | Đã cung cấp thông tin về bộ phận hoặc nhân sự bảo vệ dữ liệu cá nhân theo yêu cầu liên quan đến hợp đồng cloud? | Kiểm tra hợp đồng, phụ lục, cấu hình đầu mối liên hệ trong tài khoản/DPA hoặc trao đổi có thể đối chiếu. Không nhập thông tin liên hệ. Không suy từ việc đã chỉ định người phụ trách ở E07 hay ngoại lệ ở HS04. |
| C09 | `cloudSigner` | Tình trạng thực hiện thủ tục hành chính về bảo vệ dữ liệu cá nhân liên quan tới hợp đồng cloud này? | `DONE` Đã xác định và thực hiện các thủ tục áp dụng. `MISSING` Đã xác định có thủ tục cần làm nhưng còn thiếu. `CHECK` Cần rà phạm vi hoặc chưa phát sinh thủ tục. Dựa vào đối chiếu của người phụ trách. Nếu chưa phát sinh thủ tục, chưa xác định được phạm vi hoặc có tranh luận, chọn Cần rà phạm vi. Nếu đơn thuần thiếu thông tin, chọn Chưa rõ. |

### A · Trí tuệ nhân tạo

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| A01 | `T` | Có dùng hệ thống AI để xử lý nhóm dữ liệu này? | Xét chính luồng dữ liệu người dùng này, gồm đầu vào/prompt, truy xuất RAG, huấn luyện hoặc kết quả suy luận. **Chỉ dùng công cụ AI để viết mã nguồn (vibe coding) bằng dữ liệu giả không làm câu này là Có.** Ngược lại, nếu sản phẩm gọi API AI xử lý dữ liệu người dùng hoặc bạn đang đánh giá luồng đưa dữ liệu thật của người dùng beta vào công cụ AI lập trình, chọn Có. Chưa biết cách dịch vụ dùng dữ liệu thì chọn Chưa rõ. |
| A02 | `personalAI` | Đã phân loại rủi ro của việc xử lý dữ liệu cá nhân bằng AI để chọn biện pháp bảo vệ? | Cần xem rủi ro với cá nhân. Việc phân loại cả hệ thống theo Luật Trí tuệ nhân tạo là bước riêng. |
| A03 | `(personalAI ∧ controller)` | AI có tự động xử lý dữ liệu cá nhân trong luồng này? | Ví dụ tự động phân tích nội dung, xếp hạng, chấm điểm hoặc tạo hồ sơ. Nếu chưa xác định, chọn Chưa rõ. |
| A04 | `autoAI` | Đã thông báo việc xử lý tự động, giải thích nguyên tắc và ảnh hưởng, đồng thời cho phép không tham gia? | Chọn Có khi có đủ ba yếu tố. Kiểm tra thử lựa chọn từ chối bằng dữ liệu giả. |
| A13 | `(personalAI ∧ liveStage)` | Đã xác định kỳ đánh giá tuân thủ bảo vệ dữ liệu cá nhân hằng năm đối với hoạt động xử lý bằng hệ thống AI này chưa? | `DUE` Đã xác định có kỳ cần hoàn thành. `FIRST` Đã xác định chưa tới kỳ đầu. `CHECK` Có vướng mắc về phạm vi hoặc mốc áp dụng. Câu này chỉ hiện khi đã có người dùng thật (`LIVE`). Đối chiếu phạm vi, mốc bắt đầu và kỳ gần nhất với người phụ trách. Không tự tính từ ngày mua tài khoản, ngày dùng website hoặc năm dương lịch. Nếu chỉ thiếu thông tin, chọn Chưa rõ. |
| A14 | `aiYearDue` | Đã hoàn thành đánh giá tuân thủ cho kỳ cần kiểm tra, bao phủ luồng này? | Chỉ lập lịch hoặc phân công thực hiện thì chưa hoàn thành. Kết quả đánh giá rủi ro khi dùng AI ở A02 không thay thế việc rà tuân thủ này. |
| A05 | `A01=Y` | Chủ thể vận hành làm gì với hệ thống AI này? | `VENDOR` Cung cấp hoặc đưa vào sử dụng dưới tên, thương hiệu của mình (kể cả cá nhân hoặc nhóm nhỏ đóng gói ứng dụng AI dùng API mô hình của bên thứ ba). `DEPLOY` Triển khai hệ thống trong phạm vi kiểm soát để kinh doanh, cung cấp dịch vụ hoặc làm việc nghề nghiệp (không gồm sử dụng cá nhân phi thương mại). `BOTH` Cả hai vai trò. `USER` Chỉ sử dụng kết quả hoặc tương tác, không cung cấp hay triển khai. Đối chiếu Điều 3 Luật 134. Chỉ mua quyền truy cập không đủ để xác định vai trò. |
| A06 | `aiRegulatedRole` | Hệ thống AI bắt đầu hoạt động khi nào? | `OLD` Trước 01/03/2026. `MID` Từ 01/03 đến hết 14/08/2026. `NEW` Từ 15/08/2026 đến ngày đánh giá, hoặc chuẩn bị đưa vào sử dụng (mở beta). Mốc của chính hệ thống đang xét. Nếu thay đổi lớn và chưa xác định được phiên bản, chọn Chưa rõ. |
| A07 | `aiVendor` | Nhà cung cấp đã tự phân loại rủi ro của hệ thống trước khi đưa vào sử dụng? | Kiểm tra kết quả phân loại và mốc đưa hệ thống vào sử dụng. |
| A08 | `aiClassified` | Kết quả phân loại do nhà cung cấp xác định là gì? | `HIGH` Cao. `MED` Trung bình. `LOW` Thấp. Đây là thông tin tự khai. Hệ thống không tự phân loại thay doanh nghiệp. |
| A09 | `aiRegulatedRole` | Khi đối chiếu Phụ lục Quyết định 33, hệ thống có khớp mô tả nào không? | `MATCH` Có dấu hiệu khớp danh mục. `EXCLUSION` Có dấu hiệu khớp nhưng có thể thuộc trường hợp loại trừ. `NO` Đã đối chiếu và không thấy mục phù hợp. Mở danh mục chính thức, xét mục đích và cách vận hành. Nếu có thể thuộc khoản 2 Điều 8 NĐ 142, chuyển rà soát. Không suy từ tên sản phẩm. |
| A10 | `aiNotify` | Nhà cung cấp đã thông báo kết quả phân loại cho Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng? | Xem xác nhận từ kênh tiếp nhận hợp lệ tại thời điểm thực hiện. Đối chiếu riêng chuyển tiếp. |
| A11 | `aiDeployer` | Việc sửa đổi hoặc tích hợp của doanh nghiệp có làm phát sinh rủi ro mới hoặc cao hơn so với công bố ban đầu? | Xét cả thay đổi mục đích sử dụng hoặc chức năng. |
| A12 | `(aiDeployer ∧ A11=Y)` | Đã phối hợp với nhà cung cấp để rà soát và phân loại lại? | Kiểm tra hồ sơ trước và sau khi thay đổi. |

### X · Chuyển và cập nhật hồ sơ

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| X01 | `personal` | Dữ liệu cá nhân được chuyển đến nơi lưu trữ nào? | `ABROAD` Dữ liệu đang lưu tại Việt Nam được chuyển tới nơi lưu ngoài Việt Nam (ví dụ BaaS/cloud chọn vùng Singapore, Mỹ, châu Âu), kể cả khi đồng thời dùng cloud nước ngoài. `FZONE` Có chuyển giao dữ liệu thu thập, lưu ở Việt Nam lên cloud của nhà cung cấp ở nước ngoài, kể cả khi vùng lưu tại Việt Nam, ngoài trường hợp trên. `NO` Đã loại trừ cả hai. Xác minh nơi lưu ban đầu, máy chủ đích, bản sao và pháp nhân cung cấp cloud cho từng đường lưu trữ. Nếu chỉ biết thương hiệu, chọn Chưa rõ. |
| X02 | `personal` | Từ Việt Nam, bên vận hành có chuyển dữ liệu cá nhân cho tổ chức hoặc cá nhân ở nước ngoài? | Rà bên nhận, dịch vụ email giao dịch/xác thực, hỗ trợ kỹ thuật, công cụ đo lường và bên xử lý phụ ngoài nước. Nếu chỉ biết có thể truy cập mà chưa xác định thực tế chuyển, chọn Chưa rõ. |
| X03 | `personal` | Dữ liệu cá nhân thu thập tại Việt Nam có được đưa lên nền tảng ngoài Việt Nam để xử lý? | Ví dụ gọi API AI/LLM hoặc công cụ phân tích có máy chủ xử lý ngoài Việt Nam, kể cả khi nhà cung cấp nêu không lưu prompt lâu dài. |
| X04 | `(xBorder ∧ cloud ∧ isOrg)` | Toàn bộ hoạt động chuyển đang xét chỉ là lưu trên cloud dữ liệu của chính người lao động thuộc cơ quan, tổ chức? | Chỉ hiện với `S03=ORG` (điểm b khoản 6 Điều 20 ghi “cơ quan, tổ chức”). Chỉ chọn Có khi toàn bộ luồng chỉ lưu dữ liệu người lao động của chính đơn vị. Tách việc tạo tài khoản, ghi nhật ký, ký điện tử, gửi thư, ứng viên, người góp vốn không có quan hệ lao động và xử lý bằng AI. |
| X05 | `(xBorder ∧ ¬employeeOnly)` | Có dấu hiệu thuộc ngoại lệ khác đối với đánh giá tác động chuyển xuyên biên giới? | Kiểm tra khoản 6 Điều 20 Luật 91 và khoản 3 Điều 17 NĐ 356. Ví dụ cá nhân tự chuyển, báo chí, công khai theo luật, khẩn cấp, nhân sự xuyên biên giới theo quy định, một số hợp đồng, thủ tục quốc tế hoặc trường hợp hộ kinh doanh muốn đối chiếu điểm b khoản 6 Điều 20. Nếu chỉ nghi ngờ, chọn Có để rà soát. |
| X06 | `(xBorder ∧ ¬employeeOnly ∧ ¬otherException)` | Tình trạng hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới là gì? | `OLD` Hồ sơ theo NĐ 13 đã được cơ quan chuyên trách tiếp nhận trước 01/01/2026 và bao phủ hoạt động này. `SENT` Đã lập, giữ sẵn và gửi theo cơ chế từ 01/01/2026. `MISSING` Chưa hoàn tất việc lập, giữ sẵn hoặc gửi. Xét hồ sơ chuyển của chủ thể (áp dụng cho cả doanh nghiệp, hộ kinh doanh và cá nhân), riêng với hồ sơ xử lý. Với giai đoạn sắp mở beta chưa chuẩn bị, chọn Chưa hoàn tất để nhận hướng dẫn chuẩn bị trước ra mắt. Chọn Chưa rõ nếu không biết hồ sơ cũ bao phủ luồng này hay chưa. |
| X07 | `anyFile` | Nội dung của ít nhất một hồ sơ đã gửi có thay đổi hoặc xuất hiện sự kiện phải cập nhật? | Ví dụ đổi nhà cung cấp cloud/AI, đổi đơn vị bảo vệ dữ liệu, tổ chức lại hoặc thay đổi ngành, nghề, dịch vụ đã đăng ký liên quan. Xét cả các thay đổi khác trong hồ sơ. |

### N · Cấp dịch vụ mạng

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| N01 | `T` | Sản phẩm hoặc hoạt động này có cung cấp cho người dùng tại Việt Nam dịch vụ trên mạng viễn thông, Internet hoặc dịch vụ gia tăng trên không gian mạng? | Xét vai trò bên cung cấp dịch vụ đang rà soát (gồm web app, ứng dụng di động, SaaS, công cụ trực tuyến sắp mở beta hoặc đã có người dùng tại Việt Nam). Chỉ mua cloud để dùng nội bộ chưa đủ để chọn Có. Nếu chưa phân định, chọn Chưa rõ. |
| N02 | `enterpriseProvider` | Đã có phương án ứng cứu khẩn cấp cho dịch vụ khi gặp sự cố an ninh mạng? | Xem phương án thực tế, đầu mối và kênh báo cáo. Chỉ hiện với `S03=ORG`. |
| N03 | `enterpriseProvider` | Đã cảnh báo người dùng về rủi ro và hướng dẫn biện pháp phòng ngừa khi sử dụng dịch vụ? | Y / N / U |
| N04 | `enterpriseProvider` | Dịch vụ xử lý nhóm dữ liệu nào của người dùng tại Việt Nam trong khoản 1 Điều 19 NĐ 333? | `ALL` Đầy đủ nhóm và trường nêu trong quy định. `PART` Chỉ một phần danh mục. `NONE` Không có mục nào trong danh mục. `REL` Chỉ có dữ liệu quan hệ hoặc trường hợp chưa khớp danh mục. Đối chiếu thông tin cá nhân và dữ liệu do người dùng tạo như tên tài khoản, thời gian dùng, thẻ tín dụng, email, IP đăng nhập và đăng xuất gần nhất, số điện thoại đăng ký. Xét cả dịch vụ, ngoài luồng riêng tại P01. |
| N05 | `localData` | Các dữ liệu đã xác định trong danh mục có được lưu tại Việt Nam và có thể truy xuất kịp thời? | Đối chiếu sơ đồ lưu trữ và thử truy xuất. Không suy từ nơi đặt trụ sở nhà cung cấp. |
| N06 | `(enterpriseProvider ∧ N04=PART)` | Đã phối hợp với lực lượng chuyên trách thuộc Bộ Công an để xác nhận các loại dữ liệu thực tế đang xử lý? | Không tự thu thêm dữ liệu để lấp đầy danh mục. |
| N07 | `enterpriseProvider` | Đã thiết lập cơ chế lưu ít nhất 12 tháng cho loại nhật ký phục vụ điều tra, xử lý vi phạm thuộc điểm b khoản 2 Điều 25 Luật An ninh mạng? | Chỉ xét nhật ký thuộc diện của dịch vụ, không áp cho tất cả log. Đối chiếu thời gian lưu và cơ chế lưu trữ thay thế. Nếu chưa phân định được loại nhật ký, chọn Chưa rõ. |
| N08 | `(logPlan ∧ liveStage)` | Đã kiểm tra được việc lưu thực tế đối với loại nhật ký này chưa? | `Y` Có bằng chứng lưu đủ ít nhất 12 tháng. `N` Đã phát hiện thiếu hoặc mất trước hạn. `EARLY` Hệ thống mới, chưa thể quan sát đủ 12 tháng. Chỉ hiện khi `S04=LIVE`. Kiểm tra toàn bộ nơi lưu hợp lệ. Nếu hệ thống mới và đã có bằng chứng mất sớm, chọn Đã phát hiện thiếu. Thiếu chứng cứ thì chọn Chưa rõ. |

### H · Vai trò đối với hệ thống

| Câu | Hiện khi | Nội dung | Đáp án riêng và gợi ý |
|---|---|---|---|
| H01 | `T` | Hệ thống thông tin đặt tại Việt Nam có phục vụ ứng dụng CNTT trong hoạt động cơ quan, tổ chức nhà nước hoặc cung cấp dịch vụ trực tuyến phục vụ người dân, doanh nghiệp? | Xét đúng hệ thống của hoạt động này theo Điều 2 NĐ 331. Nếu sản phẩm chỉ chạy hoàn toàn trên nền tảng cloud/PaaS đặt máy chủ ngoài Việt Nam (chưa có hệ thống đặt tại Việt Nam), chọn Không. Trường hợp chỉ dùng dịch vụ bên khác tại Việt Nam hoặc chưa xác định địa điểm, chọn Chưa rõ nếu chưa đủ căn cứ. |
| H02 | `systemOrg` | Doanh nghiệp giữ vai trò nào với hệ thống này? | `OWNER` Chủ quản. `OP` Đơn vị vận hành. `BOTH` Cả hai. `OTHER` Vai trò liên quan khác. Chỉ hiện với `S03=ORG` (hộ kinh doanh và cá nhân có `H01=Y` chuyển trực tiếp sang rà riêng `HT03`). Đối chiếu quyết định đầu tư, thẩm quyền quản lý và thỏa thuận vận hành. Vai trò chủ quản hệ thống khác với chủ quản dữ liệu. |
| H03 | `systemOwner` | Đã bố trí bộ phận hoặc nhân sự chuyên trách về an ninh mạng phù hợp với cấp độ hệ thống? | Kiểm tra quyết định giao việc. Nếu chưa xác định được cấp độ để so sánh, chọn Chưa rõ. |
| H04 | `systemOperator` | Việc xác định cấp độ của hệ thống đang vận hành thuộc trường hợp nào? | `NORMAL` Đã xác minh thuộc thủ tục tại Điều 20 NĐ 331, không có vấn đề chuyển tiếp. `SPECIAL` Đã có cấp độ theo quy định cũ, có thể chuyển tiếp, cần xác định lại hoặc có thủ tục riêng. Xét cả lịch sử đầu tư, thời điểm xác định cấp độ và thay đổi hệ thống. |
| H05 | `(systemOperator ∧ H04=NORMAL)` | Đơn vị vận hành đã lập hồ sơ đề xuất cấp độ cho hệ thống đang vận hành? | Câu này chỉ xét việc lập hồ sơ. Thẩm quyền, gửi, phê duyệt và biện pháp từng cấp độ phải kiểm tra riêng. |

## Phụ lục D · Ma trận quy tắc và hành động

Dùng toàn bộ cho full. Bỏ AI03–AI07 cho core. Áp dụng bảng quyết định tại mục 4 cho từng dòng. Hai cột Ngoại lệ và Rà riêng dùng F khi không có nhánh tương ứng. Với mục chỉ rà soát, cột Rà riêng là T, cột Đã làm là F và không phát sinh GAP. Mỗi mã nguồn tham chiếu về Phụ lục A. Các hành động dưới đây là gợi ý vận hành, phải điều chỉnh cách hiển thị theo trạng thái tại mục 6. Không trình bày minh chứng gợi ý như một biểu mẫu bắt buộc theo luật.

### SC · Cảnh báo sự cố

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| SC01 · 0 | `S02=Y` | `F` | `T` | `F` |

**SC01 · Sự cố cần xử lý ngay**

Căn cứ theo **N** Điều 40 khoản 1 điểm c, Điều 41 khoản 3 · **P** Điều 23 khoản 1–4 · **G** Điều 28 khoản 1, Điều 29 khoản 1.

**Phụ trách sự cố** — Kích hoạt ứng cứu, ghi nhận thời điểm phát hiện và liên hệ ngay đầu mối an ninh, pháp chế. Xác định vai trò, thiệt hại, nghĩa vụ báo cáo và kênh phù hợp. Minh chứng gợi ý gồm biên bản và dấu thời gian thông báo.

**Khi nào coi là xong?** Đầu mối đã tiếp nhận, ghi mốc phát hiện, phân loại và quyết định việc thông báo theo từng chế độ. Tiếp tục quy trình ứng cứu đến khi đóng sự cố.

Nhà cung cấp thuộc Điều 41 phải ứng cứu và báo cáo ngay khi có sự cố an ninh mạng. Bên xử lý khi phát hiện vi phạm dữ liệu cá nhân phải báo kịp thời cho bên kiểm soát hoặc bên kiểm soát và xử lý. Mốc tối đa 72 giờ từ khi phát hiện chỉ gắn với chủ thể và điều kiện tại khoản 1 Điều 23. Xét riêng khoản 3. Không chờ hết thời hạn.

### DL · Dữ liệu số

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| DL01 · 1 | `hasDataRole` | `F` | `F` | `D02 ∈ {CORE, IMPORTANT, OTHER}` |
| DL02 · 3 | `hasDataRole` | `F` | `F` | `D03=Y` |
| DL03 · 2 | `manages` | `F` | `F` | `D04=Y` |
| DL04 · 2 | `manages` | `F` | `F` | `D05=Y` |
| DL05 · 1 | `(specialData ∨ D02=UNSET)` | `F` | `T` | `F` |
| DL06 · 1 | `(specialData ∧ D06=Y ∧ P01=N)` | `F` | `T` | `F` |
| DL07 · 1 | `(specialData ∧ D06=Y ∧ personal)` | `F` | `T` | `F` |

**DL01 · Phân loại dữ liệu số**

Căn cứ theo **D** Điều 3 khoản 13–14, Điều 13 khoản 1 điểm b và khoản 2 · **Q** Điều 1 và Phụ lục mục I, II.

**Phụ trách dữ liệu** — Đối chiếu danh mục theo từng tập dữ liệu và ghi lại lý do xếp nhóm. Minh chứng gợi ý gồm bảng phân loại kèm mục đã đối chiếu.

**Khi nào coi là xong?** Từng tập dữ liệu có người chịu trách nhiệm, căn cứ phân loại và ngày rà lại.

Kiểm tra việc đã phân loại. Công cụ không xác nhận phân loại chính xác.

**DL02 · Quy trình quản trị đang vận hành**

Căn cứ theo **D** Điều 15 khoản 1, 2, 4.

**Phụ trách dữ liệu** — Xác định người quản lý, quy tắc chất lượng và bước sửa dữ liệu sai phù hợp thực tế. Minh chứng gợi ý gồm quy trình và một lần kiểm tra gần nhất.

**Khi nào coi là xong?** Quy trình được giao người phụ trách và có kết quả kiểm tra chất lượng của một kỳ thực tế.

Đây là chỉ dấu thực hiện quản trị. Cách tổ chức cụ thể tùy điều kiện của doanh nghiệp.

**DL03 · Đánh giá và xử lý rủi ro dữ liệu**

Căn cứ theo **D** Điều 25 khoản 3–4 · **H** Điều 16 khoản 2 · **G** Điều 42 khoản 3.

**Chủ quản dữ liệu** — Ghi nhận rủi ro, biện pháp giảm thiểu và đầu mối thông báo khi phát sinh. Kiểm tra quy định riêng nếu dữ liệu thuộc danh mục. Minh chứng gợi ý gồm bảng rủi ro và việc đã xử lý.

**Khi nào coi là xong?** Có bản đánh giá rủi ro cho đúng nhóm dữ liệu và bằng chứng triển khai biện pháp tương ứng.

Không tự suy ra phải lập thêm một hồ sơ theo NĐ 165 cho dữ liệu đồng thời là dữ liệu cá nhân.

**DL04 · Tiếp nhận yêu cầu thu hồi, xóa, hủy**

Căn cứ theo **D** Điều 26 khoản 1.

**Chủ quản dữ liệu** — Thiết lập kênh xác minh yêu cầu và thử quy trình thu hồi, xóa hoặc hủy với dữ liệu giả. Kiểm tra căn cứ phải lưu. Minh chứng gợi ý gồm kết quả thử xử lý yêu cầu.

**Khi nào coi là xong?** Thử một yêu cầu giả từ lúc tiếp nhận đến khi ghi kết quả thu hồi, xóa, hủy hoặc lý do giữ lại.

**DL05 · Phạm vi dữ liệu quan trọng hoặc cốt lõi**

Căn cứ theo **D** Điều 13 khoản 1 điểm b và khoản 2, Điều 25 khoản 4, Điều 27 khoản 3 · **Q** Điều 1 và Phụ lục mục I, II · **G** Điều 42 khoản 3.

**Pháp chế và chủ quản** — Xác nhận nhóm dữ liệu trước khi quyết định chuyển hoặc thay đổi cơ chế bảo vệ. Nếu thuộc danh mục, đối chiếu chế độ riêng theo vai trò. Minh chứng gợi ý gồm đối chiếu danh mục và ý kiến người chịu trách nhiệm.

**Khi nào coi là xong?** Đã nhận diện chính xác mục danh mục hoặc ghi căn cứ loại trừ và chuyển việc cho người có thẩm quyền.

Khi chưa phân loại, cần làm rõ trước. Chưa thể xác định nghĩa vụ riêng cho nhóm này.

**DL06 · Chuyển dữ liệu quan trọng hoặc cốt lõi phi cá nhân**

Căn cứ theo **D** Điều 23 khoản 2–3 · **H** Điều 12 khoản 1, 4–6, 8 · **Q** Điều 1 và Phụ lục mục I, II.

**Pháp chế và chủ quản** — Kiểm tra ngay thủ tục trước chuyển. Với dữ liệu cốt lõi, kiểm tra kết quả đánh giá đạt trước quyết định chuyển. Với dữ liệu quan trọng, kiểm tra hồ sơ và mốc gửi trước 15 ngày theo khoản 6. Minh chứng gợi ý gồm hồ sơ và mốc gửi hoặc kết quả đánh giá.

**Khi nào coi là xong?** Người phụ trách xác nhận chế độ áp dụng cho phần phi cá nhân và các bước hồ sơ, thẩm định hoặc thông báo tương ứng.

Chỉ xét tập thuần phi cá nhân. Nếu chưa biết có thuộc danh mục hay không, xem DL05 trước.

**DL07 · Dữ liệu cá nhân đồng thời thuộc danh mục**

Căn cứ theo **D** Điều 23 khoản 2 · **H** Điều 16 khoản 2 · **G** Điều 42 khoản 3 · **P** Điều 20 khoản 1–2, Điều 21 khoản 1, 3.

**Pháp chế và chủ quản** — Xác minh phần giao nhau và vai trò chủ quản. Đối chiếu hồ sơ dữ liệu cá nhân cho phần thuộc khoản 2 Điều 16 đã sửa. Tách phần phi cá nhân. Minh chứng gợi ý gồm bản đồ phân tách tập dữ liệu và hồ sơ liên quan.

**Khi nào coi là xong?** Bản đồ chỉ ra phần giao thoa và việc nào thực hiện theo từng chế độ, không tính lặp hồ sơ.

Không cộng thêm đánh giá rủi ro hoặc đánh giá tác động chuyển, xử lý theo NĐ 165 cho phần thuộc quy định này. Không suy ra miễn mọi nghĩa vụ khác.

### CN · Dữ liệu cá nhân

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| CN01 · 1 | `personal` | `F` | `F` | `P04=Y` |
| CN02 · 1 | `sensitive` | `F` | `F` | `P05=Y` |
| CN03 · 2 | `controller` | `F` | `F` | `P06=Y` |
| CN04 · 1 | `collects` | `F` | `P08=OTHER` | `P08=CONSENT` |
| CN05 · 1 | `consent` | `F` | `F` | `P09=Y` |
| CN06 · 2 | `consent` | `F` | `F` | `P10=Y` |
| CN07 · 1 | `(consent ∧ sensitive)` | `F` | `F` | `P11=Y` |
| CN08 · 1 | `processor` | `F` | `F` | `P12=Y` |
| CN09 · 2 | `(personal ∧ P02=THIRD)` | `F` | `T` | `F` |
| CN10 · 1 | `(sensitive ∧ P13 ∈ {Y, CHECK})` | `F` | `P13=CHECK` | `P14=Y` |

**CN01 · Mục đích và phạm vi xử lý**

Căn cứ theo **P** Điều 3 khoản 2, Điều 30 khoản 1.

**Chủ sản phẩm** — Gắn từng trường với mục đích cụ thể. Loại phần không cần khỏi biểu mẫu, nhật ký và đầu vào AI. Minh chứng gợi ý gồm bảng trường dữ liệu theo mục đích.

**Khi nào coi là xong?** Mỗi trường dữ liệu có mục đích cụ thể và luồng đã bỏ các trường không cần thiết.

**CN02 · Kiểm soát dữ liệu nhạy cảm**

Căn cứ theo **P** Điều 2 khoản 3 · **G** Điều 4 khoản 1–2.

**An toàn thông tin** — Giới hạn người truy cập và ghi nhận biện pháp bảo mật, quy trình xử lý riêng. Minh chứng gợi ý gồm ma trận quyền và quy trình xử lý.

**Khi nào coi là xong?** Người có quyền, biện pháp bảo vệ và quy trình cho từng nhóm nhạy cảm đã được kiểm tra.

**CN03 · Thực hiện quyền của cá nhân**

Căn cứ theo **P** Điều 4 khoản 1, Điều 37 khoản 1 điểm e và khoản 3 · **G** Điều 5 khoản 1.

**Phụ trách bảo vệ dữ liệu** — Công bố cách gửi yêu cầu, phân công xử lý, chuẩn hóa biểu mẫu và thử một yêu cầu giả. Minh chứng gợi ý gồm hướng dẫn công khai và kết quả thử.

**Khi nào coi là xong?** Có kênh công bố, người xử lý và kết quả thử một yêu cầu đến bước trả lời.

**CN04 · Căn cứ trước khi thu thập**

Căn cứ theo **P** Điều 11 khoản 1, Điều 19 khoản 1–2, Điều 39 khoản 1.

**Pháp chế** — Đối chiếu căn cứ theo từng mục đích. Nếu dựa vào ngoại lệ, xác định đúng điều khoản, lưu lý do và kiểm tra cơ chế giám sát. Minh chứng gợi ý gồm bảng mục đích, căn cứ và tài liệu đối chiếu.

**Khi nào coi là xong?** Căn cứ thu thập được xác nhận cho đúng chủ thể, mục đích và thời điểm trước thu thập.

Chỉ kiểm tra căn cứ tự khai. Xét riêng hoạt động đã có đồng ý hoặc thỏa thuận hợp lệ theo chế độ chuyển tiếp.

**CN05 · Lựa chọn tự nguyện, đủ thông tin**

Căn cứ theo **P** Điều 9 khoản 2, khoản 4 điểm a, b, d · **G** Điều 6 khoản 3.

**Thiết kế sản phẩm** — Hiển thị đủ thông tin, bỏ lựa chọn mặc định và tách mục đích. Kiểm thử cả đường từ chối. Minh chứng gợi ý gồm ảnh giao diện và kịch bản kiểm thử.

**Khi nào coi là xong?** Thử biểu mẫu mới thấy lựa chọn để trống, đủ thông tin, có thể từ chối và tách mục đích.

**CN06 · Lưu bằng chứng đồng ý**

Căn cứ theo **P** Điều 9 khoản 3 · **G** Điều 6 khoản 1–2.

**Kỹ thuật** — Lưu nội dung, người xác nhận, thời điểm và phiên bản theo cách có thể kiểm chứng. Giới hạn truy cập. Minh chứng gợi ý gồm bản ghi đồng ý mẫu đã ẩn danh.

**Khi nào coi là xong?** Có thể truy lại đúng người, thời điểm và phiên bản nội dung đã đồng ý trong nguồn nội bộ.

**CN07 · Thông tin khi xin đồng ý với dữ liệu nhạy cảm**

Căn cứ theo **G** Điều 6 khoản 4.

**Chủ sản phẩm** — Nêu rõ tính nhạy cảm của dữ liệu khi xin đồng ý và kiểm tra lại giao diện. Minh chứng gợi ý gồm phiên bản thông báo.

**Khi nào coi là xong?** Bản thông báo trước lúc đồng ý nhận diện rõ dữ liệu nhạy cảm đang xử lý.

**CN08 · Nhận và xử lý dữ liệu theo thỏa thuận**

Căn cứ theo **P** Điều 2 khoản 8, Điều 37 khoản 2 điểm a–b.

**Pháp chế hợp đồng** — Đối chiếu ngày thỏa thuận với lần nhận đầu tiên. Làm rõ chỉ dẫn và xử lý sai lệch với bên giao. Minh chứng gợi ý gồm hợp đồng và mốc tiếp nhận đầu tiên.

**Khi nào coi là xong?** Có thỏa thuận trước tiếp nhận và luồng thực tế nằm trong phạm vi được giao.

Nếu doanh nghiệp vừa kiểm soát vừa xử lý, vẫn cần đối chiếu khoản 3 Điều 37. Câu này chỉ xét bên thuần xử lý.

**CN09 · Vai trò bên thứ ba**

Căn cứ theo **P** Điều 2 khoản 7–10, Điều 23 khoản 1.

**Pháp chế** — Đối chiếu vai trò theo từng hoạt động và rà riêng căn cứ tham gia, nghĩa vụ liên quan. Minh chứng gợi ý gồm sơ đồ các bên và thỏa thuận.

**Khi nào coi là xong?** Có kết luận về vai trò, quyền sử dụng và trách nhiệm đối với từng mục đích của bên nhận.

**CN10 · Bảo vệ dữ liệu nhạy cảm khi chuyển giao**

Căn cứ theo **G** Điều 7 khoản 1–2 · **P** Điều 17.

**Pháp chế và an toàn thông tin** — Xác định bên giao, bên nhận, nghiệp vụ và phạm vi Điều 7. Nếu thuộc diện, kiểm tra từng nhóm biện pháp trong quá trình chuyển giao. Minh chứng gợi ý gồm bảng phân vai, căn cứ chuyển giao và biên bản kiểm tra các nhóm biện pháp.

**Khi nào coi là xong?** Đã chốt phạm vi chuyển giao. Nếu thuộc diện, có bằng chứng kiểm tra bảo mật vật lý, mã hóa, ẩn danh và các biện pháp liên quan.

Xét độc lập với việc qua biên giới. Trạng thái REVIEW yêu cầu xác định phạm vi trước khi kết luận. Chỉ mã hóa chưa đủ để trả lời Có.

### HS · Hồ sơ và tổ chức

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| HS01 · 1 | `(personal ∧ E02=Y)` | `F` | `T` | `F` |
| HS02 · 1 | `controller` | `relief` | `isIndiv` | `E06 ∈ {OLD, SENT}` |
| HS03 · 1 | `processor` | `relief` | `T` | `F` |
| HS04 · 2 | `personal` | `relief` | `isIndiv` | `E07=Y` |
| HS05 · 1 | `(anyFile ∧ X07=Y)` | `relief` | `T` | `F` |

**HS01 · Điều kiện cung cấp dịch vụ xử lý dữ liệu**

Căn cứ theo **G** Điều 21 khoản 1–9, Điều 22, Điều 25 khoản 1, 3 · **M** Điều 46 khoản 1–2.

**Pháp chế** — Đối chiếu dịch vụ thực tế với danh mục, điều kiện kinh doanh và thủ tục chứng nhận có liên quan. Minh chứng gợi ý gồm mô tả dịch vụ và hồ sơ điều kiện.

**Khi nào coi là xong?** Đã đối chiếu hoạt động thực tế với danh mục và xử lý thủ tục thuộc diện hoặc lưu căn cứ loại trừ.

Không kết luận nghĩa vụ cấp phép từ tên gọi SaaS hoặc việc sử dụng AI.

**HS02 · Hồ sơ đánh giá tác động xử lý**

Căn cứ theo **P** Điều 21 khoản 1–2, 5 · **G** Điều 19 khoản 1, 4 · **M** Điều 44 khoản 1 · **P** Điều 38 khoản 2–3 · **G** Điều 41 khoản 1–2 · **P** Điều 39 khoản 2 · **M** Điều 48, Điều 49 khoản 3 · **G** Điều 19 khoản 2 và Phụ lục, Mẫu số 10, 02a.

**Phụ trách bảo vệ dữ liệu** — Kiểm tra hồ sơ toàn doanh nghiệp, lưu sẵn và đối chiếu việc gửi một bản chính tới cơ quan chuyên trách thuộc Bộ Công an trong 60 ngày từ lần đầu xử lý nếu thuộc diện. Minh chứng gợi ý gồm mốc đầu, hồ sơ có phạm vi liên quan, tài liệu đính kèm và bằng chứng gửi hoặc tiếp nhận.

**Khi nào coi là xong?** Hồ sơ xử lý bao phủ luồng, có tài liệu kèm và bằng chứng gửi hoặc căn cứ chuyển tiếp. Lưu riêng tình trạng thẩm định.

Hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 có thể tiếp tục sử dụng theo Điều 39. Hồ sơ tiếp nhận trước 15/11/2026 cần đối chiếu chuyển tiếp theo NĐ 392. Đã gửi chưa chứng minh đúng hạn hay được thẩm định đạt. Với hộ kinh doanh (`S03=HOUSEHOLD`), được miễn khi không thuộc ba trường hợp loại trừ tại khoản 3 Điều 38. Với cá nhân/nhóm chưa lập pháp nhân (`S03=INDIV`), chuyển `REVIEW` để rà phạm vi áp dụng Điều 21, người đứng tên và nhu cầu đăng ký kinh doanh. Khi `S04=PRE_BETA`, chưa phát sinh mốc 60 ngày cho tới ngày đầu xử lý dữ liệu người dùng thật.

**HS03 · Hồ sơ của bên chỉ xử lý theo yêu cầu**

Căn cứ theo **P** Điều 21 khoản 3, 5 · **G** Điều 19 khoản 1, 4 · **M** Điều 44 khoản 1 · **P** Điều 38 khoản 2–3 · **G** Điều 41 khoản 1–2 · **P** Điều 39 khoản 2 · **M** Điều 48, Điều 49 khoản 3.

**Pháp chế hợp đồng** — Kiểm tra thỏa thuận về lập, lưu hồ sơ và đối chiếu quy định về việc gửi theo vai trò cụ thể. Không gán tự động thủ tục của bên kiểm soát. Minh chứng gợi ý gồm thỏa thuận, hồ sơ và xác nhận trách nhiệm.

**Khi nào coi là xong?** Phân công trách nhiệm trong thỏa thuận đã được đối chiếu với việc bên xử lý thực sự phải lập và giữ.

**HS04 · Đầu mối bảo vệ dữ liệu cá nhân**

Căn cứ theo **P** Điều 33 khoản 2 · **G** Điều 13, Điều 15–16 · **P** Điều 38 khoản 2–3 · **G** Điều 41 khoản 1–2.

**Lãnh đạo doanh nghiệp** — Kiểm tra điều kiện năng lực và văn bản chỉ định hoặc hợp đồng thuê dịch vụ. Minh chứng gợi ý gồm quyết định hoặc hợp đồng và hồ sơ năng lực.

**Khi nào coi là xong?** Có văn bản giao nhiệm vụ hoặc dịch vụ phù hợp, đủ bằng chứng năng lực và đầu mối hoạt động được.

Hộ kinh doanh được miễn có điều kiện theo khoản 3 Điều 38 giống doanh nghiệp siêu nhỏ. Với cá nhân hoặc nhóm nhỏ chưa lập pháp nhân (`S03=INDIV`), chuyển `REVIEW` để đối chiếu phạm vi khoản 2 Điều 33 và tối thiểu phân công rõ một người trong nhóm làm đầu mối bảo vệ dữ liệu.

**HS05 · Cập nhật hồ sơ đã gửi**

Căn cứ theo **P** Điều 22 khoản 1–3, Điều 39 khoản 2 · **G** Điều 20 khoản 3 · **M** Điều 45 · **P** Điều 38 khoản 2–3 · **G** Điều 41 khoản 1–2.

**Phụ trách bảo vệ dữ liệu** — Xem có thuộc diện phải cập nhật không. Nếu có, tách trường hợp cập nhật ngay tại khoản 2 khỏi cập nhật định kỳ 6 tháng khi có thay đổi. Minh chứng gợi ý gồm bảng thay đổi, ngày phát sinh và bản cập nhật.

**Khi nào coi là xong?** Đã xác định hồ sơ bị ảnh hưởng, thời điểm cập nhật và bằng chứng hoàn tất bước áp dụng cho từng bộ.

Chỉ rà thay đổi với hồ sơ đã khai. Tách hồ sơ xử lý và hồ sơ chuyển khi kiểm tra thực tế.

### CL · Điện toán đám mây

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| CL01 · 1 | `cloud` | `F` | `F` | `C02=Y` |
| CL02 · 1 | `cloud` | `F` | `F` | `C03=Y` |
| CL03 · 1 | `cloud` | `F` | `F` | `C04=Y` |
| CL04 · 2 | `cloudSigner` | `F` | `F` | `C06=Y` |
| CL05 · 2 | `cloudSigner` | `F` | `F` | `C07=Y` |
| CL06 · 2 | `cloudSigner` | `F` | `F` | `C08=Y` |
| CL07 · 2 | `cloudSigner` | `F` | `C09=CHECK` | `C09=DONE` |

**CL01 · Mã hóa khi lưu trên cloud**

Căn cứ theo **G** Điều 12 khoản 1, 4 · **P** Điều 30 khoản 3.

**Kỹ thuật hạ tầng** — Kiểm tra từng kho chính, bản sao và bản sao lưu. Bật mã hóa cho phần còn thiếu và kiểm tra lại. Minh chứng gợi ý gồm cấu hình lưu trữ và sao lưu.

**Khi nào coi là xong?** Đã kiểm tra việc mã hóa của kho chính, bản sao và bản sao lưu có dữ liệu của luồng.

**CL02 · Mã hóa khi truyền trên cloud**

Căn cứ theo **G** Điều 12 khoản 1, 4 · **P** Điều 30 khoản 3.

**Kỹ thuật hạ tầng** — Kiểm tra mọi kết nối mang dữ liệu cá nhân và xác nhận cơ chế mã hóa khi truyền. Minh chứng gợi ý gồm sơ đồ kết nối và cấu hình mã hóa.

**Khi nào coi là xong?** Đã kiểm tra việc mã hóa tại từng chặng truyền dữ liệu đi và về.

**CL03 · Quyền truy cập cloud**

Căn cứ theo **G** Điều 12 khoản 1, 4 · **P** Điều 30 khoản 3.

**Kỹ thuật hạ tầng** — Rà quyền theo công việc, thu hồi quyền thừa và thử truy cập bằng tài khoản mẫu. Minh chứng gợi ý gồm bảng quyền và biên bản rà soát.

**Khi nào coi là xong?** Quyền thừa được gỡ và phép thử tài khoản không có quyền bị từ chối.

**CL04 · Vai trò và điều khoản bảo mật cloud**

Căn cứ theo **G** Điều 12 khoản 2 điểm b–c.

**Pháp chế và hạ tầng** — Lập sơ đồ các bên, ghi trách nhiệm và yêu cầu bảo mật vào thỏa thuận với nhà cung cấp. Minh chứng gợi ý gồm sơ đồ luồng và điều khoản hợp đồng.

**Khi nào coi là xong?** Điều khoản có hiệu lực mô tả các bên, luồng, trách nhiệm và yêu cầu bảo mật, kỹ thuật, tổ chức.

Chỉ xét điểm b và c. Xem riêng CL05–CL07 cho điểm a. Chưa đánh giá trọn khoản 2 hoặc toàn bộ nghĩa vụ nhà cung cấp.

**CL05 · Điều khoản chấp hành pháp luật Việt Nam**

Căn cứ theo **G** Điều 12 khoản 2 điểm a.

**Pháp chế và mua sắm** — Đọc điều khoản hiện hành. Nếu thiếu, đề nghị nhà cung cấp bổ sung nội dung về pháp luật Việt Nam trong hợp đồng hoặc phụ lục có hiệu lực. Minh chứng gợi ý gồm điều khoản, phiên bản hợp đồng và phụ lục có hiệu lực.

**Khi nào coi là xong?** Bản hợp đồng hoặc phụ lục có hiệu lực nêu rõ việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.

Chỉ xét phần chấp hành pháp luật về bảo vệ dữ liệu cá nhân. Đề nghị đã gửi và biện pháp bù chưa chứng minh rằng điều khoản đã được bổ sung.

**CL06 · Cung cấp thông tin đầu mối trong quan hệ cloud**

Căn cứ theo **G** Điều 12 khoản 2 điểm a.

**Phụ trách bảo vệ dữ liệu** — Xác định thông tin đầu mối cần cung cấp và kiểm tra việc chuyển thông tin cho bên liên quan. Minh chứng gợi ý gồm điều khoản hoặc bản ghi cung cấp thông tin đầu mối.

**Khi nào coi là xong?** Có bằng chứng thông tin đúng đầu mối đã được cung cấp tới bên liên quan.

HS04 xét bố trí đầu mối. CL06 xét việc cung cấp thông tin theo điểm a. Không tự suy diễn quan hệ miễn trừ.

**CL07 · Thủ tục liên quan đến hợp đồng cloud**

Căn cứ theo **G** Điều 12 khoản 2 điểm a.

**Pháp chế** — Lập danh sách thủ tục liên quan và căn cứ áp dụng, xác minh trạng thái từng thủ tục với đầu mối phụ trách. Minh chứng gợi ý gồm bảng thủ tục, căn cứ và chứng từ tương ứng.

**Khi nào coi là xong?** Từng thủ tục được xác định có căn cứ, tình trạng thực hiện và chứng từ tương ứng hoặc có kết luận về phạm vi.

Chỉ ghi nhận lời khai. Cần rà riêng nếu chưa xác định phạm vi. Xem độc lập HS02, HS05 và XB01. Không mặc định phát sinh thủ tục mới chỉ vì ký hợp đồng.

### AI · Trí tuệ nhân tạo

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| AI01 · 1 | `personalAI` | `F` | `F` | `A02=Y` |
| AI02 · 1 | `autoAI` | `F` | `F` | `A04=Y` |
| AI08 · 2 | `personalAI` | `F` | `(preBeta ∨ A13 ∈ {FIRST, CHECK})` | `(liveStage ∧ A14=Y)` |
| AI03 · 1 | `aiVendor` | `F` | `aiTransition` | `A07=Y` |
| AI04 · 1 | `aiNotify` | `F` | `(aiTransition ∨ A08=HIGH)` | `A10=Y` |
| AI05 · 1 | `(aiDeployer ∧ A11=Y)` | `F` | `aiTransition` | `A12=Y` |
| AI06 · 1 | `(aiListSignal ∨ (aiClassified ∧ A08=HIGH))` | `F` | `T` | `F` |
| AI07 · 2 | `aiTransition` | `F` | `T` | `F` |

**AI01 · Rủi ro khi AI xử lý dữ liệu cá nhân**

Căn cứ theo **P** Điều 30 khoản 1, 4 · **G** Điều 10 khoản 2.

**Phụ trách AI và dữ liệu** — Xem dữ liệu gửi đi, dữ liệu được suy luận và hậu quả với từng nhóm cá nhân. Phân loại rủi ro để chọn cách bảo vệ. Minh chứng gợi ý gồm bản phân loại rủi ro xử lý dữ liệu.

**Khi nào coi là xong?** Rủi ro với cá nhân được phân loại theo luồng và gắn với biện pháp bảo vệ đã chọn.

**AI02 · Thông tin và lựa chọn khi AI xử lý tự động**

Căn cứ theo **G** Điều 10 khoản 3.

**Chủ sản phẩm** — Giải thích nguyên tắc xử lý và ảnh hưởng. Cung cấp rồi thử phương án không tham gia. Minh chứng gợi ý gồm thông báo và kết quả thử từ chối.

**Khi nào coi là xong?** Đã kiểm tra thông báo, giải thích ảnh hưởng và khả năng từ chối tham gia trong thực tế.

**AI08 · Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân**

Căn cứ theo **G** Điều 10 khoản 5 điểm đ.

**Phụ trách bảo vệ dữ liệu và AI** — Đối chiếu phạm vi, kỳ áp dụng và hoạt động được đánh giá. Nếu đến kỳ, thực hiện đánh giá, ghi nhận kết quả và theo dõi việc khắc phục. Minh chứng gợi ý gồm biên bản hoặc kết quả đánh giá có kỳ, phạm vi và đầu mối.

**Khi nào coi là xong?** Với kỳ phải thực hiện, có kết quả đánh giá bao phủ luồng và ghi nhận việc cần khắc phục. Lịch hẹn riêng chưa đủ.

Chu kỳ một năm một lần. Khi đang chuẩn bị mở beta (`S04=PRE_BETA`) hoặc chưa đến kỳ đầu thì đặt lịch kiểm tra từ ngày mở beta/vận hành. Nếu vướng phạm vi thì xác minh riêng. Không tự kết luận trễ hạn hoặc miễn. Đã đánh giá không đồng nghĩa mọi vấn đề đã được khắc phục.

**AI03 · Nhà cung cấp tự phân loại hệ thống**

Căn cứ theo **A** Điều 10 khoản 1, Điều 35 khoản 1–2 · **I** Điều 6 khoản 1–3 · **J** Điều 4 khoản 1–3.

**Nhà cung cấp AI** — Xác định hệ thống, phiên bản và căn cứ phân loại trước khi đưa vào sử dụng. Xem riêng lộ trình áp dụng. Minh chứng gợi ý gồm kết quả phân loại và thời điểm vận hành.

**Khi nào coi là xong?** Có kết quả tự phân loại đúng phiên bản, căn cứ và thời điểm trước sử dụng khi thuộc diện.

**AI04 · Thông báo kết quả phân loại trung bình hoặc cao**

Căn cứ theo **A** Điều 10 khoản 3, Điều 35 khoản 1–2 · **I** Điều 14 khoản 1–3, Điều 46 khoản 1 · **J** Điều 4 khoản 1–3.

**Nhà cung cấp AI** — Đối chiếu hồ sơ và kênh thông báo với Bộ Khoa học và Công nghệ, kiểm tra mốc chuyển tiếp. Minh chứng gợi ý gồm xác nhận thông báo và ngày đưa vào sử dụng.

**Khi nào coi là xong?** Kết quả thông báo có bằng chứng gửi đúng nơi, đúng hệ thống và mốc áp dụng đã xác minh.

**AI05 · Phân loại lại sau khi thay đổi rủi ro**

Căn cứ theo **A** Điều 10 khoản 2, Điều 35 · **I** Điều 6 khoản 4 · **J** Điều 4.

**Bên triển khai AI** — Phối hợp nhà cung cấp kiểm tra lại rủi ro mới và ghi nhận kết quả. Minh chứng gợi ý gồm biên bản rà soát thay đổi và kết quả phân loại lại.

**Khi nào coi là xong?** Có kết quả phối hợp phân loại lại gắn với thay đổi đã nhận diện.

**AI06 · Đối chiếu danh mục hệ thống AI rủi ro cao**

Căn cứ theo **J** Điều 1–2, Phụ lục · **I** Điều 6 khoản 3, Điều 8 khoản 1–2, 5, Điều 13 · **A** Điều 9 khoản 1, Điều 10 khoản 1–4.

**Pháp chế và phụ trách AI** — Đối chiếu đúng dòng danh mục, tiêu chí, căn cứ loại trừ và yêu cầu đánh giá sự phù hợp. Chuyển chuyên gia khi có tín hiệu hoặc kết quả trái nhau. Minh chứng gợi ý gồm mục danh mục, hồ sơ chức năng và ý kiến về loại trừ.

**Khi nào coi là xong?** Đã đối chiếu dòng danh mục, trường hợp loại trừ và yêu cầu đánh giá sự phù hợp với người phụ trách.

Không tự gắn rủi ro cao hoặc tự miễn theo câu trả lời về giám sát con người.

**AI07 · Thời điểm áp dụng nghĩa vụ hệ thống AI**

Căn cứ theo **A** Điều 35 khoản 1–2 · **J** Điều 3 khoản 1, Điều 4 khoản 1–3 · **I** Điều 46 khoản 1.

**Pháp chế và phụ trách AI** — Đối chiếu ngày vận hành, lĩnh vực, danh mục và yêu cầu tạm dừng riêng nếu có. Xác nhận hạn theo đúng nhánh trước khi kết luận. Minh chứng gợi ý gồm mốc vận hành và bảng đối chiếu chuyển tiếp.

**Khi nào coi là xong?** Đã đối chiếu ngày vận hành, lĩnh vực, phạm vi chuyển tiếp và mốc thực hiện cho chính phiên bản này.

Chưa xác định thời hạn cá biệt. Chuyển tiếp của hệ thống AI không xóa các kiểm tra dữ liệu cá nhân.

### XB · Chuyển dữ liệu cá nhân xuyên biên giới

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| XB01 · 1 | `xBorder` | `employeeOnly` | `otherException` | `X06 ∈ {OLD, SENT}` |

**XB01 · Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới**

Căn cứ theo **P** Điều 20 khoản 1 điểm a–c, khoản 2–3, khoản 6 điểm a–d · **G** Điều 17 khoản 1, 3, Điều 18 khoản 4 · **M** Điều 43 khoản 1 · **P** Điều 39 khoản 2 · **M** Điều 48, Điều 49 khoản 3 · **G** Điều 18 khoản 2 và Phụ lục, Mẫu số 09, 01a.

**Phụ trách bảo vệ dữ liệu** — Xác định bên chuyển và ngày đầu tiên chuyển. Nếu thuộc diện, lập, giữ sẵn và kiểm tra việc gửi một bản chính trong 60 ngày từ ngày đầu chuyển tới cơ quan chuyên trách thuộc Bộ Công an. Minh chứng gợi ý gồm mốc đầu, hồ sơ có phạm vi liên quan, tài liệu đính kèm và bằng chứng gửi hoặc tiếp nhận.

**Khi nào coi là xong?** Hồ sơ chuyển khớp bên nhận, luồng và ngày chuyển đầu, có tài liệu kèm và bằng chứng gửi hoặc căn cứ chuyển tiếp. Ghi riêng kết quả thẩm định.

Hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 có thể tiếp tục sử dụng theo Điều 39. Hồ sơ tiếp nhận trước 15/11/2026 cần đối chiếu chuyển tiếp theo NĐ 392. Đã gửi chưa chứng minh đúng hạn hay được thẩm định đạt. Ngoại lệ lưu trên cloud (`employeeOnly`) chỉ bật tự động cho cơ quan, tổ chức (`S03=ORG`) đối với dữ liệu người lao động của chính đơn vị trong luồng đang xét. Doanh nghiệp nhỏ, siêu nhỏ, hộ kinh doanh và cá nhân không được miễn hồ sơ chuyển theo Điều 38. Khi `S04=PRE_BETA`, chưa phát sinh mốc 60 ngày cho tới ngày đầu chuyển dữ liệu người dùng thật.

### AN · An ninh mạng

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| AN01 · 1 | `enterpriseProvider` | `F` | `F` | `N02=Y` |
| AN02 · 2 | `enterpriseProvider` | `F` | `F` | `N03=Y` |
| AN03 · 1 | `localData` | `F` | `F` | `N05=Y` |
| AN04 · 2 | `(enterpriseProvider ∧ N04=PART)` | `F` | `F` | `N06=Y` |
| AN05 · 1 | `enterpriseProvider` | `F` | `(N07=Y ∧ (preBeta ∨ N08=EARLY))` | `(N07=Y ∧ liveStage ∧ N08=Y)` |
| AN06 · 2 | `(enterpriseProvider ∧ N04 ∈ {REL, NONE})` | `F` | `T` | `F` |
| AN07 · 2 | `nonOrgProvider` | `F` | `T` | `F` |

**AN01 · Phương án ứng cứu khẩn cấp**

Căn cứ theo **N** Điều 41 khoản 2–3, 7.

**Phụ trách an ninh** — Lập phương án, ghi đầu mối xử lý và báo cáo ngay khi có sự cố. Thử với tình huống giả. Minh chứng gợi ý gồm phương án ứng cứu và đầu mối.

**Khi nào coi là xong?** Phương án được giao người phụ trách, có đầu mối liên lạc và kết quả thử luồng ứng cứu.

**AN02 · Cảnh báo và hướng dẫn người dùng**

Căn cứ theo **N** Điều 41 khoản 2, 7.

**Chủ dịch vụ** — Cảnh báo rủi ro trong quá trình sử dụng và công bố cách phòng ngừa. Minh chứng gợi ý gồm hướng dẫn đang công khai.

**Khi nào coi là xong?** Có hướng dẫn, kênh cảnh báo và kết quả thử gửi thông tin tới đúng nhóm người dùng.

**AN03 · Nơi lưu dữ liệu người dùng tại Việt Nam**

Căn cứ theo **N** Điều 25 khoản 3, Điều 41 khoản 7 · **K** Điều 19 khoản 1–2, 4–5, Điều 20 khoản 1.

**Kỹ thuật hạ tầng và pháp chế** — Đối chiếu từng loại dữ liệu phải lưu với vị trí lưu tại Việt Nam và khả năng truy xuất. Rà yêu cầu cụ thể và thời hạn riêng. Minh chứng gợi ý gồm bảng vị trí lưu theo loại và kiểm tra truy xuất.

**Khi nào coi là xong?** Đã xác minh vị trí lưu tại Việt Nam cho từng loại thuộc diện của dịch vụ.

Mốc tối thiểu 24 tháng ở khoản 1 Điều 20 gắn với quy định về yêu cầu lưu trữ. Công cụ chỉ xét vị trí và khả năng truy xuất, không tính thời hạn hay kết luận cấm dùng cloud ngoài nước.

**AN04 · Xác nhận danh mục khi chỉ xử lý một phần**

Căn cứ theo **K** Điều 19 khoản 4.

**Pháp chế và chủ dịch vụ** — Phối hợp với đầu mối có thẩm quyền để xác nhận dữ liệu thực có. Khi bổ sung, rà nghĩa vụ phối hợp, thông báo và cập nhật. Không thu thêm chỉ để đủ danh mục. Minh chứng gợi ý gồm danh sách thực tế và tài liệu phối hợp.

**Khi nào coi là xong?** Có hồ sơ phối hợp xác nhận phạm vi danh mục đối với phần dữ liệu thực tế xử lý.

**AN05 · Nhật ký phục vụ điều tra, xử lý vi phạm**

Căn cứ theo **N** Điều 25 khoản 2 điểm b, Điều 41 khoản 7 · **K** Điều 20 khoản 3.

**Phụ trách an ninh** — Phân định đúng nhật ký thuộc phạm vi, kiểm tra chính sách lưu tối thiểu 12 tháng và bảo vệ truy cập. Minh chứng gợi ý gồm phân loại nhật ký, cấu hình, kết quả kiểm tra lịch sử và kho lưu.

**Khi nào coi là xong?** Đã xác định đúng loại nhật ký và đối chiếu được cơ chế lưu cùng lịch sử thực tế đủ 12 tháng.

Chỉ xét nhật ký thuộc diện. Hệ thống mới chưa đủ thời gian quan sát thì rà lại, không suy là thiếu hay đủ từ cấu hình. Không áp mốc này cho mọi log.

**AN06 · Dữ liệu chưa khớp danh mục lưu trữ**

Căn cứ theo **N** Điều 25 khoản 2 điểm d, khoản 3 · **K** Điều 19 khoản 1, 4.

**Pháp chế** — So sánh dữ liệu quan hệ, dữ liệu người dùng tạo và danh mục trong nghị định. Xác nhận phạm vi thực tế trước khi loại trừ nghĩa vụ. Minh chứng gợi ý gồm đối chiếu các trường thuộc dịch vụ.

**Khi nào coi là xong?** Có kết quả đối chiếu dữ liệu thực tế với danh mục và căn cứ giải quyết phần chưa khớp.

**AN07 · Nghĩa vụ an ninh mạng và tư cách cung cấp dịch vụ trực tuyến của cá nhân, hộ kinh doanh**

Căn cứ theo **N** Điều 25 khoản 2–3, Điều 41 khoản 2–3, 7 · **K** Điều 19 khoản 1–2, Điều 20 khoản 1, 3.

**Người phụ trách sản phẩm và pháp chế** — Rà soát phạm vi áp dụng của Luật An ninh mạng đối với mô hình mở beta hoặc vận hành dưới tư cách cá nhân, nhóm nhỏ hay hộ kinh doanh; xác định thời điểm cần chuyển đổi sang pháp nhân doanh nghiệp hoặc thủ tục chuyên ngành liên quan; đồng thời thiết lập kênh báo sự cố và cảnh báo an toàn cơ bản cho người dùng. Minh chứng gợi ý gồm biên bản rà soát tư cách vận hành, kênh tiếp nhận sự cố và hướng dẫn an toàn công khai.

**Khi nào coi là xong?** Đã xác nhận phạm vi áp dụng theo tư cách chủ thể thực tế, mốc chuyển đổi pháp nhân (nếu có) và đầu mối xử lý sự cố an ninh cho sản phẩm.

Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể là doanh nghiệp. Tiêu chí này chỉ chuyển rà riêng khi `S03 ∈ {HOUSEHOLD, INDIV}` và `N01=Y`, không tự kết luận áp hay miễn toàn bộ nghĩa vụ an ninh mạng.

### HT · Chủ quản và đơn vị vận hành hệ thống

| Mã · Ưu tiên | Kích hoạt | Ngoại lệ | Rà riêng | Đã làm |
|---|---|---|---|---|
| HT01 · 2 | `systemOwner` | `F` | `F` | `H03=Y` |
| HT02 · 1 | `(systemOperator ∧ H04=NORMAL)` | `F` | `F` | `H05=Y` |
| HT03 · 1 | `(systemVN ∧ (nonOrg ∨ (isOrg ∧ (H02=OTHER ∨ (systemOperator ∧ H04=SPECIAL)))))` | `F` | `T` | `F` |

**HT01 · Nhân sự an ninh mạng của chủ quản**

Căn cứ theo **R** Điều 2, Điều 31 khoản 1 điểm b–c · **N** Điều 40 khoản 1–2.

**Lãnh đạo chủ quản** — Xác định cấp độ và giao trách nhiệm theo đúng quy mô, thẩm quyền. Minh chứng gợi ý gồm văn bản phân công và căn cứ về cấp độ.

**Khi nào coi là xong?** Phân công nhân sự hoặc bộ phận có hiệu lực phù hợp cấp độ và vai trò chủ quản.

**HT02 · Hồ sơ đề xuất cấp độ khi đang vận hành**

Căn cứ theo **R** Điều 2, Điều 20 khoản 1 điểm a, Điều 21.

**Đơn vị vận hành** — Lập hồ sơ và kiểm tra trình tự thẩm định tương ứng. Phân biệt lập với phê duyệt. Minh chứng gợi ý gồm hồ sơ đề xuất cấp độ.

**Khi nào coi là xong?** Đã lập hồ sơ đề xuất đúng hệ thống, đúng thủ tục và lưu tình trạng trình duyệt riêng.

**HT03 · Thủ tục đặc thù, chuyển tiếp hoặc vai trò khác**

Căn cứ theo **N** Điều 45 khoản 1 · **R** Điều 2, Điều 25, Điều 39 khoản 1.

**Chủ quản và pháp chế** — Xác định tình trạng đầu tư, hồ sơ cũ và thẩm quyền. Rà thủ tục, mốc chuyển tiếp và biện pháp tương ứng. Minh chứng gợi ý gồm quyết định cũ và lịch sử thay đổi.

**Khi nào coi là xong?** Đã xác nhận thẩm quyền, chế độ chuyển tiếp và trình tự áp dụng cho hệ thống hiện hữu.

Với cá nhân, nhóm nhỏ hoặc hộ kinh doanh có hệ thống đặt tại Việt Nam (`H01=Y`, `S03 ∈ {HOUSEHOLD, INDIV}`), tiêu chí này dùng biến thể rà riêng tư cách chủ quản, trách nhiệm của đơn vị cho thuê hạ tầng và thủ tục cấp độ (nếu phát sinh).

## Phụ lục E · Ca chuẩn và trạng thái kiểm tra

T01 của full dùng các lựa chọn sau (bổ sung `S03=ORG, S04=LIVE` theo bản 1.3). Khóa không liệt kê là câu bị ẩn. Nhóm kết quả đầy đủ của T01 được đối chiếu với bảng dưới đây; toàn bộ 48 tiêu chí bản 1.2 giữ nguyên trạng thái và `AN07` ở trạng thái không kích hoạt.

| Nhóm | Dữ kiện T01 |
|---|---|
| Phạm vi | `S01=Y` `S02=N` `S03=ORG` `S04=LIVE` |
| Quản trị dữ liệu số | `D01=OWNER` `D02=OTHER` `D03=Y` |
| Dữ liệu cá nhân | `P01=Y` `P02=BOTH` `P03=N` `P04=Y` `P06=Y` `P07=Y` `P08=CONSENT` `P09=Y` `P10=Y` |
| Quy mô và chủ thể | `E01=OTHER` `E02=N` `E06=SENT` `E07=Y` |
| Cloud | `C01=Y` `C02=U` `C03=Y` `C04=Y` `C05=Y` `C06=N` `C07=N` `C08=Y` `C09=DONE` |
| Trí tuệ nhân tạo | `A01=Y` `A02=N` `A03=Y` `A04=Y` `A13=FIRST` `A05=DEPLOY` `A06=OLD` `A09=NO` `A11=N` |
| Chuyển và cập nhật hồ sơ | `X01=NO` `X02=Y` `X03=Y` `X04=N` `X05=N` `X06=MISSING` `X07=N` |
| Cấp dịch vụ mạng | `N01=Y` `N02=Y` `N03=Y` `N04=PART` `N05=Y` `N06=Y` `N07=Y` `N08=Y` |
| Vai trò đối với hệ thống | `H01=Y` `H02=BOTH` `H03=Y` `H04=NORMAL` `H05=Y` |

| Trạng thái | Mã tương ứng trong T01 (full · 49 mã) |
|---|---|
| Cần thực hiện (4) | CL04, CL05, AI01, XB01 |
| Chưa đủ thông tin (1) | CL01 |
| Cần rà soát riêng (2) | AI08, AI07 |
| Đã thực hiện theo tự khai (21) | DL01, DL02, CN01, CN03, CN04, CN05, CN06, HS02, HS04, CL02, CL03, CL06, CL07, AI02, AN01, AN02, AN03, AN04, AN05, HT01, HT02 |
| Có ngoại lệ theo tự khai (0) | Không có |
| Không kích hoạt tiêu chí (21) | SC01, DL03, DL04, DL05, DL06, DL07, CN02, CN07, CN08, CN09, CN10, HS01, HS03, HS05, AI03, AI04, AI05, AI06, AN06, AN07, HT03 |

### Ca mẫu mở rộng T101 (Cá nhân làm sản phẩm bằng vibe coding sắp mở beta)

| Nhóm | Dữ kiện T101 |
|---|---|
| Phạm vi | `S01=Y` `S02=N` `S03=INDIV` `S04=PRE_BETA` |
| Quản trị dữ liệu số | `D01=BOTH` `D02=UNSET` `D03=Y` `D04=Y` `D05=Y` |
| Dữ liệu cá nhân | `P01=Y` `P02=BOTH` `P03=N` `P04=Y` `P06=Y` `P07=Y` `P08=CONSENT` `P09=N` `P10=N` |
| Quy mô và chủ thể | `E02=N` |
| Cloud | `C01=Y` `C02=N` `C03=Y` `C04=N` `C05=Y` `C06=N` `C07=N` `C08=N` `C09=CHECK` |
| Trí tuệ nhân tạo | `A01=Y` `A02=N` `A03=Y` `A04=N` `A05=VENDOR` `A06=NEW` `A07=N` `A09=NO` |
| Chuyển và cập nhật hồ sơ | `X01=ABROAD` `X02=N` `X03=Y` `X05=N` `X06=MISSING` |
| Cấp dịch vụ mạng | `N01=Y` |
| Vai trò đối với hệ thống | `H01=N` |

| Trạng thái | Mã tương ứng trong T101 (full · 49 mã · `sanctionRefs=[]`) |
|---|---|
| Cần thực hiện (12) | DL01, CN05, CN06, CL01, CL03, CL04, CL05, CL06, AI01, AI02, AI03, XB01 |
| Chưa đủ thông tin (0) | Không có |
| Cần rà soát riêng (6) | DL05, HS02, HS04, CL07, AI08, AN07 |
| Đã thực hiện theo tự khai (7) | DL02, DL03, DL04, CN01, CN03, CN04, CL02 |
| Có ngoại lệ theo tự khai (0) | Không có |
| Không kích hoạt tiêu chí (24) | SC01, DL06, DL07, CN02, CN07, CN08, CN09, CN10, HS01, HS03, HS05, AI04, AI05, AI06, AI07, AN01, AN02, AN03, AN04, AN05, AN06, HT01, HT02, HT03 |

Ba ưu tiên của T101 ở `full` là `AI01, AI02, AI03` (ở `core` là `AI01, AI02, CL01`, tổng 44 mã gồm 11 GAP, 0 UNKNOWN, 6 REVIEW, 7 OK, 0 EXEMPT, 20 NA). Đổi `S04` sang `LIVE` cùng `A13=FIRST` tạo ca `T102`: số đếm giữ nguyên nhưng `sanctionRefs` chuyển thành `[CN05, CN06, XB01, DL01]`.

### Danh sách kiểm thử có thể giao cho QA

| Ca | Thiết lập | Kỳ vọng trọng tâm |
|---|---|---|
| T01 | SaaS hỗ trợ khách hàng gửi nội dung tới API AI ở Singapore. Cloud thiếu điều khoản, chưa rõ mã hóa khi lưu. | CL04=GAP, CL01=UNKNOWN, AI01=GAP, XB01=GAP, AN03=OK, AI07=REVIEW, AI08=REVIEW, CL05=GAP, CL06=OK, CL07=OK, CN10=NA |
| T02 | Luồng thu thập thông thường, dữ liệu đã phân loại. | CN04=OK, CN06=OK, XB01=NA, HS02=OK |
| T03 | Ngoài phạm vi. | mode=OUT |
| T04 | Chưa xác định phạm vi doanh nghiệp. | mode=UNSURE |
| T05 | Dữ liệu luồng không nhận diện người. Dịch vụ vẫn có nghĩa vụ mạng. | CN01=NA, DL03=GAP, DL04=GAP, AN03=GAP, AN05=GAP |
| T06 | Chưa rõ đầu ra có nhận diện người. | CN01=UNKNOWN, HS02=UNKNOWN, XB01=UNKNOWN |
| T07 | Nhận dữ liệu khi chưa ký thỏa thuận. | CN08=GAP, HS03=REVIEW, HS01=REVIEW, HS02=NA |
| T08 | Bên thứ ba. | CN09=REVIEW, CN03=NA |
| T09 | Dựa trên căn cứ không cần đồng ý. | CN04=REVIEW, CN05=NA |
| T10 | Thu thập chưa xác định căn cứ. | CN04=GAP, CN06=NA |
| T11 | Đồng ý chọn trước. Thiếu kiểm soát dữ liệu nhạy cảm. | CN02=GAP, CN05=GAP, CN06=GAP, CN07=GAP |
| T12 | Doanh nghiệp nhỏ đã chọn không thực hiện, 99.999 chủ thể, vẫn chuyển qua nền tảng nước ngoài. | HS02=EXEMPT, HS04=EXEMPT, XB01=GAP |
| T13 | Chạm đúng 100.000 chủ thể tích lũy. | HS02=GAP, HS04=OK |
| T14 | Siêu nhỏ nhưng trực tiếp xử lý dữ liệu nhạy cảm trên luồng khác. | HS02=OK, HS04=GAP |
| T15 | Siêu nhỏ bán dịch vụ xử lý dữ liệu cá nhân. | HS04=OK, HS01=REVIEW |
| T16 | Chưa biết lựa chọn của doanh nghiệp nhỏ. | HS02=UNKNOWN, HS04=UNKNOWN |
| T17 | Siêu nhỏ đủ điều kiện. | HS02=EXEMPT, HS04=EXEMPT |
| T18 | Doanh nghiệp chọn thực hiện. Hồ sơ cũ đã tiếp nhận, có thay đổi. | HS02=OK, HS05=REVIEW |
| T19 | Chỉ lưu cloud hồ sơ người lao động của mình, chưa mã hóa khi truyền. | XB01=EXEMPT, CL02=GAP, HS02=OK |
| T20 | Chuyển giao lưu trên cloud nhà cung cấp ở nước ngoài, vùng Việt Nam. | XB01=OK |
| T21 | Có thể thuộc ngoại lệ khác. | XB01=REVIEW |
| T22 | Chưa xác định bên nhận. | XB01=UNKNOWN |
| T23 | Có nền tảng ngoài nước dù chưa biết bên nhận. Hồ sơ cũ đã được tiếp nhận. | XB01=OK |
| T24 | Chưa xác định ngoại lệ chuyển dữ liệu. | XB01=UNKNOWN |
| T25 | AI nội địa, tự động, thiếu lựa chọn không tham gia. | AI02=GAP, XB01=NA |
| T26 | Dữ liệu cốt lõi phi cá nhân đưa tới AI ngoài nước. | AI01=NA, AI07=REVIEW, DL06=REVIEW, XB01=NA |
| T27 | Dữ liệu quan trọng đồng thời là dữ liệu cá nhân. | DL07=REVIEW, DL06=NA, XB01=GAP |
| T28 | Chỉ có một phần danh mục, lưu trong nước, chưa phối hợp xác nhận. | AN01=GAP, AN02=GAP, AN03=OK, AN04=GAP, AN05=OK |
| T29 | Chỉ có dữ liệu quan hệ. | AN03=NA, AN06=REVIEW |
| T30 | Có sự cố, chưa rõ vai trò nhà cung cấp. | SC01=REVIEW, AN01=UNKNOWN |
| T31 | Luồng trực tiếp xử lý dữ liệu nhạy cảm; E03 bị ẩn theo cấu trúc. | mode=REPORT |
| T32 | Dùng nền tảng ngoài nước; D06 bị ẩn theo cấu trúc. | mode=REPORT |
| T33 | Vừa lưu đơn thuần vừa xử lý bằng AI; X04 bị ẩn theo cấu trúc. | mode=REPORT |
| T34 | Mọi câu sau cổng phạm vi đều chưa rõ. | CN01=UNKNOWN, DL01=UNKNOWN, SC01=UNKNOWN |
| T35 | Chưa phân loại, thiếu kiểm soát quyền và truy cập cloud. | DL01=GAP, DL05=REVIEW, DL02=GAP, CN01=GAP, CN03=GAP, CL03=GAP, CL01=GAP |
| T36 | Không thu thập tại luồng, không trực tiếp ký với cloud. Chưa rõ quy mô. | CN04=NA, HS04=UNKNOWN, CL04=NA |
| T37 | Đã nộp hồ sơ chuyển nhưng chưa xác định được vị trí lưu và thời gian lưu nhật ký. | XB01=OK, AN03=UNKNOWN, AN05=UNKNOWN |
| T38 | Bên chỉ xử lý thuộc nhóm siêu nhỏ có cơ sở loại trừ. | HS03=EXEMPT, CN08=OK |
| T39 | Đã gửi hồ sơ chuyển. Xem riêng ngoại lệ cập nhật. | HS05=EXEMPT, XB01=OK |
| T40 | Vai trò xử lý chưa rõ. Vẫn xét biện pháp cloud và đầu mối. | CN03=UNKNOWN, CL01=OK, HS04=GAP, XB01=UNKNOWN, AI01=UNKNOWN |
| T41 | Chủ quản kiêm chủ sở hữu, dữ liệu nhạy cảm, có đủ các kiểm soát đã hỏi. | DL03=OK, DL04=OK, CN02=OK, CN07=OK |
| T42 | Không có vai trò dữ liệu, không xử lý dữ liệu cá nhân và không cung cấp dịch vụ mạng trong phạm vi. | DL01=NA, DL02=NA, AN01=NA |
| T43 | Thiếu hai dữ kiện về ngoại lệ. Không tự miễn. | XB01=UNKNOWN, HS02=UNKNOWN, HS04=UNKNOWN |
| T44 | Sự cố đang diễn ra. Vừa là bên xử lý vừa cung cấp dịch vụ mạng. | SC01=REVIEW, AN06=REVIEW, CN08=UNKNOWN |
| T45 | Dữ liệu quan trọng chưa biết có là cá nhân hay không. Không áp cả hai chế độ. | DL06=UNKNOWN, DL07=UNKNOWN, DL05=REVIEW |
| T46 | Một điều kiện loại trừ đã chắc chắn, hai điều kiện còn lại chưa rõ. | HS01=REVIEW, HS04=GAP |
| T47 | Một kênh chuyển chắc chắn, kênh khác chưa rõ. Mã hóa khi lưu và khi truyền khác nhau. | XB01=OK, CL01=OK, CL02=GAP, CL04=UNKNOWN |
| T48 | Cả hai hồ sơ đều chưa hoàn tất. Không suy ra trễ hạn. | HS02=GAP, XB01=GAP, HS04=GAP, HS05=NA |
| T49 | Không dùng cloud; lựa chọn X01=FZONE được khóa và tự xóa theo cấu trúc. | mode=REPORT |
| T50 | Chuyển tới máy chủ riêng ngoài Việt Nam, không dùng cloud. Đây không phải mâu thuẫn. | CL01=NA, XB01=OK |
| T51 | Đơn vị vận hành thuộc thủ tục thông thường chưa lập hồ sơ. | HT01=NA, HT02=GAP, HT03=NA |
| T52 | Chủ quản chưa bố trí nhân sự. | HT01=GAP, HT02=NA |
| T53 | Có hồ sơ hoặc chế độ chuyển tiếp cần đối chiếu. | HT02=NA, HT03=REVIEW |
| T54 | Chưa rõ hệ thống thuộc Điều 2 NĐ 331. | HT01=UNKNOWN, HT02=UNKNOWN, HT03=UNKNOWN |
| T55 | Hệ thống thuộc phạm vi nhưng doanh nghiệp có vai trò khác. | HT03=REVIEW |
| T56 | Nhà cung cấp đã phân loại trung bình và khai đã thông báo. | AI03=OK, AI04=OK, AI05=NA, AI06=NA, AI07=NA |
| T57 | Nhà cung cấp phân loại trung bình chưa thông báo. | AI04=GAP, AI07=NA |
| T58 | Chưa tự phân loại. Không tự gán rủi ro trung bình. | AI03=GAP, AI04=NA |
| T59 | Thuộc diện rà danh mục rủi ro cao và lộ trình. | AI04=REVIEW, AI06=REVIEW, AI07=REVIEW |
| T60 | Có dấu hiệu thuộc ngoại lệ trong danh mục, không tự miễn. | AI06=REVIEW, AI07=REVIEW |
| T61 | Bên triển khai làm tăng rủi ro nhưng chưa phối hợp phân loại lại. | AI03=NA, AI04=NA, AI05=GAP |
| T62 | Đã phối hợp phân loại lại. | AI05=OK |
| T63 | Chỉ dùng kết quả. Vẫn còn nhánh xử lý dữ liệu cá nhân. | AI01=GAP, AI03=NA, AI05=NA, AI07=NA |
| T64 | Một chủ thể có hai vai trò hệ thống AI. | AI04=OK, AI05=GAP |
| T65 | Rủi ro thấp theo khai báo và không thấy mục trong danh mục. | AI04=NA, AI06=NA, AI07=NA |
| T66 | Chưa xác định vai trò AI. | AI03=UNKNOWN, AI05=UNKNOWN, AI07=UNKNOWN |
| T67 | Chưa đối chiếu danh mục nên chưa xác định chuyển tiếp. | AI04=UNKNOWN, AI06=UNKNOWN, AI07=UNKNOWN |
| T68 | Kết quả tự phân loại cao nhưng không khớp danh mục. Chuyển chuyên gia. | AI06=REVIEW, AI04=REVIEW |
| T69 | Rõ vai trò, có điều khoản bảo mật nhưng thiếu cam kết về pháp luật Việt Nam. | CL04=OK, CL05=GAP, CL06=OK, CL07=OK |
| T70 | Chưa được nhà cung cấp giải thích điều khoản, đã có đầu mối nhưng chưa cung cấp thông tin. | CL05=UNKNOWN, CL06=GAP, HS04=OK |
| T71 | Có điều khoản về pháp luật Việt Nam nhưng thiếu phân vai và có thủ tục chưa làm. | CL04=GAP, CL05=OK, CL07=GAP |
| T72 | Chưa phát sinh hoặc còn vướng phạm vi thủ tục. Thiếu bằng chứng cung cấp đầu mối. | CL06=UNKNOWN, CL07=REVIEW |
| T73 | Nền tảng do đối tác ký, đã xác nhận doanh nghiệp không phải bên ký. Vẫn cần kiểm tra mã hóa. | CL01=GAP, CL04=NA, CL05=NA, CL06=NA, CL07=NA |
| T74 | Hợp đồng qua trung gian chưa xác minh bên ký. | CL04=UNKNOWN, CL05=UNKNOWN, CL06=UNKNOWN, CL07=UNKNOWN |
| T75 | Đã phân loại rủi ro, có thông báo nhưng mới lên lịch đánh giá năm cần hoàn thành. | AI01=OK, AI02=OK, AI08=GAP |
| T76 | Có kết quả kỳ năm nhưng chưa phân loại rủi ro xử lý bằng AI. | AI01=GAP, AI08=OK |
| T77 | Kỳ đầu chưa đến theo đối chiếu. Lập lịch theo dõi. | AI08=REVIEW |
| T78 | Pháp chế chưa chốt phạm vi thực hiện nghĩa vụ hằng năm. | AI08=REVIEW |
| T79 | Chưa có thông tin về kỳ phải kiểm tra. | AI08=UNKNOWN |
| T80 | Đến kỳ nhưng không biết biên bản bao phủ hoạt động này hay chưa. | AI08=UNKNOWN, AI02=OK |
| T81 | Nội dung đã xác minh không nhận diện người, nhà cung cấp vẫn có nhánh hệ thống AI. | AI08=NA, AI03=OK, AI04=OK, XB01=NA |
| T82 | Có chuyển giao nhạy cảm trong nước, tự khai đủ biện pháp. | CN10=OK, XB01=NA |
| T83 | Mới mã hóa, biết chắc còn thiếu nhóm biện pháp khi chuyển giao. Đã gửi hồ sơ chuyển. | CN10=GAP, XB01=OK |
| T84 | Lưu dữ liệu nhạy cảm trên cloud, chưa xác định có chuyển giao theo Điều 7. | CN10=REVIEW, XB01=UNKNOWN, CL01=OK |
| T85 | Chưa có bản đồ bên nhận dữ liệu nhạy cảm. | CN10=UNKNOWN |
| T86 | Đã xác minh chuyển giao nhưng chưa rõ biện pháp bảo mật vật lý. | CN10=UNKNOWN |
| T87 | Đã xác nhận chỉ lưu hồ sơ người lao động, không có chuyển giao theo Điều 7 trong luồng này. | CN10=NA, XB01=EXEMPT, CL01=GAP |
| T88 | Dịch vụ mới bảy tuần. Đã cấu hình lưu nhưng chưa đủ thời gian quan sát. | AN05=REVIEW |
| T89 | Cơ chế lưu đã thiết lập nhưng phát hiện có mất nhật ký trước mốc. | AN05=GAP |
| T90 | Có cơ chế lưu, chưa kiểm tra được lịch sử. | AN05=UNKNOWN |
| T91 | Đúng loại nhật ký và đã kiểm tra được lịch sử đủ 12 tháng. | AN05=OK |
| T92 | Biết cơ chế chỉ lưu 11 tháng và không có kho khác. | AN05=GAP |
| T93 | Một dịch vụ, lượt nội dung. Câu hỏi chung đã được xác minh không nhận diện người. | AI01=NA, AI08=NA, XB01=NA |
| T94 | Cùng dịch vụ, lượt tài khoản. Chuyển email công việc cho bên nhận nước ngoài, không xử lý bằng AI. | AI01=NA, AI08=NA, XB01=GAP, AN05=NA |
| T95 | Cùng dịch vụ, lượt nhật ký của nhà cung cấp. Chưa rõ khả năng nhận diện. Doanh nghiệp không cung cấp dịch vụ mạng. | XB01=UNKNOWN, AI08=UNKNOWN, AN05=NA |
| T96 | Tài khoản người lao động dùng cả ký điện tử, không chọn chỉ lưu. Bên nhận và cơ chế chuyển đã đối chiếu. | XB01=GAP, AI08=NA |
| T97 | Mã thay tên có bảng nối lại, dùng AI trên nền tảng ngoài nước. Đã gửi hồ sơ chuyển, thiếu hồ sơ xử lý. | AI08=OK, HS02=GAP, XB01=OK |
| T98 | Chỉ lưu dữ liệu nhân viên. Phạm vi Điều 7 cần chuyên gia làm rõ kể cả khi có ngoại lệ hồ sơ chuyển. | CN10=REVIEW, XB01=EXEMPT, CL05=OK |
| T99 | Đổi nhà cung cấp làm thay đổi hồ sơ. Cả hai đã gửi, còn thiếu điều khoản và đánh giá năm. | HS02=OK, XB01=OK, HS05=REVIEW, CL05=GAP, AI08=GAP |
| T100 | Doanh nghiệp tự khai ngoại lệ hẹp về đầu mối. Không lan ngoại lệ sang cloud hoặc kỳ AI. | HS04=EXEMPT, CL06=GAP, CL07=UNKNOWN, AI08=GAP |
| T101 | Cá nhân làm sản phẩm bằng vibe coding sắp mở beta (`S03=INDIV, S04=PRE_BETA`), dùng BaaS Singapore và API AI Mỹ dưới tên mình, ô đồng ý chọn sẵn, thiếu RLS/mã hóa/hồ sơ chuyển. | XB01=GAP, CN05=GAP, CL03=GAP, AI01=GAP, AI03=GAP, AI08=REVIEW, HS02=REVIEW, HS04=REVIEW, AN07=REVIEW, AN01=NA, `sanctionRefs=[]` |
| T102 | Cùng cấu hình T101 nhưng đã mở cho người dùng beta thật (`S04=LIVE, A13=FIRST`). | Giữ trạng thái T101, bật `sanctionRefs=[CN05, CN06, XB01, DL01]`, AI08=REVIEW |
| T103 | Hộ kinh doanh đã có người dùng thật, không thuộc ba loại trừ Điều 38, dùng cloud và API AI nước ngoài. | HS02=EXEMPT, HS04=EXEMPT, XB01=GAP (`sanctionRefs=[XB01]`), AN07=REVIEW, AN01=NA |
| T104 | Hộ kinh doanh bật công cụ theo dõi hành vi người dùng trên mạng phát sinh dữ liệu nhạy cảm (`P03=Y, E03=Y`). | Mất miễn trừ Điều 38: HS02=GAP, HS04=GAP, `HS02` nằm trong `sanctionRefs` |
| T105 | Hộ kinh doanh tích lũy đủ 100.000 chủ thể (`E04=Y`). | Mất miễn trừ Điều 38: HS02=GAP, HS04=GAP |
| T106 | Hộ kinh doanh bán dịch vụ xử lý dữ liệu cá nhân (`E02=Y`). | HS01=REVIEW, HS02=GAP, HS04=GAP |
| T107 | Hộ kinh doanh chưa xác nhận tình trạng dữ liệu nhạy cảm toàn đơn vị (`E03=U`). | HS02=UNKNOWN, HS04=UNKNOWN (không tự miễn) |
| T108 | Hộ kinh doanh khai trực tiếp xử lý dữ liệu nhạy cảm; E03 bị ẩn theo cấu trúc. | mode=REPORT |
| T109 | Nhóm nhỏ chưa lập pháp nhân chỉ dùng AI viết mã (sản phẩm không dùng AI, `A01=N`), có máy chủ đặt tại Việt Nam (`H01=Y`). | AI01–AI08=NA, XB01=NA, HS02=REVIEW, HS04=REVIEW, AN07=REVIEW, HT03=REVIEW, HT01=NA |
| T110 | Nhóm nhỏ chưa lập pháp nhân lỡ đưa nhật ký có định danh người dùng beta thật vào công cụ AI lập trình ngoài nước (`S02=Y, A01=Y, A05=USER, X03=Y`). | SC01=REVIEW (ưu tiên 0), AI01=GAP, XB01=GAP, AI03=NA, AN07=NA |
| T111 | Cá nhân làm sản phẩm AI thuần nội dung không nhận diện người, tự đóng gói dưới tên mình sắp mở beta (`A05=VENDOR, A08=MED, A10=N`). | Trên full: AI03=OK, AI04=GAP, AI08=NA, XB01=NA |
| T112 | Cá nhân triển khai hệ thống AI và chỉnh sửa làm tăng rủi ro chưa phối hợp phân loại lại (`A05=DEPLOY, A11=Y, A12=N`). | Trên full: AI05=GAP, AI03=NA, AI04=NA |
| T113 | Doanh nghiệp nhỏ sắp mở beta (`S03=ORG, S04=PRE_BETA`), chọn miễn Điều 38, có AI xử lý DLCN và đã cấu hình lưu log 12 tháng (`N07=Y`). | HS02=EXEMPT, AI08=REVIEW (`A13` ẩn), AN05=REVIEW (`N08` ẩn), XB01=GAP, `sanctionRefs=[]` |
| T114 | Doanh nghiệp sắp mở beta nhưng chưa bật cấu hình lưu log 12 tháng (`N07=N`). | AN05=GAP, `sanctionRefs=[]` |
| T115 | Đã có người dùng thật nhưng chưa rõ tư cách chủ thể (`S03=U`). | HS02=UNKNOWN, HS04=UNKNOWN, XB01=UNKNOWN, AN01=UNKNOWN, AN07=UNKNOWN, HT01=UNKNOWN, HT03=UNKNOWN (gốc `S03`) |
| T116 | Doanh nghiệp chưa rõ giai đoạn người dùng thật (`S04=U`), có AI và đã bật `N07=Y`, thiếu hồ sơ chuyển. | AI08=UNKNOWN, AN05=UNKNOWN (gốc `S04`), XB01=GAP, `sanctionRefs=[]` |
| T117 | Cá nhân đã gửi hồ sơ chuyển xuyên biên giới (`X06=SENT`) và đổi nhà cung cấp AI/cloud (`X07=Y`). | XB01=OK, HS05=REVIEW |
| T118 | Cá nhân không chuyển dữ liệu xuyên biên giới (`X01=NO, X02=N, X03=N`). | XB01=NA, HS05=NA (không `UNKNOWN` giả), HS02=REVIEW, HS04=REVIEW |
| T119 | Hộ kinh doanh chuyển dữ liệu lên cloud nước ngoài, muốn rà ngoại lệ khác (`X05=Y`). | `X04` bị ẩn (`employeeOnly=F`), XB01=REVIEW |
| T120 | Hộ kinh doanh sắp mở beta trên cloud ngoài Việt Nam (`H01=N, N01=Y`), chưa bật phân quyền cloud (`C04=N`). | HS02=EXEMPT, CL03=GAP, AN07=REVIEW, HT03=NA, `sanctionRefs=[]` |

### Đã kiểm tra trong bộ tài liệu

Ở bản 1.2, bộ gói dữ liệu mẫu (100 ca chuẩn, 72 câu, 48 tiêu chí) đã qua kiểm tra lược đồ, hai mô phỏng Python và trình đọc Node.js (`qa/verify-preview.mjs --random`, hạt giống `13122026`). Ở bản 1.3, hợp đồng logic mở rộng (74 câu full / 66 câu core, 45 điều kiện dùng lại, 49 tiêu chí full / 44 tiêu chí core, 13 biến thể lời khuyên) đã được kiểm tra bằng mô phỏng Python độc lập trên toàn bộ đồ thị phụ thuộc, `T01`, `T101–T120` và 10.000 lượt ngẫu nhiên (hạt giống `14122026`, cho 9.415 báo cáo và 585 lượt mâu thuẫn), gồm 2.502 lượt đối chiếu tương thích ngược `S03=ORG, S04=LIVE` khớp 100% với 48 tiêu chí bản 1.2 (`L16`), kiểm tra không chồng lặp giữa 13 biến thể, kích hoạt đủ 49 tiêu chí và truy được câu gốc `U` cho mọi kết quả `UNKNOWN`.

**Trạng thái kiểm chứng bản phát hành `vn-2026.12.18` (hợp đồng v4):** `lake build` sạch với 15 tệp `.lean`, `scripts/check-axioms.mjs` xác nhận 0 `sorry`/`admit`/tiên đề tự thêm và 145 định lý công khai `L1–L19` chỉ dùng `{propext, Classical.choice, Quot.sound}`; 4 mâu thuẫn cũ `V1–V4` đã bị triệt tiêu cấu trúc bằng `skipWhen`/`disallowWhen` và chứng minh `L19_zero_contradictions`; 120 ca chuẩn (`T01–T120`), 20 ca biên (`B01–B20`), 81 tổ hợp quyết định và 10.000+ lượt đối chiếu Lean ↔ TypeScript đều khớp trên cả `core` và `full`.

Bản phát hành `vn-2026.12.18` đã có đủ gói JSON v4 (`data/catalog.json`, `data/guidance.json`, `data/cases.json`, `data/core-cases.json`, `fixtures/policy.preview.json`, `fixtures/manifest.preview.json`), sổ rà `118/118` `approved`, hai mẫu PDF hiện hành, bằng chứng Lean 4 (145 định lý công khai `L1–L19`, 0 `sorry`/tiên đề thêm) và xác nhận pháp lý của Công ty TNHH Luật Tân Sơn. Với mỗi phiên bản phát hành về sau, ghi lại hạt giống, dữ liệu, kết quả và phạm vi kiểm thử thực tế của phiên bản đó.

## Phụ lục F · Đối chiếu 34 mục của tình huống ABC

**Nguồn nghiệp vụ** là bộ hồ sơ đào tạo 126 trang về Công ty Luật TNHH ABC, ghi ngày rà soát 03/12/2026. Xem trang 123–125 cho bảng kiểm, trang 125–126 cho cách theo dõi khắc phục. Các chủ đề dưới đây được tóm tắt theo nhu cầu của sản phẩm. Đây là đầu vào để tìm chỗ thiếu và thiết kế ca thử. Chỉ 15 văn bản của ADR-001 mới thuộc sổ nguồn pháp lý. Không chép tên, số liệu, nhận xét về nhà cung cấp hoặc thời hạn nội bộ của ABC sang báo cáo của doanh nghiệp.

**Có tiêu chí trực tiếp** (2), **Bao phủ một phần** (16), **Gợi ý vận hành** (12), **Ngoài phần tự động** (4). Mã kèm theo là vị trí liên quan gần nhất. Với hàng gợi ý hoặc ngoài phần tự động, mã và ca kiểm thử giúp xác định ranh giới, không chứng minh đã bao phủ nội dung. Chỉ một số gợi ý đã có văn bản hiển thị trong tệp hướng dẫn. Các hàng còn lại dành cho người soát nghiệp vụ.

| Mục · Trang | Chủ đề | Xử lý | Tiêu chí · Ca | Giới hạn |
|---|---|---|---|---|
| 1 · 123 | Phân công người bảo vệ dữ liệu | Bao phủ một phần | HS04 · T14, T17 | Phân biệt chỉ định và thuê dịch vụ. Chưa thẩm định hồ sơ năng lực. |
| 2 · 123 | Quy chế, lưu trữ và thực hiện quyền | Bao phủ một phần | DL04, CN03 · T02, T41 | Kiểm tra cách thực hiện quyền. Tài liệu nội bộ là gợi ý đối chiếu. |
| 3 · 123 | Cam kết bảo mật của toàn bộ nhân sự | Gợi ý vận hành | CN02 · T11 | Đối chiếu trách nhiệm nội bộ khi cấp quyền. Không áp tỷ lệ ký của ABC. |
| 4 · 123 | Đào tạo khi nhân viên gia nhập | Gợi ý vận hành | AI01, AI08 · T75 | Gợi ý đào tạo theo vai trò. Không chấm số người đã học. |
| 5 · 123 | Căn cứ xử lý cho từng hoạt động | Bao phủ một phần | CN01, CN04 · T09, T10 | Rà mục đích, căn cứ thu thập và các phần cần pháp chế kiểm tra. |
| 6 · 123 | Thông báo theo nhóm người liên quan | Bao phủ một phần | CN05, AI02 · T11, T75 | Chỉ hỏi thông tin khi xin đồng ý và xử lý tự động thuộc diện. |
| 7 · 123 | Không chọn sẵn và có bằng chứng đồng ý | Có tiêu chí trực tiếp | CN05, CN06 · T11 | Kiểm tra hai việc riêng, gồm khả năng truy lại nội dung đã đồng ý. |
| 8 · 123 | Căn cứ đối với người ngoài hợp đồng dịch vụ luật | Ngoài phần tự động | CN04 · T09 | Nghiệp vụ luật sư chưa thuộc phạm vi. Chỉ dùng kiểm tra căn cứ chung. |
| 9 · 123 | Xác nhận của đầu mối khách hàng và liên hệ khẩn cấp | Ngoài phần tự động | CN04 · T09 | Không suy đồng ý cho người liên quan từ hợp đồng của khách hàng. |
| 10 · 123 | Kênh thực hiện quyền | Bao phủ một phần | CN03 · T02, T35 | Rà quy trình, thử một yêu cầu. Chưa chấm đầy đủ thời hạn. |
| 11 · 123 | Lịch lưu và căn cứ chuyên ngành | Bao phủ một phần | DL04, CN03 · T41 | Gợi ý ghi sự kiện bắt đầu và lý do giữ lại. Chưa xác định hạn ngành. |
| 12 · 123 | Xóa đến hạn và ghi nhận kết quả | Bao phủ một phần | DL04 · T05, T41 | Rà đầu mối, cách xóa và chứng cứ. Chưa kiểm tra từng hồ sơ đến hạn. |
| 13 · 123 | Bản tải từ phòng dữ liệu thương vụ | Ngoài phần tự động | CN08 · T07 | Giữ ví dụ về thỏa thuận khi nhận xử lý. Để quy chế phòng dữ liệu cho phần ngành. |
| 14 · 123 | Chu kỳ ghi đè bản sao | Gợi ý vận hành | CL01 · T19 | Xác minh cơ chế xóa và sao lưu. Không gán chu kỳ mẫu cho mọi doanh nghiệp. |
| 15 · 123 | Xác thực nhiều yếu tố | Gợi ý vận hành | CL03 · T35 | Gợi ý kiểm tra xác thực theo rủi ro. Không suy bắt buộc cho mọi hệ thống từ ABC. |
| 16 · 123 | Mã hóa ổ đĩa thiết bị | Gợi ý vận hành | CL01 · T01 | Phân biệt thiết bị đầu cuối với mã hóa khi lưu trên cloud. |
| 17 · 123 | Rà phân quyền theo công việc | Bao phủ một phần | CL03, CN02 · T35, T11 | Kiểm tra giới hạn truy cập, thu hồi quyền thừa. Chưa kiểm toán cấu hình. |
| 18 · 124 | Kiểm soát liên kết và chuyển tiếp tự động | Gợi ý vận hành | CL03 · T35 | Xem quyền chia sẻ và tự chuyển tiếp khi thử phân quyền. |
| 19 · 124 | Cấu hình và lịch sử nhật ký | Bao phủ một phần | AN05 · T88, T89, T90, T91, T92 | Chỉ áp cho đúng nhật ký. Hệ thống mới cần rà lại, không suy đủ lịch sử từ cấu hình. |
| 20 · 124 | Sao lưu và bảo vệ bản sao | Bao phủ một phần | CL01 · T01, T87 | Kiểm tra mã hóa bản sao cloud. Tần suất của ABC là lựa chọn nội bộ. |
| 21 · 124 | Diễn tập khôi phục | Gợi ý vận hành | CL01 · T87 | Tạo bài thử riêng, ghi kết quả. Mã hóa không chứng minh khôi phục được. |
| 22 · 124 | Quản lý công cụ AI được cấp phép nội bộ | Gợi ý vận hành | AI01 · T93, T94 | Nêu trong quy chế sử dụng và phân tách luồng. Không phán xét theo thương hiệu. |
| 23 · 124 | Kiểm tra đầu vào và xử lý nhập nhầm | Gợi ý vận hành | AI01, SC01 · T44, T97 | Hướng dẫn xử lý sự cố. Không yêu cầu gửi prompt hoặc bản ghi cho website. |
| 24 · 124 | Đào tạo người dùng AI | Gợi ý vận hành | AI08 · T75, T76 | Đào tạo hỗ trợ vận hành. Không thay cho đánh giá hằng năm. |
| 25 · 124 | Thiết lập cho phép huấn luyện | Gợi ý vận hành | AI01, CN01 · T97 | Đối chiếu mục đích và hợp đồng theo phiên bản. Không mặc định theo tên gói. |
| 26 · 124 | Sổ theo dõi bên nhận ngoài nước | Bao phủ một phần | XB01, HS05 · T94, T99 | Xác định bên nhận và thay đổi. Không thu tên thực tế trên web. |
| 27 · 124 | Thỏa thuận ràng buộc trước chuyển | Bao phủ một phần | XB01, CN08, CL04 · T07, T73 | Phân biệt các vai trò và hợp đồng kèm theo. Không xác nhận hợp đồng bên thứ ba. |
| 28 · 124 | Nội dung và trách nhiệm hợp đồng cloud | Bao phủ một phần | CL04, CL05, CL06, CL07 · T69, T70, T71, T72, T73, T74 | Tách điểm a khỏi b và c. Các điểm d, đ, e, g cần rà thêm theo hoàn cảnh. |
| 29 · 124 | Xác minh nơi lưu và bên nhận | Bao phủ một phần | XB01, AN03 · T01, T20, T37 | Căn cứ vị trí, bên nhận và hoạt động thực tế. Lưu trong nước không loại trừ chuyển. |
| 30 · 124 | Xóa tài liệu sau khi ký điện tử | Gợi ý vận hành | DL04 · T96 | Xác định lịch lưu theo nghiệp vụ. Không biến số ngày của dịch vụ mẫu thành luật. |
| 31 · 124 | Thông tin cho cá nhân về việc chuyển ra ngoài nước | Ngoài phần tự động | XB01, CN05 · T94 | Tách thông báo cho chủ thể khỏi hồ sơ chuyển. Chưa tự động đánh giá nghĩa vụ này. |
| 32 · 124 | Kiểm soát trước gửi và mã hóa | Bao phủ một phần | CL02, CN10 · T19, T83 | Kiểm tra mã hóa đúng hoàn cảnh. Bước kiểm tra chéo của ABC chỉ là gợi ý. |
| 33 · 124 | Biện pháp khi chuyển giao dữ liệu nhạy cảm | Có tiêu chí trực tiếp | CN10 · T82, T83, T84, T85, T86, T98 | Nếu còn tranh luận có phải chuyển giao, yêu cầu rà phạm vi. Không gộp với XB01. |
| 34 · 125 | Nhật ký sự cố, yêu cầu và chuẩn bị thông báo | Bao phủ một phần | SC01, CN03 · T30, T44 | Nhắc ứng cứu và xử lý quyền. Không suy phải dùng cùng một mẫu cho mọi sự cố. |

### Dùng các phần còn lại của tài liệu

| Trang PDF | Quyết định sản phẩm | Kiểm tra |
|---|---|---|
| 11–25 | Dùng một hoạt động, mục đích và vai trò mỗi lượt. Hai mốc xử lý và chuyển tách riêng. | T07, T19, T93–T97 |
| 26–81 | Đưa thành phần hồ sơ vào hướng dẫn HS02 và XB01. Không tự điền mẫu, không nhận tài liệu nội bộ. | T01, T48, T97 |
| 82–90 | Tách nộp, tiếp nhận, yêu cầu bổ sung và cập nhật. Kiểm tra biên nhận thực tế trước khi diễn giải thời hạn. | T18, T23, T99 |
| 91–119 | Dùng ví dụ về phân vai, hợp đồng, xóa và bằng chứng. Chủ thể có thể đổi vai trò theo mục đích. | T07, T69–T74 |
| 120–122 | Giữ riêng xử lý dữ liệu bằng AI, đánh giá hằng năm và phân loại hệ thống. Không mặc định cả bảy điều kiện nội bộ đều là luật. | T75–T81, T93–T95 |
| 123–126 | Bổ sung người chủ trì, minh chứng, mốc kiểm tra tiếp và điều kiện hoàn thành. | T01, T84, T88, T99 |

AI08 xuất phát từ trang 120 và khoản 5 Điều 10 NĐ 356. Không ép mục đào tạo trong bảng 34 thành một tiêu chí đánh giá hằng năm. Bốn gợi ý vận hành vibe coding bổ sung ở bản 1.3 (`TIP_VC_PROMPT`, `TIP_VC_DEFAULTS`, `TIP_VC_TRACKING`, `TIP_VC_OWNERSHIP`) tuân cùng quy tắc với 34 mục ABC: chỉ nằm trong phần trình bày `data/guidance.json`, không cộng vào 15 văn bản pháp luật hay 44/49 tiêu chí. Các thao tác soạn biểu mẫu, quản lý hồ sơ nhiều lượt, theo dõi lịch và tích hợp nhà cung cấp chỉ là đề xuất có thể xem xét ở Phase 2.
