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

/-! ## P0 · v1.3 -/

def normCN01 : Norm :=
  { id := { code := "NORM_CN01", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .P "Điều 3" (some "khoản 2"),
                    Sources.provision .P "Điều 30" (some "khoản 1")]
    kind := .obligation
    event := "Mục đích và phạm vi xử lý"
    scope := .ref .personal
    exempt := .const false
    review := .const false
    check := Expr.is .P04 .y
    actionCode := "ACT_CN01", evidenceCode := "EV_CN01" }

def critCN01 : Criterion :=
  Criterion.ofPrimaryNorm .CN01 .CN "Mục đích và phạm vi xử lý" normCN01
    (cites := [{ source := .P, pin := "Điều 3 khoản 2, Điều 30 khoản 1" }])
    (owner := "Chủ sản phẩm")
    (action := "Gắn từng trường với mục đích cụ thể. Loại phần không cần khỏi biểu mẫu, nhật ký và đầu vào AI.")
    (evidence := "Bảng trường dữ liệu theo mục đích.")
    (completion := "Mỗi trường dữ liệu có mục đích cụ thể và luồng đã bỏ các trường không cần thiết.")
    (priority := 1)
    (note := "Không thẩm định tính hợp pháp nội dung từng mục đích kinh doanh cụ thể.")

def normCN02 : Norm :=
  { id := { code := "NORM_CN02", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .P "Điều 2" (some "khoản 3"),
                    Sources.provision .G "Điều 4" (some "khoản 1"),
                    Sources.provision .G "Điều 4" (some "khoản 2")]
    kind := .obligation
    event := "Kiểm soát dữ liệu nhạy cảm"
    scope := .ref .sensitive
    exempt := .const false
    review := .const false
    check := Expr.is .P05 .y
    actionCode := "ACT_CN02", evidenceCode := "EV_CN02" }

def critCN02 : Criterion :=
  Criterion.ofPrimaryNorm .CN02 .CN "Kiểm soát dữ liệu nhạy cảm" normCN02
    (cites := [{ source := .P, pin := "Điều 2 khoản 3" },
               { source := .G, pin := "Điều 4 khoản 1–2" }])
    (owner := "An toàn thông tin")
    (action := "Giới hạn người truy cập và ghi nhận biện pháp bảo mật, quy trình xử lý riêng.")
    (evidence := "Ma trận quyền và quy trình xử lý.")
    (completion := "Người có quyền, biện pháp bảo vệ và quy trình cho từng nhóm nhạy cảm đã được kiểm tra.")
    (priority := 1)
    (note := "Chỉ ghi nhận tự khai; không kiểm toán kỹ thuật phân quyền thực tế.")

def normCN03 : Norm :=
  { id := { code := "NORM_CN03", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .P "Điều 4" (some "khoản 1"),
                    Sources.provision .P "Điều 37" (some "khoản 1") (some "điểm e"),
                    Sources.provision .P "Điều 37" (some "khoản 1") (some "điểm 3"),
                    Sources.provision .G "Điều 5" (some "khoản 1")]
    kind := .obligation
    event := "Thực hiện quyền của cá nhân"
    scope := .ref .controller
    exempt := .const false
    review := .const false
    check := Expr.is .P06 .y
    actionCode := "ACT_CN03", evidenceCode := "EV_CN03" }

def critCN03 : Criterion :=
  Criterion.ofPrimaryNorm .CN03 .CN "Thực hiện quyền của cá nhân" normCN03
    (cites := [{ source := .P, pin := "Điều 4 khoản 1, Điều 37 khoản 1 điểm e và khoản 3" },
               { source := .G, pin := "Điều 5 khoản 1" }])
    (owner := "Phụ trách bảo vệ dữ liệu")
    (action := "Công bố cách gửi yêu cầu, phân công xử lý, chuẩn hóa biểu mẫu và thử một yêu cầu giả.")
    (evidence := "Hướng dẫn công khai và kết quả thử.")
    (completion := "Có kênh công bố, người xử lý và kết quả thử một yêu cầu đến bước trả lời.")
    (priority := 2)
    (note := "Chưa đánh giá toàn bộ thời hạn xử lý từng yêu cầu quyền theo Điều 5 NĐ 356.")

def normCN04 : Norm :=
  { id := { code := "NORM_CN04", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .P "Điều 11" (some "khoản 1"),
                    Sources.provision .P "Điều 19" (some "khoản 1"),
                    Sources.provision .P "Điều 19" (some "khoản 2"),
                    Sources.provision .P "Điều 39" (some "khoản 1")]
    kind := .obligation
    event := "Căn cứ trước khi thu thập"
    scope := .ref .collects
    exempt := .const false
    review := Expr.is .P08 .other
    check := Expr.is .P08 .consent
    actionCode := "ACT_CN04", evidenceCode := "EV_CN04" }

def critCN04 : Criterion :=
  Criterion.ofPrimaryNorm .CN04 .CN "Căn cứ trước khi thu thập" normCN04
    (cites := [{ source := .P, pin := "Điều 11 khoản 1, Điều 19 khoản 1–2, Điều 39 khoản 1" }])
    (owner := "Pháp chế")
    (action := "Đối chiếu căn cứ theo từng mục đích. Nếu dựa vào ngoại lệ, xác định đúng điều khoản, lưu lý do và kiểm tra cơ chế giám sát.")
    (evidence := "Bảng mục đích, căn cứ và tài liệu đối chiếu.")
    (completion := "Căn cứ thu thập được xác nhận cho đúng chủ thể, mục đích và thời điểm trước thu thập.")
    (priority := 1)
    (note := "Chỉ kiểm tra căn cứ tự khai. Xét riêng hoạt động đã có đồng ý hoặc thỏa thuận hợp lệ theo chế độ chuyển tiếp.")

