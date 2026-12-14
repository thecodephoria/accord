/-
  Personal Data Protection rules — DEV02 starts with cross-border personal data
  transfer impact assessment criterion XB01 (Law 91/2025/QH15 [P] Art. 20 & 39;
  Decree 356/2025/ND-CP [G] Art. 17–18; Decree 392/2026/ND-CP [M] Art. 43, 48, 49.3;
  sanction lookup guide under Decree 330/2026/ND-CP [V] Art. 56).
-/
import Model
import Sources
import Decide

namespace Policy.Law.Personal

open Policy
open Policy.Decide

/-! ## Atomic Legal Pins for XB01 -/

def pinP_20_1a : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 1", point := some "điểm a"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_1b : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 1", point := some "điểm b"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_1c : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 1", point := some "điểm c"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_2 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_3 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_6a : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 6", point := some "điểm a"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_6b : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 6", point := some "điểm b"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_6c : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 6", point := some "điểm c"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_20_6d : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 20", clause := some "khoản 6", point := some "điểm d"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinP_39_2 : Pin :=
  { source := .P, documentVersion := "91/2025/QH15"
  , article := some "Điều 39", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinG_17_1 : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 17", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinG_17_3 : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 17", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinG_18_2_M09 : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 18", clause := some "khoản 2", appendix := some "Mẫu số 09"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinG_18_2_M01a : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 18", clause := some "khoản 2", appendix := some "Mẫu số 01a"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinG_18_4 : Pin :=
  { source := .G, documentVersion := "356/2025/NĐ-CP"
  , article := some "Điều 18", clause := some "khoản 4"
  , effectiveFrom := { year := 2026, month := 1, day := 1 } }

def pinM_43_1 : Pin :=
  { source := .M, documentVersion := "392/2026/NĐ-CP"
  , article := some "Điều 43", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 11, day := 15 } }

def pinM_48 : Pin :=
  { source := .M, documentVersion := "392/2026/NĐ-CP"
  , article := some "Điều 48"
  , effectiveFrom := { year := 2026, month := 11, day := 15 } }

def pinM_49_3 : Pin :=
  { source := .M, documentVersion := "392/2026/NĐ-CP"
  , article := some "Điều 49", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 11, day := 15 } }

