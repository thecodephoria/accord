/-
  P1 Artificial Intelligence System rules AI03–AI07:
  - Law on Artificial Intelligence 134/2025/QH15 (`A`, effective 2026-03-01)
  - Decree 142/2026/ND-CP (`I`, effective 2026-05-01)
  - Decision 33/2026/QD-TTg (`J`, effective 2026-08-15)

  Covers provider (`VENDOR`/`BOTH`) and deployer (`DEPLOY`/`BOTH`) roles
  uniformly across `ORG`, `HOUSEHOLD`, and `INDIV` per Art. 3 Law 134,
  pre-01/03/2026 transition (`A06=OLD`), high-risk list signal (`A09`),
  and `PRE_BETA` readiness (`AI03`, `AI04`).
-/
import Model
import Sources
import Decide

namespace Policy.Law.AI

open Policy
open Policy.Decide

/-! ## Atomic Legal Pins for AI System Cluster (AI03–AI07) -/

def pinA_9_1 : Pin :=
  Sources.provision .A "Điều 9" (some "khoản 1")

def pinA_10_1 : Pin :=
  Sources.provision .A "Điều 10" (some "khoản 1")

def pinA_10_1_4 : Pin :=
  Sources.provision .A "Điều 10" (some "khoản 1–4")

def pinA_10_2 : Pin :=
  Sources.provision .A "Điều 10" (some "khoản 2")

def pinA_10_3 : Pin :=
  Sources.provision .A "Điều 10" (some "khoản 3")

def pinA_35 : Pin :=
  Sources.provision .A "Điều 35"

def pinA_35_1_2 : Pin :=
  Sources.provision .A "Điều 35" (some "khoản 1–2")

def pinI_6_1_3 : Pin :=
  Sources.provision .I "Điều 6" (some "khoản 1–3")

def pinI_6_3 : Pin :=
  Sources.provision .I "Điều 6" (some "khoản 3")

def pinI_6_4 : Pin :=
  Sources.provision .I "Điều 6" (some "khoản 4")

def pinI_8_1_2_5 : Pin :=
  Sources.provision .I "Điều 8" (some "khoản 1–2, 5")

def pinI_13 : Pin :=
  Sources.provision .I "Điều 13"

def pinI_14_1_3 : Pin :=
  Sources.provision .I "Điều 14" (some "khoản 1–3")

def pinI_46_1 : Pin :=
  Sources.provision .I "Điều 46" (some "khoản 1")

def pinJ_1_2_App : Pin :=
  { source := .J
  , documentVersion := "33/2026/QĐ-TTg"
  , article := some "Điều 1–2"
  , appendix := some "Phụ lục"
  , effectiveFrom := { year := 2026, month := 8, day := 15 }
  }

def pinJ_3_1 : Pin :=
  Sources.provision .J "Điều 3" (some "khoản 1")

def pinJ_4 : Pin :=
  Sources.provision .J "Điều 4"

def pinJ_4_1_3 : Pin :=
  Sources.provision .J "Điều 4" (some "khoản 1–3")

/-! ## Modeled Norms for AI03–AI07 -/

def normIdAI03 : NormId := { code := "NORM_AI03_SELF_CLASSIFY", version := "1.3" }
def normIdAI04 : NormId := { code := "NORM_AI04_NOTIFY", version := "1.3" }
def normIdAI05 : NormId := { code := "NORM_AI05_RECLASSIFY", version := "1.3" }
def normIdAI06 : NormId := { code := "NORM_AI06_HIGH_RISK_REVIEW", version := "1.3" }
def normIdAI07 : NormId := { code := "NORM_AI07_TRANSITION_REVIEW", version := "1.3" }

def normAI03 : Norm :=
  { id := normIdAI03
  , subjects := [.aiProvider]
  , primaryPins := [pinA_10_1, pinA_35_1_2, pinI_6_1_3, pinJ_4_1_3]
  , kind := .obligation
  , event := "Nhà cung cấp hệ thống AI (tổ chức, hộ kinh doanh hoặc cá nhân theo Điều 3 Luật 134) tự phân loại rủi ro trước khi đưa vào sử dụng hoặc mở beta"
  , scope := .ref .aiVendor
  , exempt := .const false
  , review := .ref .aiTransition
  , check := Expr.is .A07 .y
  , actionCode := "ACT_AI03", evidenceCode := "EV_AI03" }

