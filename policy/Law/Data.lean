/-
  Digital Data Governance rules DL01–DL07 (Law 60/2024/QH15 [D], consolidated
  42/VBHN-VPQH; Decree 165/2025/ND-CP [H]; Decision 20/2025/QD-TTg [Q];
  amended cross-over via Decree 356/2025/ND-CP [G] Art. 42.3 and Law 91/2025/QH15 [P]).
-/
import Model
import Sources
import Decide

namespace Policy.Law.Data

open Policy
open Policy.Decide

/-! ## Atomic Legal Pins for Digital Data Cluster (DL01–DL07) -/

def pinD_3_13 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 3", clause := some "khoản 13"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_3_14 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 3", clause := some "khoản 14"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_13_1b : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 13", clause := some "khoản 1", point := some "điểm b"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_13_2 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 13", clause := some "khoản 2"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_15_1 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 15", clause := some "khoản 1"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_15_2 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 15", clause := some "khoản 2"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_15_4 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 15", clause := some "khoản 4"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_23_2 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 23", clause := some "khoản 2"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_23_3 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 23", clause := some "khoản 3"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_25_3 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 25", clause := some "khoản 3"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_25_4 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 25", clause := some "khoản 4"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_26_1 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 26", clause := some "khoản 1"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinD_27_3 : Pin :=
  { source := .D, documentVersion := "42/VBHN-VPQH (60/2024/QH15)"
  , article := some "Điều 27", clause := some "khoản 3"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinQ_1 : Pin :=
  { source := .Q, documentVersion := "20/2025/QĐ-TTg"
  , article := some "Điều 1"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinQ_AppI : Pin :=
  { source := .Q, documentVersion := "20/2025/QĐ-TTg"
  , appendix := some "Phụ lục mục I"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinQ_AppII : Pin :=
  { source := .Q, documentVersion := "20/2025/QĐ-TTg"
  , appendix := some "Phụ lục mục II"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_12_1 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 12", clause := some "khoản 1"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_12_4 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 12", clause := some "khoản 4"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_12_5 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 12", clause := some "khoản 5"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_12_6 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 12", clause := some "khoản 6"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_12_8 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 12", clause := some "khoản 8"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinH_16_2 : Pin :=
  { source := .H, documentVersion := "165/2025/NĐ-CP"
  , article := some "Điều 16", clause := some "khoản 2"
  , effectiveFrom := { year := 2025, month := 7, day := 1 } }

def pinG_42_3 : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 42", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_1 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_2 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_21_1 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 21", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_21_3 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 21", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinW_1_2 : Pin :=
  { source := .W, documentVersion := "363/2026/NĐ-CP"
  , article := some "Điều 1", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 11, day := 11 } }

def pinW_2_2 : Pin :=
  { source := .W, documentVersion := "363/2026/NĐ-CP"
  , article := some "Điều 2", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 11, day := 11 } }

def pinW_9_1a : Pin :=
  { source := .W, documentVersion := "363/2026/NĐ-CP"
  , article := some "Điều 9", clause := some "khoản 1", point := some "điểm a"
  , effectiveFrom := { year := 2026, month := 11, day := 11 } }

def pinW_35 : Pin :=
  { source := .W, documentVersion := "363/2026/NĐ-CP"
  , article := some "Điều 35"
  , effectiveFrom := { year := 2026, month := 11, day := 11 } }

/-! ## Modeled Norms (Obligations, Manual Reviews, and Sanction Guide) -/

def normIdDL01 : NormId := { code := "NORM_DL01_CLASSIFY", version := "1.3" }
def normIdDL01Sanction : NormId := { code := "NORM_DL01_SANCTION_W", version := "1.3" }
def normIdDL02 : NormId := { code := "NORM_DL02_GOVERNANCE", version := "1.3" }
def normIdDL03 : NormId := { code := "NORM_DL03_RISK", version := "1.3" }
def normIdDL04 : NormId := { code := "NORM_DL04_ERASURE", version := "1.3" }
def normIdDL05 : NormId := { code := "NORM_DL05_SPECIAL_SCOPE", version := "1.3" }
def normIdDL06 : NormId := { code := "NORM_DL06_NONPERSONAL_XFER", version := "1.3" }
def normIdDL07 : NormId := { code := "NORM_DL07_PERSONAL_OVERLAP", version := "1.3" }

def normDL01 : Norm :=
  { id := normIdDL01
  , subjects := [.dataOwner, .dataManager]
  , primaryPins := [pinD_3_13, pinD_3_14, pinD_13_1b, pinD_13_2, pinQ_1, pinQ_AppI, pinQ_AppII]
  , kind := .obligation
  , event := "Quản lý hoặc sở hữu tập dữ liệu số trong hoạt động sản phẩm/dịch vụ"
  , scope := .ref .hasDataRole
  , exempt := .const false
  , review := .const false
  , check := Expr.inMany .D02 .core [.important, .other]
  , actionCode := "ACT_DL01_CLASSIFY"
  , evidenceCode := "EV_DL01_CLASS_TABLE" }

def normDL01Sanction : Norm :=
  { id := normIdDL01Sanction
  , subjects := [.dataOwner, .dataManager]
  , primaryPins := [pinW_1_2, pinW_2_2, pinW_9_1a, pinW_35]
  , kind := .sanctionGuide
  , event := "Chỉ dẫn tra cứu chế tài NĐ 363/2026/NĐ-CP khi DL01=GAP và S04=LIVE"
  , scope := .all [.ref .hasDataRole, .ref .liveStage]
  , exempt := .const false
  , review := .const false
  , check := Expr.inMany .D02 .core [.important, .other]
  , actionCode := "ACT_REF_SANCTION_W"
  , evidenceCode := "EV_SANCTION_LEGAL_CHECK" }

def normDL02 : Norm :=
  { id := normIdDL02
  , subjects := [.dataOwner, .dataManager]
  , primaryPins := [pinD_15_1, pinD_15_2, pinD_15_4]
  , kind := .obligation
  , event := "Vận hành quản trị và đảm bảo chất lượng dữ liệu số"
  , scope := .ref .hasDataRole
  , exempt := .const false
  , review := .const false
  , check := Expr.is .D03 .y
  , actionCode := "ACT_DL02_GOVERNANCE"
  , evidenceCode := "EV_DL02_QUALITY_CHECK" }

def normDL03 : Norm :=
  { id := normIdDL03
  , subjects := [.dataManager]
  , primaryPins := [pinD_25_3, pinD_25_4, pinH_16_2, pinG_42_3]
  , kind := .obligation
  , event := "Đánh giá và xử lý rủi ro đối với dữ liệu do chủ quản quản lý"
  , scope := .ref .manages
  , exempt := .const false
  , review := .const false
  , check := Expr.is .D04 .y
  , actionCode := "ACT_DL03_RISK_ASSESS"
  , evidenceCode := "EV_DL03_RISK_REGISTER" }

def normDL04 : Norm :=
  { id := normIdDL04
  , subjects := [.dataManager]
  , primaryPins := [pinD_26_1]
  , kind := .obligation
  , event := "Tiếp nhận và xử lý yêu cầu thu hồi, xóa, hủy dữ liệu"
  , scope := .ref .manages
  , exempt := .const false
  , review := .const false
  , check := Expr.is .D05 .y
  , actionCode := "ACT_DL04_ERASURE_FLOW"
  , evidenceCode := "EV_DL04_MOCK_TEST" }

def normDL05 : Norm :=
  { id := normIdDL05
  , subjects := [.dataOwner, .dataManager]
  , primaryPins := [pinD_13_1b, pinD_13_2, pinD_25_4, pinD_27_3, pinQ_1, pinQ_AppI, pinQ_AppII, pinG_42_3]
  , kind := .manualReview
  , event := "Dữ liệu thuộc danh mục cốt lõi/quan trọng hoặc chưa phân loại"
  , scope := .any [.ref .specialData, Expr.is .D02 .unset]
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_DL05_SCOPE_REVIEW"
  , evidenceCode := "EV_DL05_LIST_MATCH" }

def normDL06 : Norm :=
  { id := normIdDL06
  , subjects := [.dataOwner, .dataManager]
  , primaryPins := [pinD_23_2, pinD_23_3, pinH_12_1, pinH_12_4, pinH_12_5, pinH_12_6, pinH_12_8, pinQ_1, pinQ_AppI, pinQ_AppII]
  , kind := .manualReview
  , event := "Chuyển dữ liệu quan trọng hoặc cốt lõi thuần phi cá nhân ra nước ngoài"
  , deadline := some
      { triggerEvent := "Quyết định chuyển dữ liệu quan trọng hoặc cốt lõi phi cá nhân ra nước ngoài"
      , timingGuide := "Dữ liệu cốt lõi cần kết quả đánh giá đạt trước chuyển; dữ liệu quan trọng kiểm tra mốc gửi hồ sơ trước 15 ngày theo Điều 12 khoản 6 NĐ 165." }
  , scope := .all [.ref .specialData, Expr.is .D06 .y, Expr.is .P01 .n]
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_DL06_NONPERSONAL_XFER"
  , evidenceCode := "EV_DL06_DOSSIER_OR_APPROVAL" }

def normDL07 : Norm :=
  { id := normIdDL07
  , subjects := [.dataManager, .controller, .transferor]
  , primaryPins := [pinD_23_2, pinH_16_2, pinG_42_3, pinP_20_1, pinP_20_2, pinP_21_1, pinP_21_3]
  , kind := .manualReview
  , event := "Chuyển tập dữ liệu vừa là dữ liệu cá nhân vừa thuộc danh mục Q"
  , scope := .all [.ref .specialData, .ref .personal, .any [Expr.is .X01 .abroad, Expr.is .X03 .y, Expr.is .D06 .y]]
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_DL07_OVERLAP_MAP"
  , evidenceCode := "EV_DL07_SEPARATION_MAP" }

def norms : List Norm :=
  [normDL01, normDL01Sanction, normDL02, normDL03, normDL04, normDL05, normDL06, normDL07]

/-! ## Normative Relations (Amendment & Cross-Regime Separation) -/

def relG42AmendsH16 : Relation :=
  { id := "REL_G42_3_AMENDS_H16_2"
  , kind := .amends
  , fromPin := pinG_42_3
  , target := .pin pinH_16_2
  , approvedScope := "Áp dụng cho tập dữ liệu vừa là dữ liệu cá nhân vừa thuộc danh mục dữ liệu quan trọng/cốt lõi (DL03, DL05, DL07); tránh lập lặp hồ sơ đánh giá rủi ro/tác động theo NĐ 165 cho phần đã thực hiện theo pháp luật dữ liệu cá nhân."
  , note := "Khoản 3 Điều 42 NĐ 356/2025/NĐ-CP sửa đổi khoản 2 Điều 16 NĐ 165/2025/NĐ-CP." }

def relDL06DL07Split : Relation :=
  { id := "REL_DL06_DL07_NONOVERLAP"
  , kind := .crossRef
  , fromPin := pinG_42_3
  , target := .norm normIdDL07
  , approvedScope := "DL06 chỉ áp cho tập thuần phi cá nhân (P01=N); khi P01=Y, phần giao thoa chuyển sang DL07 để đối chiếu đồng thời Luật 91 (HS02/XB01) mà không cộng thêm nghĩa vụ trùng ở DL06."
  , note := "Đảm bảo phân tách rõ DL06 và DL07 theo P01 trên mọi môi trường đã xác định dữ liệu cá nhân." }

def relations : List Relation := [relG42AmendsH16, relDL06DL07Split]

/-! ## Output Criteria DL01–DL07 (Derived Directly from Primary Norms) -/

def critDL01 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL01)
    (topic := .DL)
    (title := "Phân loại dữ liệu số")
    (primary := normDL01)
    (cites :=
      [ { source := .D, pin := "Điều 3 khoản 13–14, Điều 13 khoản 1 điểm b và khoản 2" }
      , { source := .Q, pin := "Điều 1 và Phụ lục mục I, II" } ])
    (owner := "Phụ trách dữ liệu")
    (action := "Đối chiếu danh mục theo từng tập dữ liệu và ghi lại lý do xếp nhóm.")
    (evidence := "Bảng phân loại kèm mục đã đối chiếu.")
    (completion := "Từng tập dữ liệu có người chịu trách nhiệm, căn cứ phân loại và ngày rà lại.")
    (priority := 1)
    (note := "Kiểm tra việc đã phân loại. Công cụ không xác nhận phân loại chính xác.")

def critDL02 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL02)
    (topic := .DL)
    (title := "Quy trình quản trị đang vận hành")
    (primary := normDL02)
    (cites :=
      [ { source := .D, pin := "Điều 15 khoản 1, 2, 4" } ])
    (owner := "Phụ trách dữ liệu")
    (action := "Xác định người quản lý, quy tắc chất lượng và bước sửa dữ liệu sai phù hợp thực tế.")
    (evidence := "Quy trình và một lần kiểm tra gần nhất.")
    (completion := "Quy trình được giao người phụ trách và có kết quả kiểm tra chất lượng của một kỳ thực tế.")
    (priority := 3)
    (note := "Đây là chỉ dấu thực hiện quản trị. Cách tổ chức cụ thể tùy điều kiện của chủ thể vận hành.")