def pinV_56_1a : Pin :=
  { source := .V, documentVersion := "330/2026/NĐ-CP"
  , article := some "Điều 56", clause := some "khoản 1", point := some "điểm a"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinV_56_1b : Pin :=
  { source := .V, documentVersion := "330/2026/NĐ-CP"
  , article := some "Điều 56", clause := some "khoản 1", point := some "điểm b"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinV_56_1dd : Pin :=
  { source := .V, documentVersion := "330/2026/NĐ-CP"
  , article := some "Điều 56", clause := some "khoản 1", point := some "điểm đ"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

/-! ## Decomposed Cross-Border Conditions per SPEC Section 5 ("Ví dụ làm trước cho XB01") -/

/-- P Art. 20.1(a): storage location abroad or foreign-provider cloud zone. -/
def xbPathStorage : Expr := Expr.inMany .X01 .abroad [.fzone]

/-- P Art. 20.1(b): transfer/disclosure to a recipient outside Vietnam. -/
def xbPathRecipient : Expr := Expr.is .X02 .y

/-- P Art. 20.1(c): processing on a platform outside Vietnam. -/
def xbPathPlatform : Expr := Expr.is .X03 .y

/-- Expanded cross-border trigger equivalent to `catalogPredDef .xBorder`. -/
def xbScopeExpanded : Expr :=
  .all [.ref .personal, .any [xbPathStorage, xbPathRecipient, xbPathPlatform]]

theorem xbScopeExpanded_eq_pred : xbScopeExpanded = catalogPredDef .xBorder := rfl

/-! ## Modeled Norms for XB01 (Obligation, Manual Review, Sanction Guide Separated) -/

def normIdXB01Dossier : NormId := { code := "NORM_XB01_DOSSIER", version := "1.3" }
def normIdXB01OtherEx : NormId := { code := "NORM_XB01_OTHER_EXCEPTION", version := "1.3" }
def normIdXB01Sanction : NormId := { code := "NORM_XB01_SANCTION_V", version := "1.3" }

def normXB01Dossier : Norm :=
  { id := normIdXB01Dossier
  , subjects := [.transferor, .controller, .processor, .controllerProcessor]
  , primaryPins :=
      [ pinP_20_1a, pinP_20_1b, pinP_20_1c, pinP_20_2, pinP_20_3, pinP_20_6b
      , pinP_39_2, pinG_17_1, pinG_17_3, pinG_18_2_M09, pinG_18_2_M01a, pinG_18_4
      , pinM_43_1, pinM_48, pinM_49_3 ]
  , kind := .obligation
  , event := "Chuyển dữ liệu cá nhân xuyên biên giới theo một trong ba đường tại Điều 20 khoản 1 Luật 91"
  , deadline := some
      { triggerEvent := "Ngày đầu tiên chuyển dữ liệu cá nhân ra nước ngoài"
      , timingGuide := "Lập, giữ sẵn và gửi 01 bản chính hồ sơ trong 60 ngày từ ngày đầu chuyển tới cơ quan chuyên trách thuộc Bộ Công an. Không tự tính trễ hạn khi không có ngày; ở giai đoạn PRE_BETA chưa phát sinh mốc 60 ngày cho tới ngày đầu chuyển dữ liệu người dùng thật." }
  , scope := .ref .xBorder
  , exempt := .ref .employeeOnly
  , review := .ref .otherException
  , check := Expr.inMany .X06 .old [.sent]
  , actionCode := "ACT_XB01_FILE_DOSSIER"
  , evidenceCode := "EV_XB01_DOSSIER_RECEIPT" }

/-- Review-only norm for special exceptions outside `employeeOnly` (SPEC §4: `review=true, check=false`). -/
def normXB01OtherException : Norm :=
  { id := normIdXB01OtherEx
  , subjects := [.transferor, .controller, .processor]
  , primaryPins := [pinP_20_6a, pinP_20_6c, pinP_20_6d, pinG_17_3]
  , kind := .manualReview
  , event := "Rà soát ngoại lệ đặc thù khác ngoài lưu dữ liệu người lao động trên cloud của tổ chức"
  , scope := .all [.ref .xBorder, .not (.ref .employeeOnly), .ref .otherException]
  , exempt := .const false
  , review := .const true
  , check := .const false
  , actionCode := "ACT_XB01_REVIEW_EXCEPTION"
  , evidenceCode := "EV_XB01_EXCEPTION_MEMO" }

def normXB01Sanction : Norm :=
  { id := normIdXB01Sanction
  , subjects := [.transferor]
  , primaryPins := [pinV_56_1a, pinV_56_1b, pinV_56_1dd]
  , kind := .sanctionGuide
  , event := "Chỉ dẫn tra cứu chế tài NĐ 330/2026/NĐ-CP khi XB01=GAP và S04=LIVE"
  , scope := .all [.ref .xBorder, .ref .liveStage]
  , exempt := .ref .employeeOnly
  , review := .ref .otherException
  , check := Expr.inMany .X06 .old [.sent]
  , actionCode := "ACT_REF_SANCTION_V56"
  , evidenceCode := "EV_SANCTION_LEGAL_CHECK" }

def norms : List Norm :=
  [normXB01Dossier, normXB01OtherException, normXB01Sanction]

/-! ## Normative Relations for XB01 -/

def relM43AmendsG18 : Relation :=
  { id := "REL_M43_1_AMENDS_G18"
  , kind := .amends
  , fromPin := pinM_43_1
  , target := .pin pinG_18_4
  , approvedScope := "Thủ tục tiếp nhận và xử lý hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới từ 15/11/2026."
  , note := "Điều 43 khoản 1 NĐ 392/2026/NĐ-CP sửa đổi thủ tục tại NĐ 356/2025/NĐ-CP." }

def relP39Transition : Relation :=
  { id := "REL_P39_2_TRANSITION_ND13"
  , kind := .transition
  , fromPin := pinP_39_2
  , target := .norm normIdXB01Dossier
  , approvedScope := "Hồ sơ theo NĐ 13/2023 đã được tiếp nhận trước 01/01/2026 và bao phủ đúng hoạt động (X06=OLD)."
  , note := "Chỉ dẫn chuyển tiếp riêng; không tự kết luận đúng hạn hoặc thẩm định đạt." }

def relM48Transition : Relation :=
  { id := "REL_M48_TRANSITION_ND392"
  , kind := .transition
  , fromPin := pinM_48
  , target := .norm normIdXB01Dossier
  , approvedScope := "Quy định hiệu lực thi hành từ 15/11/2026 làm mốc phân tách hồ sơ tiếp nhận trước và từ ngày NĐ 392 có hiệu lực."
  , note := "Đọc kết hợp với khoản 3 Điều 49 NĐ 392/2026/NĐ-CP." }

def relM49Transition : Relation :=
  { id := "REL_M49_3_TRANSITION_ND392"
  , kind := .transition
  , fromPin := pinM_49_3
  , target := .norm normIdXB01Dossier
  , approvedScope := "Tách hồ sơ đã tiếp nhận trước ngày 15/11/2026 khỏi hồ sơ gửi theo cơ chế NĐ 392."
  , note := "Đọc cùng Điều 48 NĐ 392/2026/NĐ-CP." }

def relEmployeeOnlyOrgBound : Relation :=
  { id := "REL_P20_6B_ORG_ONLY"
  , kind := .limitsException
  , fromPin := pinP_20_6b
  , target := .norm normIdXB01Dossier
  , approvedScope := "Ngoại lệ lưu dữ liệu người lao động trên cloud (employeeOnly) chỉ kích hoạt tự động khi S03=ORG; hộ kinh doanh và cá nhân không tự động hưởng và không được miễn Điều 20 qua Điều 38 (relief)."
  , note := "Điểm b khoản 6 Điều 20 Luật 91 dùng chủ thể 'Cơ quan, tổ chức'; hộ kinh doanh đối chiếu qua X05=Y để chuyển REVIEW." }

def relations : List Relation :=
  [relM43AmendsG18, relP39Transition, relM48Transition, relM49Transition, relEmployeeOnlyOrgBound]

/-! ## Output Criterion XB01 (Derived Directly from Primary Norm) -/

def critXB01 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .XB01)
    (topic := .XB)
    (title := "Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân xuyên biên giới")
    (primary := normXB01Dossier)
    (extraNorms := [normIdXB01OtherEx])
    (cites :=
      [ { source := .P, pin := "Điều 20 khoản 1 điểm a–c, khoản 2–3, khoản 6 điểm a–d" }
      , { source := .G, pin := "Điều 17 khoản 1, 3, Điều 18 khoản 4" }
      , { source := .M, pin := "Điều 43 khoản 1" }
      , { source := .P, pin := "Điều 39 khoản 2" }
      , { source := .M, pin := "Điều 48, Điều 49 khoản 3" }
      , { source := .G, pin := "Điều 18 khoản 2 và Phụ lục, Mẫu số 09, 01a" } ])
    (owner := "Phụ trách bảo vệ dữ liệu")
    (action := "Xác định bên chuyển và ngày đầu tiên chuyển. Nếu thuộc diện, lập, giữ sẵn và kiểm tra việc gửi một bản chính trong 60 ngày từ ngày đầu chuyển tới cơ quan chuyên trách thuộc Bộ Công an.")
    (evidence := "Mốc đầu, hồ sơ có phạm vi liên quan, tài liệu đính kèm và bằng chứng gửi hoặc tiếp nhận.")
    (completion := "Hồ sơ chuyển khớp bên nhận, luồng và ngày chuyển đầu, có tài liệu kèm và bằng chứng gửi hoặc căn cứ chuyển tiếp. Ghi riêng kết quả thẩm định.")
    (priority := 1)
    (note := "Hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 có thể tiếp tục sử dụng theo Điều 39. Hồ sơ tiếp nhận trước 15/11/2026 cần đối chiếu chuyển tiếp theo NĐ 392. Đã gửi chưa chứng minh đúng hạn hay được thẩm định đạt. Ngoại lệ lưu trên cloud (employeeOnly) chỉ bật tự động cho cơ quan, tổ chức (S03=ORG) đối với dữ liệu người lao động của chính đơn vị trong luồng đang xét. Doanh nghiệp nhỏ, siêu nhỏ, hộ kinh doanh và cá nhân không được miễn hồ sơ chuyển theo Điều 38. Khi S04=PRE_BETA, chưa phát sinh mốc 60 ngày cho tới ngày đầu chuyển dữ liệu người dùng thật.")

def criteria : List Criterion := [critXB01]

/-! ## Atomic Coverage Records (One Record per Atomic Pin, Approval Kept `pending`) -/

def coverages : List Coverage :=
  [ Coverage.active .XB01 pinP_20_1a .modeled
      "Đường chuyển 1: lưu trữ DLCN tại địa điểm ngoài lãnh thổ Việt Nam hoặc vùng cloud nước ngoài (X01)."
      "Không tự xác định ngày chuyển đầu tiên." ["T01", "T12", "T101"]
  , Coverage.active .XB01 pinP_20_1b .modeled
      "Đường chuyển 2: chuyển giao DLCN cho tổ chức, cá nhân ở nước ngoài (X02)."
      "Không kiểm tra tư cách pháp lý cụ thể của bên nhận." ["T01", "T20"]
  , Coverage.active .XB01 pinP_20_1c .modeled
      "Đường chuyển 3: sử dụng nền tảng ngoài lãnh thổ Việt Nam để xử lý DLCN (X03)."
      "Không tự xác định vị trí vật lý máy chủ ngoài câu trả lời X03." ["T01", "T101"]
  , Coverage.active .XB01 pinP_20_2 .modeled
      "Nghĩa vụ lập hồ sơ ĐGTĐ chuyển DLCN xuyên biên giới và gửi 01 bản chính cho cơ quan chuyên trách trong 60 ngày từ ngày đầu tiên chuyển (X06=SENT/MISSING)."
      "Không tính trễ hạn 60 ngày và không kiểm tra nội dung bên trong hồ sơ; ở PRE_BETA chưa phát sinh mốc 60 ngày." ["T01", "T20", "T101", "T103"]
  , Coverage.active .XB01 pinP_20_3 .modeled
      "Lập hồ sơ ĐGTĐ 01 lần cho suốt thời gian hoạt động và cập nhật theo Điều 22 (phối hợp HS05)."
      "Không tự kiểm tra lịch sử cập nhật định kỳ hoặc khi thay đổi nội dung hồ sơ." ["T01", "T101"]
  , Coverage.active .XB01 pinP_20_6a .manualReview
      "Trường hợp đặc thù điểm a khoản 6 Điều 20 chuyển rà soát qua X05=Y."
      "Không tự xác định thuộc diện miễn; chuyển REVIEW." ["T119"]
  , Coverage.active .XB01 pinP_20_6b .modeled
      "Ngoại lệ lưu DLCN người lao động trên cloud chỉ bật cho S03=ORG ∧ C01=Y ∧ X04=Y."
      "Hộ kinh doanh đối chiếu qua X05=Y; cá nhân không tự miễn." ["T19", "T103", "T119"]
  , Coverage.active .XB01 pinP_20_6c .manualReview
      "Trường hợp đặc thù điểm c khoản 6 Điều 20 chuyển rà soát qua X05=Y."
      "Không tự kết luận ngoại lệ hợp đồng/ủy quyền." ["T119"]
  , Coverage.active .XB01 pinP_20_6d .manualReview
      "Trường hợp đặc thù điểm d khoản 6 Điều 20 chuyển rà soát qua X05=Y."
      "Không tự kết luận điều kiện áp dụng ngoại lệ." ["T119"]
  , Coverage.active .XB01 pinP_39_2 .modeled
      "Chuyển tiếp hồ sơ lập theo NĐ 13/2023 đã được tiếp nhận trước 01/01/2026 qua X06=OLD."
      "Không tự kiểm tra ngày tiếp nhận hoặc phạm vi bao phủ thực tế." ["T23"]
  , Coverage.active .XB01 pinG_17_1 .modeled
      "Mở rộng phạm vi chuyển DLCN xuyên biên giới đối với dịch vụ điện toán đám mây của nhà cung cấp ở nước ngoài (X01=FZONE, kể cả vùng máy chủ đặt tại VN, và V4)."
      "Không tự xác định tư cách pháp lý nhà cung cấp cloud ngoài tự khai X01/C01." ["T01", "T20", "T49"]
  , Coverage.active .XB01 pinG_17_3 .manualReview
      "Chi tiết bổ sung đối với trường hợp ngoại lệ tại khoản 3 Điều 17 NĐ 356."
      "Không tự đánh giá điều kiện thực chất của ngoại lệ." ["T119"]
  , Coverage.active .XB01 pinG_18_2_M09 .modeled
      "Dẫn chiếu Mẫu số 09 Phụ lục NĐ 356 khi lập mới hồ sơ chuyển DLCN."
      "Chỉ hiển thị hướng dẫn mẫu sau khi đánh giá." ["T01", "T101"]
  , Coverage.active .XB01 pinG_18_2_M01a .modeled
      "Dẫn chiếu Mẫu số 01a (cơ chế thông báo/tiếp nhận) tại Phụ lục NĐ 356."
      "Không kiểm tra kết quả thẩm định hồ sơ." ["T01", "T101"]
  , Coverage.active .XB01 pinG_18_4 .modeled
      "Thủ tục tiếp nhận hồ sơ tại khoản 4 Điều 18 NĐ 356 (đọc cùng sửa đổi M)."
      "Ghi nhận LAW01-F01 về phạm vi hướng dẫn sửa đổi." ["T01", "T20"]
  , Coverage.active .XB01 pinM_43_1 .modeled
      "Sửa đổi thủ tục tiếp nhận hồ sơ chuyển DLCN xuyên biên giới tại NĐ 392."
      "Chỉ mô hình hóa trạng thái gửi (SENT/MISSING)." ["T01", "T20"]
  , Coverage.active .XB01 pinM_48 .modeled
      "Mốc hiệu lực 15/11/2026 của NĐ 392 phân tách hồ sơ cũ/mới."
      "Không tự tính hạn theo đồng hồ thiết bị." ["T20"]
  , Coverage.active .XB01 pinM_49_3 .modeled
      "Quy định chuyển tiếp hồ sơ đã tiếp nhận trước 15/11/2026."
      "Cần đối chiếu thủ công hồ sơ tiếp nhận trước 15/11/2026." ["T20"]
  , Coverage.active .XB01 pinV_56_1a .modeled
      "Chỉ dẫn tra cứu chế tài hành vi không lập hồ sơ chuyển DLCN (XB01=GAP ∧ S04=LIVE)."
      "Không xác định vi phạm; tắt khi PRE_BETA/U." ["T01", "T101", "T102", "T103"]
  , Coverage.active .XB01 pinV_56_1b .modeled
      "Chỉ dẫn tra cứu chế tài hành vi không nộp bản chính trong 60 ngày (XB01=GAP ∧ S04=LIVE)."
      "Không tính trễ hạn 60 ngày." ["T01", "T102", "T103"]
  , Coverage.active .XB01 pinV_56_1dd .modeled
      "Chỉ dẫn tra cứu chế tài hành vi không duy trì hồ sơ sẵn sàng kiểm tra (XB01=GAP ∧ S04=LIVE)."
      "Tắt hoàn toàn khi S04=PRE_BETA." ["T01", "T101", "T102"]
  ]

end Policy.Law.Personal