def normAI04 : Norm :=
  { id := normIdAI04
  , subjects := [.aiProvider]
  , primaryPins := [pinA_10_3, pinA_35_1_2, pinI_14_1_3, pinI_46_1, pinJ_4_1_3]
  , kind := .obligation
  , event := "Nhà cung cấp hệ thống AI có kết quả tự phân loại mức trung bình hoặc cao phải thông báo Bộ Khoa học và Công nghệ trước khi đưa vào sử dụng"
  , scope := .ref .aiNotify
  , exempt := .const false
  , review := .any [.ref .aiTransition, Expr.is .A08 .high]
  , check := Expr.is .A10 .y
  , actionCode := "ACT_AI04", evidenceCode := "EV_AI04" }

def normAI05 : Norm :=
  { id := normIdAI05
  , subjects := [.aiDeployer]
  , primaryPins := [pinA_10_2, pinA_35, pinI_6_4, pinJ_4]
  , kind := .obligation
  , event := "Bên triển khai sửa đổi hoặc tích hợp hệ thống AI làm phát sinh rủi ro mới hoặc cao hơn phải phối hợp phân loại lại"
  , scope := .all [.ref .aiDeployer, Expr.is .A11 .y]
  , exempt := .const false
  , review := .ref .aiTransition
  , check := Expr.is .A12 .y
  , actionCode := "ACT_AI05", evidenceCode := "EV_AI05" }

def normAI06 : Norm :=
  { id := normIdAI06
  , subjects := [.aiProvider, .aiDeployer]
  , primaryPins := [pinJ_1_2_App, pinI_6_3, pinI_8_1_2_5, pinI_13, pinA_9_1, pinA_10_1_4]
  , kind := .manualReview
  , event := "Hệ thống AI có tín hiệu khớp Danh mục Quyết định 33 (A09=MATCH/EXCLUSION) hoặc tự phân loại mức cao (A08=HIGH)"
  , scope := .any [.ref .aiListSignal, .all [.ref .aiClassified, Expr.is .A08 .high]]
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_AI06", evidenceCode := "EV_AI06" }

def normAI07 : Norm :=
  { id := normIdAI07
  , subjects := [.aiProvider, .aiDeployer]
  , primaryPins := [pinA_35_1_2, pinJ_3_1, pinJ_4_1_3, pinI_46_1]
  , kind := .manualReview
  , event := "Hệ thống AI bắt đầu hoạt động trước 01/03/2026 (A06=OLD) hoặc có tín hiệu danh mục cần rà lộ trình chuyển tiếp"
  , scope := .ref .aiTransition
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_AI07", evidenceCode := "EV_AI07" }

def norms : List Norm := [normAI03, normAI04, normAI05, normAI06, normAI07]

/-! ## Normative Relations Across Sources A, I, J -/

def relI6DetailsA10 : Relation :=
  { id := "REL_I6_DETAILS_A10"
  , kind := .crossRef
  , fromPin := pinI_6_1_3
  , target := .pin pinA_10_1
  , approvedScope := "Nghị định 142 Điều 6 quy định chi tiết quy trình tự phân loại và phân loại lại của Luật 134 Điều 10."
  , note := "Áp dụng đồng nhất cho tổ chức, hộ kinh doanh và cá nhân cung cấp hoặc triển khai hệ thống AI theo Điều 3 Luật 134." }

def relJ4TransitionA35 : Relation :=
  { id := "REL_J4_TRANSITION_A35"
  , kind := .transition
  , fromPin := pinJ_4_1_3
  , target := .pin pinA_35_1_2
  , approvedScope := "Quyết định 33 Điều 4 ấn định lộ trình áp dụng trước 01/03/2027 và 01/09/2027 gắn với Điều 35 Luật 134."
  , note := "Khi A06=OLD hoặc A09∈{MATCH, EXCLUSION}, kích hoạt aiTransition đưa AI03–AI05 và AI07 sang REVIEW thay vì tự tính hạn cá biệt." }

def relations : List Relation := [relI6DetailsA10, relJ4TransitionA35]

/-! ## Output Criteria AI03–AI07 (Derived Directly from Primary Norms) -/

def critAI03 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AI03)
    (topic := .AI)
    (title := "Nhà cung cấp tự phân loại hệ thống")
    (primary := normAI03)
    (cites :=
      [ { source := .A, pin := "Điều 10 khoản 1, Điều 35 khoản 1–2" }
      , { source := .I, pin := "Điều 6 khoản 1–3" }
      , { source := .J, pin := "Điều 4 khoản 1–3" } ])
    (owner := "Nhà cung cấp AI")
    (action := "Xác định hệ thống, phiên bản và căn cứ phân loại trước khi đưa vào sử dụng. Xem riêng lộ trình áp dụng.")
    (evidence := "Kết quả phân loại và thời điểm vận hành.")
    (completion := "Có kết quả tự phân loại đúng phiên bản, căn cứ và thời điểm trước sử dụng khi thuộc diện.")
    (priority := 1)
    (note := "Không tự gán mức rủi ro. Lưu ý Điều 11 Luật 134 (minh bạch và gắn nhãn nội dung AI) cần rà riêng; nhà cung cấp tích hợp API bên thứ ba xem thêm Điều 12 khoản 3 và khoản 7 NĐ 142.")

def critAI04 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AI04)
    (topic := .AI)
    (title := "Thông báo kết quả phân loại trung bình hoặc cao")
    (primary := normAI04)
    (cites :=
      [ { source := .A, pin := "Điều 10 khoản 3, Điều 35 khoản 1–2" }
      , { source := .I, pin := "Điều 14 khoản 1–3, Điều 46 khoản 1" }
      , { source := .J, pin := "Điều 4 khoản 1–3" } ])
    (owner := "Nhà cung cấp AI")
    (action := "Đối chiếu hồ sơ và kênh thông báo với Bộ Khoa học và Công nghệ, kiểm tra mốc chuyển tiếp.")
    (evidence := "Xác nhận thông báo và ngày đưa vào sử dụng.")
    (completion := "Kết quả thông báo có bằng chứng gửi đúng nơi, đúng hệ thống và mốc áp dụng đã xác minh.")
    (priority := 1)
    (note := "Chưa đánh giá chi tiết nội dung hồ sơ Điều 12 NĐ 142 hay nghĩa vụ minh bạch tại Điều 11 Luật 134.")