def normCN05 : Norm :=
  { id := { code := "NORM_CN05", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .P "Điều 9" (some "khoản 2"),
                    Sources.provision .P "Điều 9" (some "khoản khoản 4") (some "điểm a"),
                    Sources.provision .P "Điều 9" (some "khoản khoản 4") (some "điểm b"),
                    Sources.provision .P "Điều 9" (some "khoản khoản 4") (some "điểm d"),
                    Sources.provision .G "Điều 6" (some "khoản 3")]
    kind := .obligation
    event := "Lựa chọn tự nguyện, đủ thông tin"
    scope := .ref .consent
    exempt := .const false
    review := .const false
    check := Expr.is .P09 .y
    actionCode := "ACT_CN05", evidenceCode := "EV_CN05" }

def critCN05 : Criterion :=
  Criterion.ofPrimaryNorm .CN05 .CN "Lựa chọn tự nguyện, đủ thông tin" normCN05
    (cites := [{ source := .P, pin := "Điều 9 khoản 2, khoản 4 điểm a, b, d" },
               { source := .G, pin := "Điều 6 khoản 3" }])
    (owner := "Thiết kế sản phẩm")
    (action := "Hiển thị đủ thông tin, bỏ lựa chọn mặc định và tách mục đích. Kiểm thử cả đường từ chối.")
    (evidence := "Ảnh giao diện và kịch bản kiểm thử.")
    (completion := "Thử biểu mẫu mới thấy lựa chọn để trống, đủ thông tin, có thể từ chối và tách mục đích.")
    (priority := 1)
    (note := "Không kiểm tra giao diện thực tế; chỉ dẫn tra cứu chế tài V chỉ hiển thị khi S04=LIVE.")

def normCN06 : Norm :=
  { id := { code := "NORM_CN06", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .P "Điều 9" (some "khoản 3"),
                    Sources.provision .G "Điều 6" (some "khoản 1"),
                    Sources.provision .G "Điều 6" (some "khoản 2")]
    kind := .obligation
    event := "Lưu bằng chứng đồng ý"
    scope := .ref .consent
    exempt := .const false
    review := .const false
    check := Expr.is .P10 .y
    actionCode := "ACT_CN06", evidenceCode := "EV_CN06" }

def critCN06 : Criterion :=
  Criterion.ofPrimaryNorm .CN06 .CN "Lưu bằng chứng đồng ý" normCN06
    (cites := [{ source := .P, pin := "Điều 9 khoản 3" },
               { source := .G, pin := "Điều 6 khoản 1–2" }])
    (owner := "Kỹ thuật")
    (action := "Lưu nội dung, người xác nhận, thời điểm và phiên bản theo cách có thể kiểm chứng. Giới hạn truy cập.")
    (evidence := "Bản ghi đồng ý mẫu đã ẩn danh.")
    (completion := "Có thể truy lại đúng người, thời điểm và phiên bản nội dung đã đồng ý trong nguồn nội bộ.")
    (priority := 2)
    (note := "Không tải lên bản ghi mẫu; chỉ dẫn tra cứu chế tài V chỉ hiển thị khi S04=LIVE.")

def normCN07 : Norm :=
  { id := { code := "NORM_CN07", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .G "Điều 6" (some "khoản 4")]
    kind := .obligation
    event := "Thông tin khi xin đồng ý với dữ liệu nhạy cảm"
    scope := .all [.ref .consent, .ref .sensitive]
    exempt := .const false
    review := .const false
    check := Expr.is .P11 .y
    actionCode := "ACT_CN07", evidenceCode := "EV_CN07" }

def critCN07 : Criterion :=
  Criterion.ofPrimaryNorm .CN07 .CN "Thông tin khi xin đồng ý với dữ liệu nhạy cảm" normCN07
    (cites := [{ source := .G, pin := "Điều 6 khoản 4" }])
    (owner := "Chủ sản phẩm")
    (action := "Nêu rõ tính nhạy cảm của dữ liệu khi xin đồng ý và kiểm tra lại giao diện.")
    (evidence := "Phiên bản thông báo.")
    (completion := "Bản thông báo trước lúc đồng ý nhận diện rõ dữ liệu nhạy cảm đang xử lý.")
    (priority := 1)
    (note := "Chỉ áp dụng cho luồng thu thập dựa trên đồng ý và có dữ liệu nhạy cảm.")

def normCN08 : Norm :=
  { id := { code := "NORM_CN08", version := "1.3" }
    subjects := [.processor]
    primaryPins := [Sources.provision .P "Điều 2" (some "khoản 8"),
                    Sources.provision .P "Điều 37" (some "khoản 2") (some "điểm a"),
                    Sources.provision .P "Điều 37" (some "khoản 2") (some "điểm b")]
    kind := .obligation
    event := "Nhận và xử lý dữ liệu theo thỏa thuận"
    scope := .ref .processor
    exempt := .const false
    review := .const false
    check := Expr.is .P12 .y
    actionCode := "ACT_CN08", evidenceCode := "EV_CN08" }

def critCN08 : Criterion :=
  Criterion.ofPrimaryNorm .CN08 .CN "Nhận và xử lý dữ liệu theo thỏa thuận" normCN08
    (cites := [{ source := .P, pin := "Điều 2 khoản 8, Điều 37 khoản 2 điểm a–b" }])
    (owner := "Pháp chế hợp đồng")
    (action := "Đối chiếu ngày thỏa thuận với lần nhận đầu tiên. Làm rõ chỉ dẫn và xử lý sai lệch với bên giao.")
    (evidence := "Hợp đồng và mốc tiếp nhận đầu tiên.")
    (completion := "Có thỏa thuận trước tiếp nhận và luồng thực tế nằm trong phạm vi được giao.")
    (priority := 1)
    (note := "Nếu chủ thể vận hành vừa kiểm soát vừa xử lý, vẫn cần đối chiếu khoản 3 Điều 37. Câu này chỉ xét bên thuần xử lý.")