def critDL03 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL03)
    (topic := .DL)
    (title := "Đánh giá và xử lý rủi ro dữ liệu")
    (primary := normDL03)
    (cites :=
      [ { source := .D, pin := "Điều 25 khoản 3–4" }
      , { source := .H, pin := "Điều 16 khoản 2" }
      , { source := .G, pin := "Điều 42 khoản 3" } ])
    (owner := "Chủ quản dữ liệu")
    (action := "Ghi nhận rủi ro, biện pháp giảm thiểu và đầu mối thông báo khi phát sinh. Kiểm tra quy định riêng nếu dữ liệu thuộc danh mục.")
    (evidence := "Bảng rủi ro và việc đã xử lý.")
    (completion := "Có bản đánh giá rủi ro cho đúng nhóm dữ liệu và bằng chứng triển khai biện pháp tương ứng.")
    (priority := 2)
    (note := "Không tự suy ra phải lập thêm một hồ sơ theo NĐ 165 cho dữ liệu đồng thời là dữ liệu cá nhân.")

def critDL04 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL04)
    (topic := .DL)
    (title := "Tiếp nhận yêu cầu thu hồi, xóa, hủy")
    (primary := normDL04)
    (cites :=
      [ { source := .D, pin := "Điều 26 khoản 1" } ])
    (owner := "Chủ quản dữ liệu")
    (action := "Thiết lập kênh xác minh yêu cầu và thử quy trình thu hồi, xóa hoặc hủy với dữ liệu giả. Kiểm tra căn cứ phải lưu.")
    (evidence := "Kết quả thử xử lý yêu cầu.")
    (completion := "Thử một yêu cầu giả từ lúc tiếp nhận đến khi ghi kết quả thu hồi, xóa, hủy hoặc lý do giữ lại.")
    (priority := 2)
    (note := "Không kiểm tra thay lịch lưu trữ bắt buộc theo pháp luật chuyên ngành.")