def critAI05 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AI05)
    (topic := .AI)
    (title := "Phân loại lại sau khi thay đổi rủi ro")
    (primary := normAI05)
    (cites :=
      [ { source := .A, pin := "Điều 10 khoản 2, Điều 35" }
      , { source := .I, pin := "Điều 6 khoản 4" }
      , { source := .J, pin := "Điều 4" } ])
    (owner := "Bên triển khai AI")
    (action := "Phối hợp nhà cung cấp kiểm tra lại rủi ro mới và ghi nhận kết quả.")
    (evidence := "Biên bản rà soát thay đổi và kết quả phân loại lại.")
    (completion := "Có kết quả phối hợp phân loại lại gắn với thay đổi đã nhận diện.")
    (priority := 1)
    (note := "Không đánh giá mức độ thay đổi kỹ thuật cụ thể hoặc nghĩa vụ minh bạch tại Điều 11 Luật 134.")

def critAI06 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AI06)
    (topic := .AI)
    (title := "Đối chiếu danh mục hệ thống AI rủi ro cao")
    (primary := normAI06)
    (cites :=
      [ { source := .J, pin := "Điều 1–2, Phụ lục" }
      , { source := .I, pin := "Điều 6 khoản 3, Điều 8 khoản 1–2, 5, Điều 13" }
      , { source := .A, pin := "Điều 9 khoản 1, Điều 10 khoản 1–4" } ])
    (owner := "Pháp chế và phụ trách AI")
    (action := "Đối chiếu đúng dòng danh mục, tiêu chí, căn cứ loại trừ và yêu cầu đánh giá sự phù hợp. Chuyển chuyên gia khi có tín hiệu hoặc kết quả trái nhau.")
    (evidence := "Mục danh mục, hồ sơ chức năng và ý kiến về loại trừ.")
    (completion := "Đã đối chiếu dòng danh mục, trường hợp loại trừ và yêu cầu đánh giá sự phù hợp với người phụ trách.")
    (priority := 1)
    (note := "Không tự gắn rủi ro cao hoặc tự miễn theo câu trả lời về giám sát con người.")

