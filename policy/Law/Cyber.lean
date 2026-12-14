/-
  Cybersecurity rules — DEV02 starts with domestic data localization criterion
  AN03 (Law 116/2025/QH15 [N] Art. 25.3 & 41.7; Decree 333/2026/ND-CP [K] Art. 19–20).
-/
import Model
import Sources
import Decide

namespace Policy.Law.Cyber

open Policy
open Policy.Decide

/-! ## Atomic Legal Pins for AN03 -/

def pinN_25_3 : Pin :=
  { source := .N, documentVersion := "116/2025/QH15"
  , article := some "Điều 25", clause := some "khoản 3"
  , effectiveFrom := { year := 2026, month := 7, day := 1 } }

def pinN_41_7 : Pin :=
  { source := .N, documentVersion := "116/2025/QH15"
  , article := some "Điều 41", clause := some "khoản 7"
  , effectiveFrom := { year := 2026, month := 7, day := 1 } }

def pinK_19_1 : Pin :=
  { source := .K, documentVersion := "333/2026/NĐ-CP"
  , article := some "Điều 19", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinK_19_2 : Pin :=
  { source := .K, documentVersion := "333/2026/NĐ-CP"
  , article := some "Điều 19", clause := some "khoản 2"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinK_19_4 : Pin :=
  { source := .K, documentVersion := "333/2026/NĐ-CP"
  , article := some "Điều 19", clause := some "khoản 4"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinK_19_5 : Pin :=
  { source := .K, documentVersion := "333/2026/NĐ-CP"
  , article := some "Điều 19", clause := some "khoản 5"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

def pinK_20_1 : Pin :=
  { source := .K, documentVersion := "333/2026/NĐ-CP"
  , article := some "Điều 20", clause := some "khoản 1"
  , effectiveFrom := { year := 2026, month := 8, day := 19 } }

/-! ## Modeled Norm & Relations for AN03 -/

def normIdAN03 : NormId := { code := "NORM_AN03_LOCAL_STORAGE", version := "1.3" }

def normAN03 : Norm :=
  { id := normIdAN03
  , subjects := [.cyberServiceProvider]
  , primaryPins := [pinN_25_3, pinN_41_7, pinK_19_1, pinK_19_2, pinK_19_4, pinK_19_5, pinK_20_1]
  , kind := .obligation
  , event := "Doanh nghiệp cung cấp dịch vụ trên không gian mạng tại Việt Nam (S03=ORG, N01=Y) có xử lý dữ liệu thuộc diện lưu trong nước (N04=ALL hoặc PART)"
  , deadline := some
      { triggerEvent := "Phát sinh yêu cầu lưu trữ dữ liệu tại Việt Nam theo Điều 19–20 NĐ 333"
      , timingGuide := "Mốc tối thiểu 24 tháng tại khoản 1 Điều 20 NĐ 333 gắn với yêu cầu lưu trữ cụ thể; công cụ chỉ kiểm tra vị trí lưu và khả năng truy xuất tại Việt Nam, không tự tính thời hạn." }
  , scope := .ref .localData
  , exempt := .const false
  , review := .const false
  , check := Expr.is .N05 .y
  , actionCode := "ACT_AN03_VERIFY_VN_STORAGE"
  , evidenceCode := "EV_AN03_STORAGE_MAP" }

def norms : List Norm := [normAN03]

def relKDetailsN25 : Relation :=
  { id := "REL_K19_20_DETAILS_N25_3"
  , kind := .crossRef
  , fromPin := pinK_19_1
  , target := .pin pinN_25_3
  , approvedScope := "Quy định chi tiết loại dữ liệu phải lưu trong nước, thời điểm có yêu cầu và mốc lưu trữ tối thiểu 24 tháng đối với doanh nghiệp cung cấp dịch vụ trên không gian mạng."
  , note := "Độc lập hoàn toàn với nghĩa vụ hồ sơ chuyển dữ liệu cá nhân xuyên biên giới XB01: lưu trong nước đạt AN03=OK không xóa nghĩa vụ XB01=GAP khi vẫn chuyển dữ liệu cá nhân ra nước ngoài." }

def relations : List Relation := [relKDetailsN25]

/-! ## Output Criterion AN03 (Derived Directly from Primary Norm) -/

def critAN03 : Criterion :=
  Criterion.ofPrimaryNorm
    (id := .AN03)
    (topic := .AN)
    (title := "Nơi lưu dữ liệu người dùng tại Việt Nam")
    (primary := normAN03)
    (cites :=
      [ { source := .N, pin := "Điều 25 khoản 3, Điều 41 khoản 7" }
      , { source := .K, pin := "Điều 19 khoản 1–2, 4–5, Điều 20 khoản 1" } ])
    (owner := "Kỹ thuật hạ tầng và pháp chế")
    (action := "Đối chiếu từng loại dữ liệu phải lưu với vị trí lưu tại Việt Nam và khả năng truy xuất. Rà yêu cầu cụ thể và thời hạn riêng.")
    (evidence := "Bảng vị trí lưu theo loại và kiểm tra truy xuất.")
    (completion := "Đã xác minh vị trí lưu tại Việt Nam cho từng loại thuộc diện của dịch vụ.")
    (priority := 1)
    (note := "Mốc tối thiểu 24 tháng ở khoản 1 Điều 20 gắn với quy định về yêu cầu lưu trữ. Công cụ chỉ xét vị trí và khả năng truy xuất, không tính thời hạn hay kết luận cấm dùng cloud ngoài nước.")

def criteria : List Criterion := [critAN03]

/-! ## Atomic Coverage Records (One Record per Atomic Pin, Approval Kept `pending`) -/

def coverages : List Coverage :=
  [ Coverage.active .AN03 pinN_25_3 .modeled
      "Chỉ kích hoạt với doanh nghiệp (S03=ORG) cung cấp dịch vụ trên không gian mạng tại Việt Nam (N01=Y) có dữ liệu thuộc diện lưu trong nước (N04=ALL/PART)."
      "Cá nhân/hộ kinh doanh trả AN03=NA (chuyển rà riêng ở AN07)." ["T01", "T101", "T103"]
  , Coverage.active .AN03 pinN_41_7 .modeled
      "Nghĩa vụ tuân thủ lưu trữ dữ liệu theo quy định của doanh nghiệp cung cấp dịch vụ trên không gian mạng."
      "Độc lập hoàn toàn với nghĩa vụ hồ sơ chuyển XB01." ["T01", "T103"]
  , Coverage.active .AN03 pinK_19_1 .modeled
      "Xác định danh mục dữ liệu phải lưu tại Việt Nam đối với doanh nghiệp trong nước (N04)."
      "Không áp cho chế độ doanh nghiệp nước ngoài tại khoản 3, 6." ["T01"]
  , Coverage.active .AN03 pinK_19_2 .modeled
      "Lưu trữ trực tiếp tại Việt Nam cho các nhóm dữ liệu thuộc diện (N05=Y)."
      "Không tự kiểm tra công bố thông tin khi thu thập thêm loại dữ liệu mới." ["T01"]
  , Coverage.active .AN03 pinK_19_4 .modeled
      "Phối hợp xác nhận danh mục khi chỉ xử lý một phần (N04=PART; chi tiết tại AN04)."
      "Chưa kiểm tra thông báo công khai khi bổ sung loại dữ liệu mới (LAW01-F03)." ["T01"]
  , Coverage.active .AN03 pinK_19_5 .modeled
      "Bảo đảm vị trí lưu tại Việt Nam và khả năng truy xuất kịp thời; không cấm dùng thêm cloud ngoài nước."
      "Chưa kiểm toán tiêu chuẩn/quy chuẩn kỹ thuật quốc gia về an toàn thông tin (LAW01-F03)." ["T01"]
  , Coverage.active .AN03 pinK_20_1 .modeled
      "Chỉ dẫn mốc lưu trữ tối thiểu 24 tháng gắn với yêu cầu lưu trữ cụ thể."
      "Không tự tính thời hạn 24 tháng trong công cụ." ["T01"]
  ]

end Policy.Law.Cyber