def critDL05 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL05)
    (topic := .DL)
    (title := "Phạm vi dữ liệu quan trọng hoặc cốt lõi")
    (primary := normDL05)
    (cites :=
      [ { source := .D, pin := "Điều 13 khoản 1 điểm b và khoản 2, Điều 25 khoản 4, Điều 27 khoản 3" }
      , { source := .Q, pin := "Điều 1 và Phụ lục mục I, II" }
      , { source := .G, pin := "Điều 42 khoản 3" } ])
    (owner := "Pháp chế và chủ quản")
    (action := "Xác nhận nhóm dữ liệu trước khi quyết định chuyển hoặc thay đổi cơ chế bảo vệ. Nếu thuộc danh mục, đối chiếu chế độ riêng theo vai trò.")
    (evidence := "Đối chiếu danh mục và ý kiến người chịu trách nhiệm.")
    (completion := "Đã nhận diện chính xác mục danh mục hoặc ghi căn cứ loại trừ và chuyển việc cho người có thẩm quyền.")
    (priority := 1)
    (note := "Khi chưa phân loại, cần làm rõ trước. Chưa thể xác định nghĩa vụ riêng cho nhóm này.")

def critDL06 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL06)
    (topic := .DL)
    (title := "Chuyển dữ liệu quan trọng hoặc cốt lõi phi cá nhân")
    (primary := normDL06)
    (cites :=
      [ { source := .D, pin := "Điều 23 khoản 2–3" }
      , { source := .H, pin := "Điều 12 khoản 1, 4–6, 8" }
      , { source := .Q, pin := "Điều 1 và Phụ lục mục I, II" } ])
    (owner := "Pháp chế và chủ quản")
    (action := "Kiểm tra ngay thủ tục trước chuyển. Với dữ liệu cốt lõi, kiểm tra kết quả đánh giá đạt trước quyết định chuyển. Với dữ liệu quan trọng, kiểm tra hồ sơ và mốc gửi trước 15 ngày theo khoản 6.")
    (evidence := "Hồ sơ và mốc gửi hoặc kết quả đánh giá.")
    (completion := "Người phụ trách xác nhận chế độ áp dụng cho phần phi cá nhân và các bước hồ sơ, thẩm định hoặc thông báo tương ứng.")
    (priority := 1)
    (note := "Chỉ xét tập thuần phi cá nhân. Nếu chưa biết có thuộc danh mục hay không, xem DL05 trước.")

