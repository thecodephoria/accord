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

/-! ## P0 · v1.3 -/

def normSC01 : Norm :=
  { id := { code := "NORM_SC01", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .N "Điều 40" (some "khoản 1") (some "điểm c"),
                    Sources.provision .N "Điều 41" (some "khoản 3"),
                    Sources.provision .P "Điều 23" (some "khoản 1"),
                    Sources.provision .P "Điều 23" (some "khoản 2"),
                    Sources.provision .P "Điều 23" (some "khoản 3"),
                    Sources.provision .P "Điều 23" (some "khoản 4"),
                    Sources.provision .G "Điều 28" (some "khoản 1"),
                    Sources.provision .G "Điều 29" (some "khoản 1")]
    kind := .manualReview
    event := "Sự cố cần xử lý ngay"
    deadline := some { triggerEvent := "Phát hiện sự cố", timingGuide := "Nhà cung cấp thuộc Điều 41 phải ứng cứu và báo cáo ngay khi có sự cố an ninh mạng. Bên xử lý khi phát hiện vi phạm dữ liệu cá nhân phải báo kịp thời cho bên kiểm soát hoặc bên kiểm soát và xử lý. Mốc tối đa 72 giờ từ khi phát hiện chỉ gắn với chủ thể và điều kiện tại khoản 1 Điều 23. Xét riêng khoản 3. Không chờ hết thời hạn." }
    scope := Expr.is .S02 .y
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_SC01", evidenceCode := "EV_SC01" }

def critSC01 : Criterion :=
  Criterion.ofPrimaryNorm .SC01 .SC "Sự cố cần xử lý ngay" normSC01
    (cites := [{ source := .N, pin := "Điều 40 khoản 1 điểm c, Điều 41 khoản 3" },
               { source := .P, pin := "Điều 23 khoản 1–4" },
               { source := .G, pin := "Điều 28 khoản 1, Điều 29 khoản 1" }])
    (owner := "Phụ trách sự cố")
    (action := "Kích hoạt ứng cứu, ghi nhận thời điểm phát hiện và liên hệ ngay đầu mối an ninh, pháp chế. Xác định vai trò, thiệt hại, nghĩa vụ báo cáo và kênh phù hợp.")
    (evidence := "Biên bản và dấu thời gian thông báo.")
    (completion := "Đầu mối đã tiếp nhận, ghi mốc phát hiện, phân loại và quyết định việc thông báo theo từng chế độ. Tiếp tục quy trình ứng cứu đến khi đóng sự cố.")
    (priority := 0)
    (note := "Nhà cung cấp thuộc Điều 41 phải ứng cứu và báo cáo ngay khi có sự cố an ninh mạng. Bên xử lý khi phát hiện vi phạm dữ liệu cá nhân phải báo kịp thời cho bên kiểm soát hoặc bên kiểm soát và xử lý. Mốc tối đa 72 giờ từ khi phát hiện chỉ gắn với chủ thể và điều kiện tại khoản 1 Điều 23. Xét riêng khoản 3. Không chờ hết thời hạn.")

def normAN01 : Norm :=
  { id := { code := "NORM_AN01", version := "1.3" }
    subjects := [.cyberServiceProvider]
    primaryPins := [Sources.provision .N "Điều 41" (some "khoản 2"),
                    Sources.provision .N "Điều 41" (some "khoản 3"),
                    Sources.provision .N "Điều 41" (some "khoản 7")]
    kind := .obligation
    event := "Phương án ứng cứu khẩn cấp"
    scope := .ref .enterpriseProvider
    exempt := .const false
    review := .const false
    check := Expr.is .N02 .y
    actionCode := "ACT_AN01", evidenceCode := "EV_AN01" }

def critAN01 : Criterion :=
  Criterion.ofPrimaryNorm .AN01 .AN "Phương án ứng cứu khẩn cấp" normAN01
    (cites := [{ source := .N, pin := "Điều 41 khoản 2–3, 7" }])
    (owner := "Phụ trách an ninh")
    (action := "Lập phương án, ghi đầu mối xử lý và báo cáo ngay khi có sự cố. Thử với tình huống giả.")
    (evidence := "Phương án ứng cứu và đầu mối.")
    (completion := "Phương án được giao người phụ trách, có đầu mối liên lạc và kết quả thử luồng ứng cứu.")
    (priority := 1)
    (note := "Chỉ áp dụng cho doanh nghiệp cung cấp dịch vụ trên không gian mạng tại Việt Nam (S03=ORG, N01=Y).")

def normAN02 : Norm :=
  { id := { code := "NORM_AN02", version := "1.3" }
    subjects := [.cyberServiceProvider]
    primaryPins := [Sources.provision .N "Điều 41" (some "khoản 2"),
                    Sources.provision .N "Điều 41" (some "khoản 7")]
    kind := .obligation
    event := "Cảnh báo và hướng dẫn người dùng"
    scope := .ref .enterpriseProvider
    exempt := .const false
    review := .const false
    check := Expr.is .N03 .y
    actionCode := "ACT_AN02", evidenceCode := "EV_AN02" }

def critAN02 : Criterion :=
  Criterion.ofPrimaryNorm .AN02 .AN "Cảnh báo và hướng dẫn người dùng" normAN02
    (cites := [{ source := .N, pin := "Điều 41 khoản 2, 7" }])
    (owner := "Chủ dịch vụ")
    (action := "Cảnh báo rủi ro trong quá trình sử dụng và công bố cách phòng ngừa.")
    (evidence := "Hướng dẫn đang công khai.")
    (completion := "Có hướng dẫn, kênh cảnh báo và kết quả thử gửi thông tin tới đúng nhóm người dùng.")
    (priority := 2)
    (note := "Chỉ áp dụng cho doanh nghiệp cung cấp dịch vụ trên không gian mạng tại Việt Nam (S03=ORG, N01=Y).")

def normAN04 : Norm :=
  { id := { code := "NORM_AN04", version := "1.3" }
    subjects := [.cyberServiceProvider]
    primaryPins := [Sources.provision .K "Điều 19" (some "khoản 4")]
    kind := .obligation
    event := "Xác nhận danh mục khi chỉ xử lý một phần"
    scope := .all [.ref .enterpriseProvider, Expr.is .N04 .part]
    exempt := .const false
    review := .const false
    check := Expr.is .N06 .y
    actionCode := "ACT_AN04", evidenceCode := "EV_AN04" }

def critAN04 : Criterion :=
  Criterion.ofPrimaryNorm .AN04 .AN "Xác nhận danh mục khi chỉ xử lý một phần" normAN04
    (cites := [{ source := .K, pin := "Điều 19 khoản 4" }])
    (owner := "Pháp chế và chủ dịch vụ")
    (action := "Phối hợp với đầu mối có thẩm quyền để xác nhận dữ liệu thực có. Khi bổ sung, rà nghĩa vụ phối hợp, thông báo và cập nhật. Không thu thêm chỉ để đủ danh mục.")
    (evidence := "Danh sách thực tế và tài liệu phối hợp.")
    (completion := "Có hồ sơ phối hợp xác nhận phạm vi danh mục đối với phần dữ liệu thực tế xử lý.")
    (priority := 2)
    (note := "Chỉ áp dụng cho doanh nghiệp xử lý một phần danh mục khoản 1 Điều 19 NĐ 333.")

def normAN05 : Norm :=
  { id := { code := "NORM_AN05", version := "1.3" }
    subjects := [.cyberServiceProvider]
    primaryPins := [Sources.provision .N "Điều 25" (some "khoản 2") (some "điểm b"),
                    Sources.provision .N "Điều 41" (some "khoản 7"),
                    Sources.provision .K "Điều 20" (some "khoản 3")]
    kind := .obligation
    event := "Nhật ký phục vụ điều tra, xử lý vi phạm"
    deadline := some { triggerEvent := "Phát sinh nhật ký thuộc diện lưu", timingGuide := "Chỉ xét nhật ký thuộc diện. Hệ thống mới chưa đủ thời gian quan sát thì rà lại, không suy là thiếu hay đủ từ cấu hình. Không áp mốc này cho mọi log. Nghĩa vụ gỡ bỏ thông tin vi phạm trong 24 giờ (06 giờ khẩn cấp) tại cùng điểm b khoản 2 Điều 25 chưa được mô hình hóa tự động." }
    scope := .ref .enterpriseProvider
    exempt := .const false
    review := .all [Expr.is .N07 .y, .any [.ref .preBeta, Expr.is .N08 .early]]
    check := .all [Expr.is .N07 .y, .ref .liveStage, Expr.is .N08 .y]
    actionCode := "ACT_AN05", evidenceCode := "EV_AN05" }

def critAN05 : Criterion :=
  Criterion.ofPrimaryNorm .AN05 .AN "Nhật ký phục vụ điều tra, xử lý vi phạm" normAN05
    (cites := [{ source := .N, pin := "Điều 25 khoản 2 điểm b, Điều 41 khoản 7" },
               { source := .K, pin := "Điều 20 khoản 3" }])
    (owner := "Phụ trách an ninh")
    (action := "Phân định đúng nhật ký thuộc phạm vi, kiểm tra chính sách lưu tối thiểu 12 tháng và bảo vệ truy cập.")
    (evidence := "Phân loại nhật ký, cấu hình, kết quả kiểm tra lịch sử và kho lưu.")
    (completion := "Đã xác định đúng loại nhật ký và đối chiếu được cơ chế lưu cùng lịch sử thực tế đủ 12 tháng.")
    (priority := 1)
    (note := "Chỉ xét nhật ký thuộc diện. Hệ thống mới chưa đủ thời gian quan sát thì rà lại, không suy là thiếu hay đủ từ cấu hình. Không áp mốc này cho mọi log. Nghĩa vụ gỡ bỏ thông tin vi phạm trong 24 giờ (06 giờ khẩn cấp) tại cùng điểm b khoản 2 Điều 25 chưa được mô hình hóa tự động.")

def normAN06 : Norm :=
  { id := { code := "NORM_AN06", version := "1.3" }
    subjects := [.cyberServiceProvider]
    primaryPins := [Sources.provision .N "Điều 25" (some "khoản 2") (some "điểm d"),
                    Sources.provision .N "Điều 25" (some "khoản 2") (some "điểm khoản 3"),
                    Sources.provision .K "Điều 19" (some "khoản 1"),
                    Sources.provision .K "Điều 19" (some "khoản 4")]
    kind := .manualReview
    event := "Dữ liệu chưa khớp danh mục lưu trữ"
    scope := .all [.ref .enterpriseProvider, Expr.inMany .N04 .rel [.none]]
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_AN06", evidenceCode := "EV_AN06" }

def critAN06 : Criterion :=
  Criterion.ofPrimaryNorm .AN06 .AN "Dữ liệu chưa khớp danh mục lưu trữ" normAN06
    (cites := [{ source := .N, pin := "Điều 25 khoản 2 điểm d, khoản 3" },
               { source := .K, pin := "Điều 19 khoản 1, 4" }])
    (owner := "Pháp chế")
    (action := "So sánh dữ liệu quan hệ, dữ liệu người dùng tạo và danh mục trong nghị định. Xác nhận phạm vi thực tế trước khi loại trừ nghĩa vụ.")
    (evidence := "Đối chiếu các trường thuộc dịch vụ.")
    (completion := "Có kết quả đối chiếu dữ liệu thực tế với danh mục và căn cứ giải quyết phần chưa khớp.")
    (priority := 2)
    (note := "Không tự loại trừ nghĩa vụ lưu trữ tại Việt Nam khi còn chênh lệch phạm vi danh mục.")

def normAN07 : Norm :=
  { id := { code := "NORM_AN07", version := "1.3" }
    subjects := [.nonOrgServiceProvider]
    primaryPins := [Sources.provision .N "Điều 25" (some "khoản 2"),
                    Sources.provision .N "Điều 25" (some "khoản 3"),
                    Sources.provision .N "Điều 41" (some "khoản 2"),
                    Sources.provision .N "Điều 41" (some "khoản 3"),
                    Sources.provision .N "Điều 41" (some "khoản 7"),
                    Sources.provision .K "Điều 19" (some "khoản 1"),
                    Sources.provision .K "Điều 19" (some "khoản 2"),
                    Sources.provision .K "Điều 20" (some "khoản 1"),
                    Sources.provision .K "Điều 20" (some "khoản 3")]
    kind := .manualReview
    event := "Nghĩa vụ an ninh mạng và tư cách cung cấp dịch vụ trực tuyến của cá nhân, hộ kinh doanh"
    scope := .ref .nonOrgProvider
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_AN07", evidenceCode := "EV_AN07" }

def critAN07 : Criterion :=
  Criterion.ofPrimaryNorm .AN07 .AN "Nghĩa vụ an ninh mạng và tư cách cung cấp dịch vụ trực tuyến của cá nhân, hộ kinh doanh" normAN07
    (cites := [{ source := .N, pin := "Điều 25 khoản 2–3, Điều 41 khoản 2–3, 7" },
               { source := .K, pin := "Điều 19 khoản 1–2, Điều 20 khoản 1, 3" }])
    (owner := "Người phụ trách sản phẩm và pháp chế")
    (action := "Rà soát phạm vi áp dụng của Luật An ninh mạng đối với mô hình mở beta hoặc vận hành dưới tư cách cá nhân, nhóm nhỏ hay hộ kinh doanh; xác định thời điểm cần chuyển đổi sang pháp nhân doanh nghiệp hoặc thủ tục chuyên ngành liên quan; đồng thời thiết lập kênh báo sự cố và cảnh báo an toàn cơ bản cho người dùng.")
    (evidence := "Biên bản rà soát tư cách vận hành, kênh tiếp nhận sự cố và hướng dẫn an toàn công khai.")
    (completion := "Đã xác nhận phạm vi áp dụng theo tư cách chủ thể thực tế, mốc chuyển đổi pháp nhân (nếu có) và đầu mối xử lý sự cố an ninh cho sản phẩm.")
    (priority := 2)
    (note := "Điều 25, 41 Luật 116 và Điều 19–20 NĐ 333 dùng chủ thể là doanh nghiệp. Tiêu chí này chỉ chuyển rà riêng khi S03 thuộc HOUSEHOLD hoặc INDIV và N01=Y, không tự kết luận áp hay miễn toàn bộ nghĩa vụ an ninh mạng.")

def normHT01 : Norm :=
  { id := { code := "NORM_HT01", version := "1.3" }
    subjects := [.systemOwner]
    primaryPins := [Sources.provision .R "Điều 2",
                    Sources.provision .R "Điều 31" (some "khoản 1") (some "điểm b"),
                    Sources.provision .R "Điều 31" (some "khoản 1") (some "điểm c"),
                    Sources.provision .N "Điều 40" (some "khoản 1"),
                    Sources.provision .N "Điều 40" (some "khoản 2")]
    kind := .obligation
    event := "Nhân sự an ninh mạng của chủ quản"
    scope := .ref .systemOwner
    exempt := .const false
    review := .const false
    check := Expr.is .H03 .y
    actionCode := "ACT_HT01", evidenceCode := "EV_HT01" }

def critHT01 : Criterion :=
  Criterion.ofPrimaryNorm .HT01 .HT "Nhân sự an ninh mạng của chủ quản" normHT01
    (cites := [{ source := .R, pin := "Điều 2, Điều 31 khoản 1 điểm b–c" },
               { source := .N, pin := "Điều 40 khoản 1–2" }])
    (owner := "Lãnh đạo chủ quản")
    (action := "Xác định cấp độ và giao trách nhiệm theo đúng quy mô, thẩm quyền.")
    (evidence := "Văn bản phân công và căn cứ về cấp độ.")
    (completion := "Phân công nhân sự hoặc bộ phận có hiệu lực phù hợp cấp độ và vai trò chủ quản.")
    (priority := 2)
    (note := "Chỉ áp dụng cho chủ quản là doanh nghiệp/tổ chức (S03=ORG, H01=Y, H02∈{OWNER, BOTH}).")

def normHT02 : Norm :=
  { id := { code := "NORM_HT02", version := "1.3" }
    subjects := [.systemOperator]
    primaryPins := [Sources.provision .R "Điều 2",
                    Sources.provision .R "Điều 20" (some "khoản 1") (some "điểm a"),
                    Sources.provision .R "Điều 21"]
    kind := .obligation
    event := "Hồ sơ đề xuất cấp độ khi đang vận hành"
    scope := .all [.ref .systemOperator, Expr.is .H04 .normal]
    exempt := .const false
    review := .const false
    check := Expr.is .H05 .y
    actionCode := "ACT_HT02", evidenceCode := "EV_HT02" }

def critHT02 : Criterion :=
  Criterion.ofPrimaryNorm .HT02 .HT "Hồ sơ đề xuất cấp độ khi đang vận hành" normHT02
    (cites := [{ source := .R, pin := "Điều 2, Điều 20 khoản 1 điểm a, Điều 21" }])
    (owner := "Đơn vị vận hành")
    (action := "Lập hồ sơ và kiểm tra trình tự thẩm định tương ứng. Phân biệt lập với phê duyệt.")
    (evidence := "Hồ sơ đề xuất cấp độ.")
    (completion := "Đã lập hồ sơ đề xuất đúng hệ thống, đúng thủ tục và lưu tình trạng trình duyệt riêng.")
    (priority := 1)
    (note := "Chỉ kiểm tra bước lập hồ sơ đề xuất cấp độ, chưa thẩm định phê duyệt hay biện pháp theo từng cấp độ.")

def normHT03 : Norm :=
  { id := { code := "NORM_HT03", version := "1.3" }
    subjects := [.operatorAny]
    primaryPins := [Sources.provision .N "Điều 45" (some "khoản 1"),
                    Sources.provision .R "Điều 2",
                    Sources.provision .R "Điều 25",
                    Sources.provision .R "Điều 39" (some "khoản 1")]
    kind := .manualReview
    event := "Thủ tục đặc thù, chuyển tiếp hoặc vai trò khác"
    scope := .all [.ref .systemVN, .any [.ref .nonOrg, .all [.ref .isOrg, .any [Expr.is .H02 .other, .all [.ref .systemOperator, Expr.is .H04 .special]]]]]
    exempt := .const false
    review := .const true
    check := .const false
    actionCode := "ACT_HT03", evidenceCode := "EV_HT03" }

def critHT03 : Criterion :=
  Criterion.ofPrimaryNorm .HT03 .HT "Thủ tục đặc thù, chuyển tiếp hoặc vai trò khác" normHT03
    (cites := [{ source := .N, pin := "Điều 45 khoản 1" },
               { source := .R, pin := "Điều 2, Điều 25, Điều 39 khoản 1" }])
    (owner := "Chủ quản và pháp chế")
    (action := "Xác định tình trạng đầu tư, hồ sơ cũ và thẩm quyền. Rà thủ tục, mốc chuyển tiếp và biện pháp tương ứng.")
    (evidence := "Quyết định cũ và lịch sử thay đổi.")
    (completion := "Đã xác nhận thẩm quyền, chế độ chuyển tiếp và trình tự áp dụng cho hệ thống hiện hữu.")
    (priority := 1)
    (note := "Với cá nhân, nhóm nhỏ hoặc hộ kinh doanh có hệ thống đặt tại Việt Nam (H01=Y, S03 thuộc HOUSEHOLD hoặc INDIV), tiêu chí này dùng biến thể rà riêng tư cách chủ quản, trách nhiệm của đơn vị cho thuê hạ tầng và thủ tục cấp độ (nếu phát sinh). Lưu ý mốc chuyển tiếp 01/01/2027 tại khoản 1 Điều 39 NĐ 331 cho hệ thống đang đầu tư trước 01/07/2026.")

end Policy.Law.Cyber