def critAI07 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AI07)
    (topic := .AI)
    (title := "Thời điểm áp dụng nghĩa vụ hệ thống AI")
    (primary := normAI07)
    (cites :=
      [ { source := .A, pin := "Điều 35 khoản 1–2" }
      , { source := .J, pin := "Điều 3 khoản 1, Điều 4 khoản 1–3" }
      , { source := .I, pin := "Điều 46 khoản 1" } ])
    (owner := "Pháp chế và phụ trách AI")
    (action := "Đối chiếu ngày vận hành, lĩnh vực, danh mục và yêu cầu tạm dừng riêng nếu có. Xác nhận hạn theo đúng nhánh trước khi kết luận.")
    (evidence := "Mốc vận hành và bảng đối chiếu chuyển tiếp.")
    (completion := "Đã đối chiếu ngày vận hành, lĩnh vực, phạm vi chuyển tiếp và mốc thực hiện cho chính phiên bản này.")
    (priority := 2)
    (note := "Chưa xác định thời hạn cá biệt. Chuyển tiếp của hệ thống AI không xóa các kiểm tra dữ liệu cá nhân.")

def criteria : List Criterion := [critAI03, critAI04, critAI05, critAI06, critAI07]

/-! ## Atomic Coverage Records (One Record per Atomic Pin, Approval Kept `pending`) -/