def critDL07 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .DL07)
    (topic := .DL)
    (title := "Dữ liệu cá nhân đồng thời thuộc danh mục")
    (primary := normDL07)
    (cites :=
      [ { source := .D, pin := "Điều 23 khoản 2" }
      , { source := .H, pin := "Điều 16 khoản 2" }
      , { source := .G, pin := "Điều 42 khoản 3" }
      , { source := .P, pin := "Điều 20 khoản 1–2, Điều 21 khoản 1, 3" } ])
    (owner := "Pháp chế và chủ quản")
    (action := "Xác minh phần giao nhau và vai trò chủ quản. Đối chiếu hồ sơ dữ liệu cá nhân cho phần thuộc khoản 2 Điều 16 đã sửa. Tách phần phi cá nhân.")
    (evidence := "Bản đồ phân tách tập dữ liệu và hồ sơ liên quan.")
    (completion := "Bản đồ chỉ ra phần giao thoa và việc nào thực hiện theo từng chế độ, không tính lặp hồ sơ.")
    (priority := 1)
    (note := "Không cộng thêm đánh giá rủi ro hoặc đánh giá tác động chuyển, xử lý theo NĐ 165 cho phần thuộc quy định này. Không suy ra miễn mọi nghĩa vụ khác.")

def criteria : List Criterion :=
  [critDL01, critDL02, critDL03, critDL04, critDL05, critDL06, critDL07]