def normCN09 : Norm :=
  { id := { code := "NORM_CN09", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .P "Điều 2" (some "khoản 7"),
                    Sources.provision .P "Điều 2" (some "khoản 8"),
                    Sources.provision .P "Điều 2" (some "khoản 9"),
                    Sources.provision .P "Điều 2" (some "khoản 10"),
                    Sources.provision .P "Điều 23" (some "khoản 1")]
    kind := .manualReview
    event := "Vai trò bên thứ ba"
    scope := .all [.ref .personal, Expr.is .P02 .third]
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_CN09", evidenceCode := "EV_CN09" }

def critCN09 : Criterion :=
  Criterion.ofPrimaryNorm .CN09 .CN "Vai trò bên thứ ba" normCN09
    (cites := [{ source := .P, pin := "Điều 2 khoản 7–10, Điều 23 khoản 1" }])
    (owner := "Pháp chế")
    (action := "Đối chiếu vai trò theo từng hoạt động và rà riêng căn cứ tham gia, nghĩa vụ liên quan.")
    (evidence := "Sơ đồ các bên và thỏa thuận.")
    (completion := "Có kết luận về vai trò, quyền sử dụng và trách nhiệm đối với từng mục đích của bên nhận.")
    (priority := 2)
    (note := "Vai trò bên thứ ba luôn chuyển rà soát riêng theo quan hệ pháp lý thực tế.")

def normCN10 : Norm :=
  { id := { code := "NORM_CN10", version := "1.3" }
    subjects := [.transferor]
    primaryPins := [Sources.provision .G "Điều 7" (some "khoản 1"),
                    Sources.provision .G "Điều 7" (some "khoản 2"),
                    Sources.provision .P "Điều 17"]
    kind := .obligation
    event := "Bảo vệ dữ liệu nhạy cảm khi chuyển giao"
    deadline := some { triggerEvent := "Chuyển giao dữ liệu nhạy cảm", timingGuide := "Xét độc lập với việc qua biên giới. Trạng thái REVIEW yêu cầu xác định phạm vi trước khi kết luận. Chỉ mã hóa chưa đủ để trả lời Có. Thỏa thuận chuyển giao 7 nội dung tại khoản 1 Điều 7 NĐ 356 cần rà riêng." }
    scope := .all [.ref .sensitive, Expr.inMany .P13 .y [.check]]
    exempt := .const false
    review := Expr.is .P13 .check
    check := Expr.is .P14 .y
    actionCode := "ACT_CN10", evidenceCode := "EV_CN10" }

def critCN10 : Criterion :=
  Criterion.ofPrimaryNorm .CN10 .CN "Bảo vệ dữ liệu nhạy cảm khi chuyển giao" normCN10
    (cites := [{ source := .G, pin := "Điều 7 khoản 1–2" },
               { source := .P, pin := "Điều 17" }])
    (owner := "Pháp chế và an toàn thông tin")
    (action := "Xác định bên giao, bên nhận, nghiệp vụ và phạm vi Điều 7. Nếu thuộc diện, kiểm tra từng nhóm biện pháp trong quá trình chuyển giao.")
    (evidence := "Bảng phân vai, căn cứ chuyển giao và biên bản kiểm tra các nhóm biện pháp.")
    (completion := "Đã chốt phạm vi chuyển giao. Nếu thuộc diện, có bằng chứng kiểm tra bảo mật vật lý, mã hóa, ẩn danh và các biện pháp liên quan.")
    (priority := 1)
    (note := "Xét độc lập với việc qua biên giới. Trạng thái REVIEW yêu cầu xác định phạm vi trước khi kết luận. Chỉ mã hóa chưa đủ để trả lời Có. Thỏa thuận chuyển giao 7 nội dung tại khoản 1 Điều 7 NĐ 356 cần rà riêng.")

def normHS01 : Norm :=
  { id := { code := "NORM_HS01", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .G "Điều 21" (some "khoản 1"),
                    Sources.provision .G "Điều 21" (some "khoản 2"),
                    Sources.provision .G "Điều 21" (some "khoản 3"),
                    Sources.provision .G "Điều 21" (some "khoản 4"),
                    Sources.provision .G "Điều 21" (some "khoản 5"),
                    Sources.provision .G "Điều 21" (some "khoản 6"),
                    Sources.provision .G "Điều 21" (some "khoản 7"),
                    Sources.provision .G "Điều 21" (some "khoản 8"),
                    Sources.provision .G "Điều 21" (some "khoản 9"),
                    Sources.provision .G "Điều 22",
                    Sources.provision .G "Điều 25" (some "khoản 1"),
                    Sources.provision .G "Điều 25" (some "khoản 3"),
                    Sources.provision .M "Điều 46" (some "khoản 1"),
                    Sources.provision .M "Điều 46" (some "khoản 2")]
    kind := .manualReview
    event := "Điều kiện cung cấp dịch vụ xử lý dữ liệu"
    scope := .all [.ref .personal, Expr.is .E02 .y]
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_HS01", evidenceCode := "EV_HS01" }

def critHS01 : Criterion :=
  Criterion.ofPrimaryNorm .HS01 .HS "Điều kiện cung cấp dịch vụ xử lý dữ liệu" normHS01
    (cites := [{ source := .G, pin := "Điều 21 khoản 1–9, Điều 22, Điều 25 khoản 1, 3" },
               { source := .M, pin := "Điều 46 khoản 1–2" }])
    (owner := "Pháp chế")
    (action := "Đối chiếu dịch vụ thực tế với danh mục, điều kiện kinh doanh và thủ tục chứng nhận có liên quan.")
    (evidence := "Mô tả dịch vụ và hồ sơ điều kiện.")
    (completion := "Đã đối chiếu hoạt động thực tế với danh mục và xử lý thủ tục thuộc diện hoặc lưu căn cứ loại trừ.")
    (priority := 1)
    (note := "Không kết luận nghĩa vụ cấp phép từ tên gọi SaaS hoặc việc sử dụng AI. Lưu ý Điều 22 khoản 1 NĐ 356 yêu cầu chủ thể kinh doanh dịch vụ xử lý dữ liệu cá nhân phải là tổ chức, doanh nghiệp thành lập và hoạt động theo pháp luật Việt Nam.")

def normHS02 : Norm :=
  { id := { code := "NORM_HS02", version := "1.3" }
    subjects := [.controller, .controllerProcessor]
    primaryPins := [Sources.provision .P "Điều 21" (some "khoản 1"),
                    Sources.provision .P "Điều 21" (some "khoản 2"),
                    Sources.provision .P "Điều 21" (some "khoản 5"),
                    Sources.provision .G "Điều 19" (some "khoản 1"),
                    Sources.provision .G "Điều 19" (some "khoản 4"),
                    Sources.provision .M "Điều 44" (some "khoản 1"),
                    Sources.provision .P "Điều 38" (some "khoản 2"),
                    Sources.provision .P "Điều 38" (some "khoản 3"),
                    Sources.provision .G "Điều 41" (some "khoản 1"),
                    Sources.provision .G "Điều 41" (some "khoản 2"),
                    Sources.provision .P "Điều 39" (some "khoản 2"),
                    Sources.provision .M "Điều 48",
                    Sources.provision .M "Điều 49" (some "khoản 3"),
                    Sources.provision .G "Điều 19" (some "khoản 2"),
                    { source := .G, documentVersion := Sources.sourceG.number, hVersionNonEmpty := Sources.sourceG.hNumberNonEmpty, appendix := some "Mẫu số 10", effectiveFrom := Sources.sourceG.effectiveDate },
                    { source := .G, documentVersion := Sources.sourceG.number, hVersionNonEmpty := Sources.sourceG.hNumberNonEmpty, appendix := some "Mẫu số 02a", effectiveFrom := Sources.sourceG.effectiveDate }]
    kind := .obligation
    event := "Hồ sơ đánh giá tác động xử lý"
    deadline := some { triggerEvent := "Lần đầu xử lý dữ liệu cá nhân", timingGuide := "Hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 có thể tiếp tục sử dụng theo Điều 39. Hồ sơ tiếp nhận trước 15/11/2026 cần đối chiếu chuyển tiếp theo NĐ 392. Đã gửi chưa chứng minh đúng hạn hay được thẩm định đạt. Với hộ kinh doanh (S03=HOUSEHOLD), được miễn khi không thuộc ba trường hợp loại trừ tại khoản 3 Điều 38. Với cá nhân/nhóm chưa lập pháp nhân (S03=INDIV), chuyển REVIEW để rà phạm vi áp dụng Điều 21, người đứng tên và nhu cầu đăng ký kinh doanh. Khi S04=PRE_BETA, chưa phát sinh mốc 60 ngày cho tới ngày đầu xử lý dữ liệu người dùng thật." }
    scope := .ref .controller
    exempt := .ref .relief
    review := .ref .isIndiv
    check := Expr.inMany .E06 .old [.sent]
    actionCode := "ACT_HS02", evidenceCode := "EV_HS02" }

def critHS02 : Criterion :=
  Criterion.ofPrimaryNorm .HS02 .HS "Hồ sơ đánh giá tác động xử lý" normHS02
    (cites := [{ source := .P, pin := "Điều 21 khoản 1–2, 5" },
               { source := .G, pin := "Điều 19 khoản 1, 4" },
               { source := .M, pin := "Điều 44 khoản 1" },
               { source := .P, pin := "Điều 38 khoản 2–3" },
               { source := .G, pin := "Điều 41 khoản 1–2" },
               { source := .P, pin := "Điều 39 khoản 2" },
               { source := .M, pin := "Điều 48, Điều 49 khoản 3" },
               { source := .G, pin := "Điều 19 khoản 2 và Phụ lục, Mẫu số 10, 02a" }])
    (owner := "Phụ trách bảo vệ dữ liệu")
    (action := "Kiểm tra hồ sơ toàn đơn vị hoặc hộ kinh doanh, lưu sẵn và đối chiếu việc gửi một bản chính tới cơ quan chuyên trách thuộc Bộ Công an trong 60 ngày từ lần đầu xử lý nếu thuộc diện.")
    (evidence := "Mốc đầu, hồ sơ có phạm vi liên quan, tài liệu đính kèm và bằng chứng gửi hoặc tiếp nhận.")
    (completion := "Hồ sơ xử lý bao phủ luồng, có tài liệu kèm và bằng chứng gửi hoặc căn cứ chuyển tiếp. Lưu riêng tình trạng thẩm định.")
    (priority := 1)
    (note := "Hồ sơ theo NĐ 13 được tiếp nhận trước 01/01/2026 có thể tiếp tục sử dụng theo Điều 39. Hồ sơ tiếp nhận trước 15/11/2026 cần đối chiếu chuyển tiếp theo NĐ 392. Đã gửi chưa chứng minh đúng hạn hay được thẩm định đạt. Với hộ kinh doanh (S03=HOUSEHOLD), được miễn khi không thuộc ba trường hợp loại trừ tại khoản 3 Điều 38. Với cá nhân/nhóm chưa lập pháp nhân (S03=INDIV), chuyển REVIEW để rà phạm vi áp dụng Điều 21, người đứng tên và nhu cầu đăng ký kinh doanh. Khi S04=PRE_BETA, chưa phát sinh mốc 60 ngày cho tới ngày đầu xử lý dữ liệu người dùng thật.")

def normHS03 : Norm :=
  { id := { code := "NORM_HS03", version := "1.3" }
    subjects := [.processor]
    primaryPins := [Sources.provision .P "Điều 21" (some "khoản 3"),
                    Sources.provision .P "Điều 21" (some "khoản 5"),
                    Sources.provision .G "Điều 19" (some "khoản 1"),
                    Sources.provision .G "Điều 19" (some "khoản 4"),
                    Sources.provision .M "Điều 44" (some "khoản 1"),
                    Sources.provision .P "Điều 38" (some "khoản 2"),
                    Sources.provision .P "Điều 38" (some "khoản 3"),
                    Sources.provision .G "Điều 41" (some "khoản 1"),
                    Sources.provision .G "Điều 41" (some "khoản 2"),
                    Sources.provision .P "Điều 39" (some "khoản 2"),
                    Sources.provision .M "Điều 48",
                    Sources.provision .M "Điều 49" (some "khoản 3")]
    kind := .manualReview
    event := "Hồ sơ của bên chỉ xử lý theo yêu cầu"
    scope := .ref .processor
    exempt := .ref .relief
    review := .const true
    check := .const false
    actionCode := "ACT_HS03", evidenceCode := "EV_HS03" }

def critHS03 : Criterion :=
  Criterion.ofPrimaryNorm .HS03 .HS "Hồ sơ của bên chỉ xử lý theo yêu cầu" normHS03
    (cites := [{ source := .P, pin := "Điều 21 khoản 3, 5" },
               { source := .G, pin := "Điều 19 khoản 1, 4" },
               { source := .M, pin := "Điều 44 khoản 1" },
               { source := .P, pin := "Điều 38 khoản 2–3" },
               { source := .G, pin := "Điều 41 khoản 1–2" },
               { source := .P, pin := "Điều 39 khoản 2" },
               { source := .M, pin := "Điều 48, Điều 49 khoản 3" }])
    (owner := "Pháp chế hợp đồng")
    (action := "Kiểm tra thỏa thuận về lập, lưu hồ sơ và đối chiếu quy định về việc gửi theo vai trò cụ thể. Không gán tự động thủ tục của bên kiểm soát.")
    (evidence := "Thỏa thuận, hồ sơ và xác nhận trách nhiệm.")
    (completion := "Phân công trách nhiệm trong thỏa thuận đã được đối chiếu với việc bên xử lý thực sự phải lập và giữ.")
    (priority := 1)
    (note := "Chỉ áp dụng cho vai trò thuần xử lý (P02=PROC).")

def normHS04 : Norm :=
  { id := { code := "NORM_HS04", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .P "Điều 33" (some "khoản 2"),
                    Sources.provision .G "Điều 13",
                    Sources.provision .G "Điều 15",
                    Sources.provision .G "Điều 16",
                    Sources.provision .P "Điều 38" (some "khoản 2"),
                    Sources.provision .P "Điều 38" (some "khoản 3"),
                    Sources.provision .G "Điều 41" (some "khoản 1"),
                    Sources.provision .G "Điều 41" (some "khoản 2")]
    kind := .obligation
    event := "Đầu mối bảo vệ dữ liệu cá nhân"
    scope := .ref .personal
    exempt := .ref .relief
    review := .ref .isIndiv
    check := Expr.is .E07 .y
    actionCode := "ACT_HS04", evidenceCode := "EV_HS04" }

def critHS04 : Criterion :=
  Criterion.ofPrimaryNorm .HS04 .HS "Đầu mối bảo vệ dữ liệu cá nhân" normHS04
    (cites := [{ source := .P, pin := "Điều 33 khoản 2" },
               { source := .G, pin := "Điều 13, Điều 15–16" },
               { source := .P, pin := "Điều 38 khoản 2–3" },
               { source := .G, pin := "Điều 41 khoản 1–2" }])
    (owner := "Lãnh đạo doanh nghiệp")
    (action := "Kiểm tra điều kiện năng lực và văn bản chỉ định hoặc hợp đồng thuê dịch vụ.")
    (evidence := "Quyết định hoặc hợp đồng và hồ sơ năng lực.")
    (completion := "Có văn bản giao nhiệm vụ hoặc dịch vụ phù hợp, đủ bằng chứng năng lực và đầu mối hoạt động được.")
    (priority := 2)
    (note := "Hộ kinh doanh được miễn có điều kiện theo khoản 3 Điều 38 giống doanh nghiệp siêu nhỏ. Với cá nhân hoặc nhóm nhỏ chưa lập pháp nhân (S03=INDIV), chuyển REVIEW để đối chiếu phạm vi khoản 2 Điều 33 và tối thiểu phân công rõ một người trong nhóm làm đầu mối bảo vệ dữ liệu.")

def normHS05 : Norm :=
  { id := { code := "NORM_HS05", version := "1.3" }
    subjects := [.controller, .controllerProcessor, .transferor]
    primaryPins := [Sources.provision .P "Điều 22" (some "khoản 1"),
                    Sources.provision .P "Điều 22" (some "khoản 2"),
                    Sources.provision .P "Điều 22" (some "khoản 3"),
                    Sources.provision .P "Điều 39" (some "khoản 2"),
                    Sources.provision .G "Điều 20" (some "khoản 3"),
                    Sources.provision .M "Điều 45",
                    Sources.provision .P "Điều 38" (some "khoản 2"),
                    Sources.provision .P "Điều 38" (some "khoản 3"),
                    Sources.provision .G "Điều 41" (some "khoản 1"),
                    Sources.provision .G "Điều 41" (some "khoản 2")]
    kind := .manualReview
    event := "Cập nhật hồ sơ đã gửi"
    deadline := some { triggerEvent := "Thay đổi hồ sơ đã gửi", timingGuide := "Chỉ rà thay đổi với hồ sơ đã khai. Tách hồ sơ xử lý và hồ sơ chuyển khi kiểm tra thực tế." }
    scope := .all [.ref .anyFile, Expr.is .X07 .y]
    exempt := .ref .relief
    review := .const true
    check := .const false
    actionCode := "ACT_HS05", evidenceCode := "EV_HS05" }

def critHS05 : Criterion :=
  Criterion.ofPrimaryNorm .HS05 .HS "Cập nhật hồ sơ đã gửi" normHS05
    (cites := [{ source := .P, pin := "Điều 22 khoản 1–3, Điều 39 khoản 2" },
               { source := .G, pin := "Điều 20 khoản 3" },
               { source := .M, pin := "Điều 45" },
               { source := .P, pin := "Điều 38 khoản 2–3" },
               { source := .G, pin := "Điều 41 khoản 1–2" }])
    (owner := "Phụ trách bảo vệ dữ liệu")
    (action := "Xem có thuộc diện phải cập nhật không. Nếu có, tách trường hợp cập nhật ngay tại khoản 2 khỏi cập nhật định kỳ 6 tháng khi có thay đổi.")
    (evidence := "Bảng thay đổi, ngày phát sinh và bản cập nhật.")
    (completion := "Đã xác định hồ sơ bị ảnh hưởng, thời điểm cập nhật và bằng chứng hoàn tất bước áp dụng cho từng bộ.")
    (priority := 1)
    (note := "Chỉ rà thay đổi với hồ sơ đã khai. Tách hồ sơ xử lý và hồ sơ chuyển khi kiểm tra thực tế.")

def normCL01 : Norm :=
  { id := { code := "NORM_CL01", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 1"),
                    Sources.provision .G "Điều 12" (some "khoản 4"),
                    Sources.provision .P "Điều 30" (some "khoản 3")]
    kind := .obligation
    event := "Mã hóa khi lưu trên cloud"
    scope := .ref .cloud
    exempt := .const false
    review := .const false
    check := Expr.is .C02 .y
    actionCode := "ACT_CL01", evidenceCode := "EV_CL01" }

def critCL01 : Criterion :=
  Criterion.ofPrimaryNorm .CL01 .CL "Mã hóa khi lưu trên cloud" normCL01
    (cites := [{ source := .G, pin := "Điều 12 khoản 1, 4" },
               { source := .P, pin := "Điều 30 khoản 3" }])
    (owner := "Kỹ thuật hạ tầng")
    (action := "Kiểm tra từng kho chính, bản sao và bản sao lưu. Bật mã hóa cho phần còn thiếu và kiểm tra lại.")
    (evidence := "Cấu hình lưu trữ và sao lưu.")
    (completion := "Đã kiểm tra việc mã hóa của kho chính, bản sao và bản sao lưu có dữ liệu của luồng.")
    (priority := 1)
    (note := "Phân biệt mã hóa kho lưu cloud với mã hóa ổ đĩa thiết bị đầu cuối.")

def normCL02 : Norm :=
  { id := { code := "NORM_CL02", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 1"),
                    Sources.provision .G "Điều 12" (some "khoản 4"),
                    Sources.provision .P "Điều 30" (some "khoản 3")]
    kind := .obligation
    event := "Mã hóa khi truyền trên cloud"
    scope := .ref .cloud
    exempt := .const false
    review := .const false
    check := Expr.is .C03 .y
    actionCode := "ACT_CL02", evidenceCode := "EV_CL02" }

def critCL02 : Criterion :=
  Criterion.ofPrimaryNorm .CL02 .CL "Mã hóa khi truyền trên cloud" normCL02
    (cites := [{ source := .G, pin := "Điều 12 khoản 1, 4" },
               { source := .P, pin := "Điều 30 khoản 3" }])
    (owner := "Kỹ thuật hạ tầng")
    (action := "Kiểm tra mọi kết nối mang dữ liệu cá nhân và xác nhận cơ chế mã hóa khi truyền.")
    (evidence := "Sơ đồ kết nối và cấu hình mã hóa.")
    (completion := "Đã kiểm tra việc mã hóa tại từng chặng truyền dữ liệu đi và về.")
    (priority := 1)
    (note := "Không tự kiểm tra chứng chỉ số hay cấu hình TLS thực tế.")

def normCL03 : Norm :=
  { id := { code := "NORM_CL03", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 1"),
                    Sources.provision .G "Điều 12" (some "khoản 4"),
                    Sources.provision .P "Điều 30" (some "khoản 3")]
    kind := .obligation
    event := "Quyền truy cập cloud"
    scope := .ref .cloud
    exempt := .const false
    review := .const false
    check := Expr.is .C04 .y
    actionCode := "ACT_CL03", evidenceCode := "EV_CL03" }

def critCL03 : Criterion :=
  Criterion.ofPrimaryNorm .CL03 .CL "Quyền truy cập cloud" normCL03
    (cites := [{ source := .G, pin := "Điều 12 khoản 1, 4" },
               { source := .P, pin := "Điều 30 khoản 3" }])
    (owner := "Kỹ thuật hạ tầng")
    (action := "Rà quyền theo công việc, thu hồi quyền thừa và thử truy cập bằng tài khoản mẫu.")
    (evidence := "Bảng quyền và biên bản rà soát.")
    (completion := "Quyền thừa được gỡ và phép thử tài khoản không có quyền bị từ chối.")
    (priority := 1)
    (note := "Không quét cấu hình IAM hoặc RLS tự động; chỉ ghi nhận tự khai.")

def normCL04 : Norm :=
  { id := { code := "NORM_CL04", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 2") (some "điểm b"),
                    Sources.provision .G "Điều 12" (some "khoản 2") (some "điểm c")]
    kind := .obligation
    event := "Vai trò và điều khoản bảo mật cloud"
    scope := .ref .cloudSigner
    exempt := .const false
    review := .const false
    check := Expr.is .C06 .y
    actionCode := "ACT_CL04", evidenceCode := "EV_CL04" }

def critCL04 : Criterion :=
  Criterion.ofPrimaryNorm .CL04 .CL "Vai trò và điều khoản bảo mật cloud" normCL04
    (cites := [{ source := .G, pin := "Điều 12 khoản 2 điểm b–c" }])
    (owner := "Pháp chế và hạ tầng")
    (action := "Lập sơ đồ các bên, ghi trách nhiệm và yêu cầu bảo mật vào thỏa thuận với nhà cung cấp.")
    (evidence := "Sơ đồ luồng và điều khoản hợp đồng.")
    (completion := "Điều khoản có hiệu lực mô tả các bên, luồng, trách nhiệm và yêu cầu bảo mật, kỹ thuật, tổ chức.")
    (priority := 2)
    (note := "Chỉ xét điểm b và c. Xem riêng CL05–CL07 cho điểm a. Chưa đánh giá trọn khoản 2 (các điểm d, đ, e, g) hoặc toàn bộ nghĩa vụ nhà cung cấp tại khoản 3.")

def normCL05 : Norm :=
  { id := { code := "NORM_CL05", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 2") (some "điểm a")]
    kind := .obligation
    event := "Điều khoản chấp hành pháp luật Việt Nam"
    scope := .ref .cloudSigner
    exempt := .const false
    review := .const false
    check := Expr.is .C07 .y
    actionCode := "ACT_CL05", evidenceCode := "EV_CL05" }

def critCL05 : Criterion :=
  Criterion.ofPrimaryNorm .CL05 .CL "Điều khoản chấp hành pháp luật Việt Nam" normCL05
    (cites := [{ source := .G, pin := "Điều 12 khoản 2 điểm a" }])
    (owner := "Pháp chế và mua sắm")
    (action := "Đọc điều khoản hiện hành. Nếu thiếu, đề nghị nhà cung cấp bổ sung nội dung về pháp luật Việt Nam trong hợp đồng hoặc phụ lục có hiệu lực.")
    (evidence := "Điều khoản, phiên bản hợp đồng và phụ lục có hiệu lực.")
    (completion := "Bản hợp đồng hoặc phụ lục có hiệu lực nêu rõ việc chấp hành pháp luật Việt Nam về bảo vệ dữ liệu cá nhân.")
    (priority := 2)
    (note := "Chỉ xét phần chấp hành pháp luật về bảo vệ dữ liệu cá nhân. Đề nghị đã gửi và biện pháp bù chưa chứng minh rằng điều khoản đã được bổ sung.")

def normCL06 : Norm :=
  { id := { code := "NORM_CL06", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 2") (some "điểm a")]
    kind := .obligation
    event := "Cung cấp thông tin đầu mối trong quan hệ cloud"
    scope := .ref .cloudSigner
    exempt := .const false
    review := .const false
    check := Expr.is .C08 .y
    actionCode := "ACT_CL06", evidenceCode := "EV_CL06" }

def critCL06 : Criterion :=
  Criterion.ofPrimaryNorm .CL06 .CL "Cung cấp thông tin đầu mối trong quan hệ cloud" normCL06
    (cites := [{ source := .G, pin := "Điều 12 khoản 2 điểm a" }])
    (owner := "Phụ trách bảo vệ dữ liệu")
    (action := "Xác định thông tin đầu mối cần cung cấp và kiểm tra việc chuyển thông tin cho bên liên quan.")
    (evidence := "Điều khoản hoặc bản ghi cung cấp thông tin đầu mối.")
    (completion := "Có bằng chứng thông tin đúng đầu mối đã được cung cấp tới bên liên quan.")
    (priority := 2)
    (note := "HS04 xét bố trí đầu mối. CL06 xét việc cung cấp thông tin theo điểm a. Không tự suy diễn quan hệ miễn trừ. Với cá nhân hoặc chủ thể miễn HS04, rà việc ghi nhận thông tin liên hệ của người chịu trách nhiệm bảo vệ dữ liệu trong tài khoản/DPA.")

def normCL07 : Norm :=
  { id := { code := "NORM_CL07", version := "1.3" }
    subjects := [.cloudUser]
    primaryPins := [Sources.provision .G "Điều 12" (some "khoản 2") (some "điểm a")]
    kind := .obligation
    event := "Thủ tục liên quan đến hợp đồng cloud"
    scope := .ref .cloudSigner
    exempt := .const false
    review := Expr.is .C09 .check
    check := Expr.is .C09 .done
    actionCode := "ACT_CL07", evidenceCode := "EV_CL07" }

def critCL07 : Criterion :=
  Criterion.ofPrimaryNorm .CL07 .CL "Thủ tục liên quan đến hợp đồng cloud" normCL07
    (cites := [{ source := .G, pin := "Điều 12 khoản 2 điểm a" }])
    (owner := "Pháp chế")
    (action := "Lập danh sách thủ tục liên quan và căn cứ áp dụng, xác minh trạng thái từng thủ tục với đầu mối phụ trách.")
    (evidence := "Bảng thủ tục, căn cứ và chứng từ tương ứng.")
    (completion := "Từng thủ tục được xác định có căn cứ, tình trạng thực hiện và chứng từ tương ứng hoặc có kết luận về phạm vi.")
    (priority := 2)
    (note := "Chỉ ghi nhận lời khai. Cần rà riêng nếu chưa xác định phạm vi. Xem độc lập HS02, HS05 và XB01. Không mặc định phát sinh thủ tục mới chỉ vì ký hợp đồng.")

def normAI01 : Norm :=
  { id := { code := "NORM_AI01", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .P "Điều 30" (some "khoản 1"),
                    Sources.provision .P "Điều 30" (some "khoản 4"),
                    Sources.provision .G "Điều 10" (some "khoản 2")]
    kind := .obligation
    event := "Rủi ro khi AI xử lý dữ liệu cá nhân"
    scope := .ref .personalAI
    exempt := .const false
    review := .const false
    check := Expr.is .A02 .y
    actionCode := "ACT_AI01", evidenceCode := "EV_AI01" }

def critAI01 : Criterion :=
  Criterion.ofPrimaryNorm .AI01 .AI "Rủi ro khi AI xử lý dữ liệu cá nhân" normAI01
    (cites := [{ source := .P, pin := "Điều 30 khoản 1, 4" },
               { source := .G, pin := "Điều 10 khoản 2" }])
    (owner := "Phụ trách AI và dữ liệu")
    (action := "Xem dữ liệu gửi đi, dữ liệu được suy luận và hậu quả với từng nhóm cá nhân. Phân loại rủi ro để chọn cách bảo vệ.")
    (evidence := "Bản phân loại rủi ro xử lý dữ liệu.")
    (completion := "Rủi ro với cá nhân được phân loại theo luồng và gắn với biện pháp bảo vệ đã chọn.")
    (priority := 1)
    (note := "Chỉ xét phân loại rủi ro xử lý dữ liệu cá nhân bằng AI, tách biệt với phân loại hệ thống AI theo Luật 134.")

def normAI02 : Norm :=
  { id := { code := "NORM_AI02", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .G "Điều 10" (some "khoản 3")]
    kind := .obligation
    event := "Thông tin và lựa chọn khi AI xử lý tự động"
    scope := .ref .autoAI
    exempt := .const false
    review := .const false
    check := Expr.is .A04 .y
    actionCode := "ACT_AI02", evidenceCode := "EV_AI02" }

def critAI02 : Criterion :=
  Criterion.ofPrimaryNorm .AI02 .AI "Thông tin và lựa chọn khi AI xử lý tự động" normAI02
    (cites := [{ source := .G, pin := "Điều 10 khoản 3" }])
    (owner := "Chủ sản phẩm")
    (action := "Giải thích nguyên tắc xử lý và ảnh hưởng. Cung cấp rồi thử phương án không tham gia.")
    (evidence := "Thông báo và kết quả thử từ chối.")
    (completion := "Đã kiểm tra thông báo, giải thích ảnh hưởng và khả năng từ chối tham gia trong thực tế.")
    (priority := 1)
    (note := "Không thẩm định chất lượng nội dung giải thích thuật toán thực tế.")

def normAI08 : Norm :=
  { id := { code := "NORM_AI08", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .G "Điều 10" (some "khoản 5") (some "điểm đ")]
    kind := .obligation
    event := "Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân"
    deadline := some { triggerEvent := "Đến kỳ đánh giá hằng năm", timingGuide := "Chu kỳ một năm một lần. Khi đang chuẩn bị mở beta (S04=PRE_BETA) hoặc chưa đến kỳ đầu thì đặt lịch kiểm tra từ ngày mở beta/vận hành. Nếu vướng phạm vi thì xác minh riêng. Không tự kết luận trễ hạn hoặc miễn. Đã đánh giá không đồng nghĩa mọi vấn đề đã được khắc phục." }
    scope := .ref .personalAI
    exempt := .const false
    review := .any [.ref .preBeta, Expr.inMany .A13 .first [.check]]
    check := .all [.ref .liveStage, Expr.is .A14 .y]
    actionCode := "ACT_AI08", evidenceCode := "EV_AI08" }

def critAI08 : Criterion :=
  Criterion.ofPrimaryNorm .AI08 .AI "Đánh giá tuân thủ hằng năm khi AI xử lý dữ liệu cá nhân" normAI08
    (cites := [{ source := .G, pin := "Điều 10 khoản 5 điểm đ" }])
    (owner := "Phụ trách bảo vệ dữ liệu và AI")
    (action := "Đối chiếu phạm vi, kỳ áp dụng và hoạt động được đánh giá. Nếu đến kỳ, thực hiện đánh giá, ghi nhận kết quả và theo dõi việc khắc phục.")
    (evidence := "Biên bản hoặc kết quả đánh giá có kỳ, phạm vi và đầu mối.")
    (completion := "Với kỳ phải thực hiện, có kết quả đánh giá bao phủ luồng và ghi nhận việc cần khắc phục. Lịch hẹn riêng chưa đủ.")
    (priority := 2)
    (note := "Chu kỳ một năm một lần. Khi đang chuẩn bị mở beta (S04=PRE_BETA) hoặc chưa đến kỳ đầu thì đặt lịch kiểm tra từ ngày mở beta/vận hành. Nếu vướng phạm vi thì xác minh riêng. Không tự kết luận trễ hạn hoặc miễn. Đã đánh giá không đồng nghĩa mọi vấn đề đã được khắc phục.")

end Policy.Law.Personal