def coverages : List Coverage :=
  [ Coverage.active .AI03 pinA_10_1 .modeled
      "Kiểm tra nhà cung cấp AI (VENDOR/BOTH trên mọi chủ thể ORG/HOUSEHOLD/INDIV) tự phân loại trước khi đưa vào sử dụng (A07), giữ nguyên ở PRE_BETA."
      "Không tự gán mức rủi ro hay kiểm tra Điều 11 Luật 134." ["T56", "T58", "T101", "T111"]
  , Coverage.active .AI03 pinA_35_1_2 .modeled
      "Chuyển REVIEW khi thuộc nhánh chuyển tiếp aiTransition (A06=OLD hoặc A09=MATCH/EXCLUSION)."
      "Không tự tính hạn theo lĩnh vực hoặc ngày vận hành cụ thể." ["T59", "T60"]
  , Coverage.active .AI03 pinI_6_1_3 .modeled
      "Phản ánh phân loại tự thực hiện trước khi sử dụng (bao gồm trường hợp đóng gói API bên thứ ba dưới tên sản phẩm mình)."
      "Không thẩm định hồ sơ phân loại chi tiết Điều 12 NĐ 142." ["T56", "T101", "T111"]
  , Coverage.active .AI03 pinJ_4_1_3 .modeled
      "Tín hiệu danh mục QĐ 33 và lộ trình 6 tháng/ngành ưu tiên kích hoạt rà chuyển tiếp."
      "Cần đối chiếu trực tiếp Phụ lục QĐ 33 và mốc 01/03/2027, 01/09/2027." ["T59", "T60"]
  , Coverage.active .AI04 pinA_10_3 .modeled
      "Kiểm tra thông báo kết quả phân loại mức trung bình hoặc cao tới Bộ KH&CN (A10), giữ nguyên ở PRE_BETA."
      "Không thẩm định nội dung hồ sơ hoặc nghĩa vụ minh bạch Điều 11." ["T56", "T57", "T111"]
  , Coverage.active .AI04 pinA_35_1_2 .modeled
      "Khi thuộc chuyển tiếp aiTransition hoặc mức cao (A08=HIGH), chuyển REVIEW để kiểm tra lộ trình và hồ sơ."
      "Không tự suy ngày nộp thực tế qua Cổng AI một cửa." ["T59", "T68"]
  , Coverage.active .AI04 pinI_14_1_3 .modeled
      "Trách nhiệm thông báo kết quả phân loại trung bình/cao trước khi đưa vào sử dụng."
      "Không kiểm tra chi tiết hồ sơ Điều 12 NĐ 142." ["T56", "T57", "T111"]
  , Coverage.active .AI04 pinI_46_1 .modeled
      "Ghi nhận phương thức tiếp nhận thay thế trong thời gian Cổng AI một cửa chưa vận hành chính thức."
      "Cần đối chiếu kênh tiếp nhận hợp lệ tại thời điểm thực hiện." ["T57", "T111"]
  , Coverage.active .AI04 pinJ_4_1_3 .modeled
      "Gắn aiTransition khi có tín hiệu danh mục hoặc mốc chuyển tiếp theo QĐ 33."
      "Không tự tính hạn cá biệt theo từng ngành." ["T59", "T68"]
  , Coverage.active .AI05 pinA_10_2 .modeled
      "Kiểm tra bên triển khai AI (DEPLOY/BOTH trên mọi chủ thể) phối hợp phân loại lại khi phát sinh rủi ro mới hoặc cao hơn (A11=Y -> A12)."
      "Không đánh giá mức độ thay đổi kỹ thuật cụ thể." ["T61", "T62", "T64", "T112"]
  , Coverage.active .AI05 pinA_35 .modeled
      "Chuyển REVIEW nếu thuộc aiTransition khi phối hợp phân loại lại."
      "Không tự tính hạn chuyển tiếp riêng." ["T66", "T67"]
  , Coverage.active .AI05 pinI_6_4 .modeled
      "Nghĩa vụ phối hợp với nhà cung cấp để rà soát và phân loại lại khi tích hợp/sửa đổi làm tăng rủi ro."
      "Không đánh giá hợp đồng giữa bên triển khai và nhà cung cấp." ["T61", "T64", "T112"]
  , Coverage.active .AI05 pinJ_4 .modeled
      "Đối chiếu lộ trình áp dụng QĐ 33 khi bên triển khai tích hợp làm thay đổi rủi ro."
      "Không tự gán thời hạn chuyển tiếp riêng." ["T64", "T112"]
  , Coverage.active .AI06 pinJ_1_2_App .manualReview
      "Chuyển REVIEW khi có tín hiệu khớp Danh mục rủi ro cao (A09=MATCH/EXCLUSION) hoặc tự phân loại mức cao (A08=HIGH)."
      "Không tự kết luận rủi ro cao hay tự miễn chỉ từ câu trả lời giám sát con người." ["T59", "T60", "T68"]
  , Coverage.active .AI06 pinI_6_3 .manualReview
      "Chuyển rà soát đánh giá rủi ro và điều kiện loại trừ khi A08=HIGH hoặc A09=MATCH/EXCLUSION."
      "Không thẩm định hồ sơ kỹ thuật Điều 13 NĐ 142." ["T59", "T68"]
  , Coverage.active .AI06 pinI_8_1_2_5 .manualReview
      "Chuyển rà soát tiêu chí loại trừ tại Điều 8 NĐ 142 khi A09=EXCLUSION."
      "Không tự miễn dựa trên tự khai loại trừ." ["T60", "T68"]
  , Coverage.active .AI06 pinI_13 .manualReview
      "Nhắc đối chiếu yêu cầu đánh giá sự phù hợp đối với hệ thống rủi ro cao."
      "Không thực hiện đánh giá sự phù hợp tự động." ["T68"]
  , Coverage.active .AI06 pinA_9_1 .manualReview
      "Phân loại hệ thống AI rủi ro cao chỉ dừng ở chuyển rà soát chuyên gia."
      "Không tự gán mức rủi ro cao." ["T59", "T68"]
  , Coverage.active .AI06 pinA_10_1_4 .manualReview
      "Liên kết nghĩa vụ phân loại, thông báo và đánh giá sự phù hợp cần rà chuyên gia."
      "Không thay thế rà soát pháp chế và kỹ thuật." ["T68"]
  , Coverage.active .AI07 pinA_35_1_2 .manualReview
      "Chuyển REVIEW thời điểm áp dụng và chuyển tiếp khi A06=OLD hoặc A09=MATCH/EXCLUSION."
      "Không tính hạn cá biệt; chuyển tiếp AI không xóa kiểm tra dữ liệu cá nhân." ["T59", "T60"]
  , Coverage.active .AI07 pinJ_3_1 .manualReview
      "Đối chiếu hiệu lực Quyết định 33 (15/08/2026) và mốc chuyển tiếp hệ thống hiện hữu."
      "Cần rà lại bộ quy tắc trước các mốc 01/03/2027 và 01/09/2027." ["T59", "T60"]
  , Coverage.active .AI07 pinJ_4_1_3 .manualReview
      "Chuyển rà soát lộ trình áp dụng theo lĩnh vực và thời điểm đưa vào vận hành."
      "Không tự xác định thời hạn từng ngành." ["T59", "T60"]
  , Coverage.active .AI07 pinI_46_1 .manualReview
      "Chuyển rà soát phương thức tiếp nhận thay thế và chuyển tiếp theo NĐ 142."
      "Không tự xác nhận ngày tiếp nhận của cơ quan nhà nước." ["T59", "T60"]
  ]

end Policy.Law.AI