/-! ## Atomic Coverage Records (One Record per Atomic Pin, Approval Kept `pending`) -/

def coverages : List Coverage :=
  [ -- DL01
    Coverage.active .DL01 pinD_3_13 .modeled
      "Định nghĩa chủ sở hữu dữ liệu bao gồm tổ chức, hộ kinh doanh và cá nhân."
      "Không thẩm định quan hệ sở hữu hợp đồng giữa các bên." ["T01", "T101"]
  , Coverage.active .DL01 pinD_3_14 .modeled
      "Định nghĩa chủ quản dữ liệu cho D01=MANAGER hoặc BOTH."
      "Không phân biệt ủy quyền nội bộ ngoài câu D01." ["T101"]
  , Coverage.active .DL01 pinD_13_1b .modeled
      "Kiểm tra đã phân loại dữ liệu số (CORE/IMPORTANT/OTHER so với UNSET) khi có vai trò D01."
      "Không thẩm định tính đúng của kết quả phân loại theo từng mục Phụ lục QĐ 20." ["T01", "T101"]
  , Coverage.active .DL01 pinD_13_2 .modeled
      "Yêu cầu phân loại dữ liệu theo nhóm cốt lõi, quan trọng và dữ liệu khác."
      "Không kiểm tra nghĩa vụ cập nhật kết quả phân loại định kỳ." ["T01", "T101"]
  , Coverage.active .DL01 pinQ_1 .modeled
      "Đối chiếu phạm vi danh mục Quyết định 20/2025/QĐ-TTg."
      "Người dùng tự đối chiếu danh mục thực tế." ["T01", "T101"]
  , Coverage.active .DL01 pinQ_AppI .modeled
      "Đối chiếu mục I Phụ lục dữ liệu cốt lõi khi chọn D02."
      "Không đọc nội dung dữ liệu thật để tự xếp nhóm." ["T26", "T27"]
  , Coverage.active .DL01 pinQ_AppII .modeled
      "Đối chiếu mục II Phụ lục dữ liệu quan trọng khi chọn D02."
      "Không đọc nội dung dữ liệu thật để tự xếp nhóm." ["T26", "T27"]
  , -- DL01 sanction W
    Coverage.active .DL01 pinW_1_2 .modeled
      "Loại trừ hành vi thuộc phạm vi nghị định xử phạt an ninh mạng và bảo vệ dữ liệu cá nhân."
      "Không thay thế kết luận xử phạt hành chính." ["T102"]
  , Coverage.active .DL01 pinW_2_2 .modeled
      "Xác định đối tượng áp dụng theo khoản 2 Điều 2 NĐ 363/2026/NĐ-CP."
      "Ghi nhận CR-01 cần rà đối với cá nhân/hộ kinh doanh trước M5." ["T102"]
  , Coverage.active .DL01 pinW_9_1a .modeled
      "Chỉ dẫn tra cứu chế tài hành vi không phân loại dữ liệu khi DL01=GAP và S04=LIVE."
      "Không khẳng định vi phạm hay khung phạt tiền cụ thể cho cá nhân." ["T101", "T102"]
  , Coverage.active .DL01 pinW_35 .modeled
      "Gắn dẫn chiếu thẩm quyền và quy định chung tại Điều 35 NĐ 363."
      "Không tự xác định cơ quan có thẩm quyền xử phạt cụ thể." ["T102"]
  , -- DL02
    Coverage.active .DL02 pinD_15_1 .modeled
      "Kiểm tra đã có quy trình quản trị và bảo đảm chất lượng dữ liệu (D03=Y)."
      "Không đánh giá tiêu chuẩn kỹ thuật chi tiết của quy trình." ["T01", "T101"]
  , Coverage.active .DL02 pinD_15_2 .modeled
      "Ghi nhận yêu cầu quản trị chất lượng, toàn vẹn dữ liệu trong vòng đời xử lý."
      "Chỉ kiểm tra chỉ dấu có quy trình vận hành." ["T01", "T101"]
  , Coverage.active .DL02 pinD_15_4 .modeled
      "Cho phép tổ chức, cá nhân căn cứ điều kiện thực tế tổ chức quản trị dữ liệu."
      "Ghi nhận CR-08 chuẩn hóa chữ ngữ cảnh cho chủ thể vận hành." ["T01", "T101"]
  , -- DL03
    Coverage.active .DL03 pinD_25_3 .modeled
      "Đánh giá rủi ro dữ liệu định kỳ/đột xuất đối với chủ quản dữ liệu (D01=MANAGER/BOTH)."
      "Không kiểm tra tần suất hay mẫu báo cáo gửi cơ quan nhà nước." ["T101"]
  , Coverage.active .DL03 pinD_25_4 .modeled
      "Xử lý rủi ro và biện pháp bảo vệ phù hợp theo nhóm dữ liệu đã phân loại (D04=Y)."
      "Không thay thế đánh giá rủi ro riêng của dữ liệu cốt lõi/quan trọng (DL05)." ["T101"]
  , Coverage.active .DL03 pinH_16_2 .modeled
      "Đọc khoản 2 Điều 16 NĐ 165 theo bản sửa đổi tránh lập lặp hồ sơ dữ liệu cá nhân."
      "Không tự tách tập dữ liệu hỗn hợp." ["T26", "T27"]
  , Coverage.active .DL03 pinG_42_3 .modeled
      "Áp dụng sửa đổi tại khoản 3 Điều 42 NĐ 356 khi dữ liệu thuộc cả danh mục và DLCN."
      "Cần pháp chế rà map tách tập tại DL07." ["T26", "T27"]
  , -- DL04
    Coverage.active .DL04 pinD_26_1 .modeled
      "Kiểm tra quy trình tiếp nhận và thử xử lý yêu cầu thu hồi, xóa, hủy (D05=Y)."
      "Không thay thế lịch lưu trữ bắt buộc theo pháp luật chuyên ngành." ["T101"]
  , -- DL05
    Coverage.active .DL05 pinD_13_1b .manualReview
      "Kích hoạt rà soát phạm vi khi dữ liệu chưa phân loại (D02=UNSET) hoặc thuộc danh mục."
      "Chuyển REVIEW; không tự xếp loại dữ liệu." ["T26", "T101"]
  , Coverage.active .DL05 pinD_13_2 .manualReview
      "Rà soát nghĩa vụ riêng nếu dữ liệu thuộc nhóm cốt lõi hoặc quan trọng."
      "Chỉ chuyển rà soát thủ công theo mục danh mục." ["T26", "T27"]
  , Coverage.active .DL05 pinD_25_4 .manualReview
      "Rà soát chế độ đánh giá rủi ro riêng đối với dữ liệu cốt lõi/quan trọng."
      "Không thay thế kết quả thẩm định chuyên môn." ["T26", "T101"]
  , Coverage.active .DL05 pinD_27_3 .manualReview
      "Rà soát nghĩa vụ bảo vệ đặc biệt theo khoản 3 Điều 27 Luật Dữ liệu."
      "Chưa chi tiết hóa biện pháp kỹ thuật từng cấp độ." ["T26", "T27"]
  , Coverage.active .DL05 pinQ_1 .manualReview
      "Rà soát phạm vi áp dụng Quyết định 20/2025/QĐ-TTg khi D02=CORE/IMPORTANT/UNSET."
      "Phụ thuộc đối chiếu thủ công của pháp chế và chủ quản." ["T26", "T101"]
  , Coverage.active .DL05 pinQ_AppI .manualReview
      "Rà soát mục I Phụ lục Quyết định 20 đối với dữ liệu cốt lõi."
      "Không tự xác định mục con cụ thể." ["T26", "T27"]
  , Coverage.active .DL05 pinQ_AppII .manualReview
      "Rà soát mục II Phụ lục Quyết định 20 đối với dữ liệu quan trọng."
      "Không tự xác định mục con cụ thể." ["T26", "T27"]
  , Coverage.active .DL05 pinG_42_3 .manualReview
      "Lưu ý quy tắc giao thoa với pháp luật dữ liệu cá nhân tại khoản 3 Điều 42 NĐ 356."
      "Chuyển DL07 nếu có chuyển dữ liệu cá nhân thuộc danh mục." ["T27"]
  , -- DL06
    Coverage.active .DL06 pinD_23_2 .manualReview
      "Rà soát thủ tục chuyển dữ liệu quan trọng/cốt lõi thuần phi cá nhân (P01=N)."
      "Tách biệt với tập có DLCN (DL07)." ["T26"]
  , Coverage.active .DL06 pinD_23_3 .manualReview
      "Rà soát yêu cầu bảo đảm an ninh, đánh giá trước khi chuyển dữ liệu thuộc danh mục."
      "Không tự kiểm tra điều kiện cấp phép/thẩm định." ["T26"]
  , Coverage.active .DL06 pinH_12_1 .manualReview
      "Rà soát phạm vi áp dụng Điều 12 khoản 1 NĐ 165 cho dữ liệu cốt lõi/quan trọng phi cá nhân."
      "Chuyển rà soát thủ công khi D02∈{CORE,IMPORTANT}, D06=Y, P01=N." ["T26"]
  , Coverage.active .DL06 pinH_12_4 .manualReview
      "Rà soát thành phần hồ sơ (Báo cáo Mẫu số 02 và tài liệu kèm theo khoản 4 Điều 12 NĐ 165)."
      "Không thay thế kiểm tra tính đầy đủ của hồ sơ thực tế." ["T26"]
  , Coverage.active .DL06 pinH_12_5 .manualReview
      "Rà soát trình tự tiền kiểm/thẩm định (10–15 ngày) và văn bản kết quả đạt đối với dữ liệu cốt lõi trước khi chuyển theo khoản 5 Điều 12 NĐ 165."
      "Không tự tính mốc thời gian thẩm định." ["T26"]
  , Coverage.active .DL06 pinH_12_6 .manualReview
      "Nhắc mốc gửi hồ sơ trước 15 ngày đối với dữ liệu quan trọng phi cá nhân."
      "Không tự tính quá hạn do không nhập ngày chuyển." ["T26"]
  , Coverage.active .DL06 pinH_12_8 .manualReview
      "Rà soát các trường hợp điều chỉnh/bổ sung theo khoản 8 Điều 12 NĐ 165."
      "Chuyển pháp chế xác minh." ["T26"]
  , Coverage.active .DL06 pinQ_1 .manualReview
      "Xác nhận mục danh mục Q cho tập dữ liệu phi cá nhân chuyển ra nước ngoài."
      "Xem DL05 trước nếu chưa rõ phân loại." ["T26"]
  , Coverage.active .DL06 pinQ_AppI .manualReview
      "Áp dụng chế độ dữ liệu cốt lõi mục I Phụ lục cho phần thuần phi cá nhân."
      "Chuyển rà soát kết quả đánh giá đạt trước chuyển." ["T26"]
  , Coverage.active .DL06 pinQ_AppII .manualReview
      "Áp dụng chế độ dữ liệu quan trọng mục II Phụ lục cho phần thuần phi cá nhân."
      "Chuyển rà soát hồ sơ và mốc 15 ngày." ["T26"]
  , -- DL07
    Coverage.active .DL07 pinD_23_2 .manualReview
      "Rà soát giao thoa khi dữ liệu vừa là DLCN (P01=Y) vừa thuộc danh mục Q và chuyển ra nước ngoài."
      "Không tự tách tập hỗn hợp; HS02 và XB01 vẫn đánh giá độc lập." ["T27"]
  , Coverage.active .DL07 pinH_16_2 .manualReview
      "Không lập thêm hồ sơ đánh giá tác động chuyển theo NĐ 165 cho phần DLCN thuộc khoản 2 Điều 16."
      "Phải tách riêng phần phi cá nhân nếu tập hỗn hợp." ["T27"]
  , Coverage.active .DL07 pinG_42_3 .manualReview
      "Áp dụng khoản 3 Điều 42 NĐ 356 điều phối giữa Luật 91 và NĐ 165."
      "Cần bản đồ phân tách tập dữ liệu để pháp chế xác minh." ["T27"]
  , Coverage.active .DL07 pinP_20_1 .manualReview
      "Đối chiếu nghĩa vụ lập hồ sơ chuyển DLCN xuyên biên giới tại khoản 1 Điều 20 Luật 91."
      "Đánh giá song song tại XB01." ["T27"]
  , Coverage.active .DL07 pinP_20_2 .manualReview
      "Đối chiếu yêu cầu hồ sơ đánh giá tác động chuyển DLCN tại khoản 2 Điều 20 Luật 91."
      "Không suy ra miễn XB01 từ DL07." ["T27"]
  , Coverage.active .DL07 pinP_21_1 .manualReview
      "Đối chiếu đánh giá tác động xử lý DLCN tại khoản 1 Điều 21 Luật 91."
      "Đánh giá song song tại HS02." ["T27"]
  , Coverage.active .DL07 pinP_21_3 .manualReview
      "Đối chiếu thủ tục gửi hồ sơ xử lý DLCN tại khoản 3 Điều 21 Luật 91."
      "Không tự kiểm tra hạn nộp 60 ngày." ["T27"]
  ]

end Policy.Law.Data
