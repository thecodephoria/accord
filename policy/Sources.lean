/-
  Locked registry of the 15 official Vietnamese legal sources (SPEC Appendix A),
  the 5 sanction lookup guides (SPEC Section 6), and the pending-source tracking
  schedule for Law 39/2026/QH16 (`Z`, effective 2027-07-01).
-/
import Model

namespace Policy.Sources

open Policy

def sourceD : SourceInfo :=
  { id := .D
  , title := "Luật Dữ liệu 60/2024/QH15"
  , number := "60/2024/QH15"
  , url := "https://congbao.cdnchinhphu.vn/180507251028987904/2026/4/1/469127-1774920126_v1_1775005605_signed.pdf"
  , effectiveDate := { year := 2025, month := 7, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Dùng bản hợp nhất 42/VBHN-VPQH để đọc phần sửa bởi Luật 116 từ 01/07/2026. Ngày hiệu lực ở đây thuộc luật gốc."
  , supplementaryUrls :=
      [ { label := "Luật Dữ liệu gốc 60/2024/QH15 (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?docid=212488&pageid=27160" } ]
  }

def sourceH : SourceInfo :=
  { id := .H
  , title := "Nghị định 165/2025/NĐ-CP"
  , number := "165/2025/NĐ-CP"
  , url := "https://congbao.chinhphu.vn/tai-ve-van-ban-so-165-2025-nd-cp-45395-57375"
  , effectiveDate := { year := 2025, month := 7, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Xem Điều 12 và bản sửa khoản 2 Điều 16 tại G."
  }

def sourceQ : SourceInfo :=
  { id := .Q
  , title := "Quyết định 20/2025/QĐ-TTg"
  , number := "20/2025/QĐ-TTg"
  , url := "https://congbao.chinhphu.vn/tai-ve-van-ban-so-20-2025-qd-ttg-45396-57377?format=pdf"
  , effectiveDate := { year := 2025, month := 7, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Mục I và II của Phụ lục. Nếu cùng thuộc hai mục thì ưu tiên chuyển nhánh cốt lõi để rà soát."
  }

def sourceP : SourceInfo :=
  { id := .P
  , title := "Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15"
  , number := "91/2025/QH15"
  , url := "https://congbao.chinhphu.vn/tai-ve-van-ban-so-91-2025-qh15-45578-57730?format=pdf"
  , effectiveDate := { year := 2026, month := 1, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Xem cả Điều 38 và 39 về lựa chọn, loại trừ và chuyển tiếp."
  , supplementaryUrls :=
      [ { label := "Luật 91/2025/QH15 (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?docid=214590&pageid=27160" } ]
  }

def sourceG : SourceInfo :=
  { id := .G
  , title := "Nghị định 356/2025/NĐ-CP"
  , number := "356/2025/NĐ-CP"
  , url := "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/356-nd.signed.pdf"
  , effectiveDate := { year := 2026, month := 1, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Đọc Điều 18–20 cùng Nghị định 392. Khoản 3 Điều 42 sửa khoản 2 Điều 16 Nghị định 165."
  , supplementaryUrls :=
      [ { label := "Nghị định 356/2025/NĐ-CP (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?docid=216387&pageid=27160" } ]
  }

def sourceM : SourceInfo :=
  { id := .M
  , title := "Nghị định 392/2026/NĐ-CP"
  , number := "392/2026/NĐ-CP"
  , url := "https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/30/470847-1793260356_v1_1793322377_signed.pdf"
  , effectiveDate := { year := 2026, month := 11, day := 15 }
  , milestone := .p0
  , kind := .criteria
  , note := "Chương VII, Điều 48 và khoản 3 Điều 49. Tách hồ sơ đã tiếp nhận trước ngày hiệu lực."
  , supplementaryUrls :=
      [ { label := "Nghị định 392/2026/NĐ-CP (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?classid=0&docid=220055&pageid=27160" } ]
  }

def sourceN : SourceInfo :=
  { id := .N
  , title := "Luật An ninh mạng 116/2025/QH15"
  , number := "116/2025/QH15"
  , url := "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/01/luat116-2025.pdf"
  , effectiveDate := { year := 2026, month := 7, day := 1 }
  , milestone := .p0
  , kind := .criteria
  , note := "Xem Điều 44–45. Không dùng mặc định hai luật cũ làm căn cứ hiện hành."
  , supplementaryUrls :=
      [ { label := "Luật 116/2025/QH15 (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?classid=1&docid=216499&pageid=27160" } ]
  }

def sourceK : SourceInfo :=
  { id := .K
  , title := "Nghị định 333/2026/NĐ-CP"
  , number := "333/2026/NĐ-CP"
  , url := "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-333-2026-nd-cp-470335.htm"
  , effectiveDate := { year := 2026, month := 8, day := 19 }
  , milestone := .p0
  , kind := .criteria
  , note := "Điều 19–20. Phân biệt dữ liệu phải lưu trong nước, thời điểm có yêu cầu và nhật ký phục vụ điều tra."
  , supplementaryUrls :=
      [ { label := "Nghị định 333/2026/NĐ-CP (Cổng TTĐT Chính phủ)"
        , url := "https://vanban.chinhphu.vn/?docid=219244&pageid=27160&typegroupid=4" } ]
  }

def sourceR : SourceInfo :=
  { id := .R
  , title := "Nghị định 331/2026/NĐ-CP"
  , number := "331/2026/NĐ-CP"
  , url := "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-331-2026-nd-cp-470334.htm"
  , effectiveDate := { year := 2026, month := 8, day := 19 }
  , milestone := .p0
  , kind := .criteria
  , note := "Chủ quản và đơn vị vận hành. Xác minh đối tượng trước khi xét cấp độ."
  }

def sourceV : SourceInfo :=
  { id := .V
  , title := "Nghị định 330/2026/NĐ-CP"
  , number := "330/2026/NĐ-CP"
  , url := "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-330-2026-nd-cp-470339.htm"
  , effectiveDate := { year := 2026, month := 8, day := 19 }
  , milestone := .p0
  , kind := .sanction
  , note := "Chỉ dẫn tra cứu chế tài an ninh mạng và dữ liệu cá nhân. Không xác định vi phạm."
  }

def sourceW : SourceInfo :=
  { id := .W
  , title := "Nghị định 363/2026/NĐ-CP"
  , number := "363/2026/NĐ-CP"
  , url := "https://congbaocdn.chinhphu.vn/180507251028987904/2026/10/2/470550-1790818796_v1_1790903052_signed.pdf"
  , effectiveDate := { year := 2026, month := 11, day := 11 }
  , milestone := .p0
  , kind := .sanction
  , note := "Xem Điều 1 khoản 2, Điều 2, 9 và 35. Tách hành vi thuộc phạm vi NĐ 330."
  }

def sourceA : SourceInfo :=
  { id := .A
  , title := "Luật Trí tuệ nhân tạo 134/2025/QH15"
  , number := "134/2025/QH15"
  , url := "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/12/134-luat-qh.pdf"
  , effectiveDate := { year := 2026, month := 3, day := 1 }
  , milestone := .p1
  , kind := .criteria
  , note := "Nhánh P1 xét vai trò, phân loại, thông báo và chuyển tiếp. Không tự cấp mức rủi ro."
  }

def sourceI : SourceInfo :=
  { id := .I
  , title := "Nghị định 142/2026/NĐ-CP"
  , number := "142/2026/NĐ-CP"
  , url := "https://vanban.chinhphu.vn/?classid=0&docid=218029&pageid=27160"
  , effectiveDate := { year := 2026, month := 5, day := 1 }
  , milestone := .p1
  , kind := .criteria
  , note := "Phân loại, thông báo và rà soát khi thay đổi chức năng hệ thống AI."
  }

def sourceJ : SourceInfo :=
  { id := .J
  , title := "Quyết định 33/2026/QĐ-TTg"
  , number := "33/2026/QĐ-TTg"
  , url := "https://congbao.chinhphu.vn/van-ban/quyet-dinh-so-33-2026-qd-ttg-469951.htm"
  , effectiveDate := { year := 2026, month := 8, day := 15 }
  , milestone := .p1
  , kind := .criteria
  , note := "Đối chiếu mô tả từng mục, tiêu chí loại trừ, lộ trình và điều kiện chuyển tiếp."
  }

def sourceZ : SourceInfo :=
  { id := .Z
  , title := "Luật An ninh dữ liệu 39/2026/QH16"
  , number := "39/2026/QH16"
  , url := "https://mps.gov.vn/chinh-sach-phap-luat/bai-viet/quoc-hoi-thong-qua-luat-an-ninh-du-lieu-1795173003"
  , effectiveDate := { year := 2027, month := 7, day := 1 }
  , milestone := .pending
  , kind := .pending
  , note := "Nguồn Bộ Công an xác nhận mốc hiệu lực. Chưa dùng để kết luận. Đối chiếu bản toàn văn chính thức và hướng dẫn trước kích hoạt."
  }

def infoOf : SourceId → SourceInfo
  | .D => sourceD | .H => sourceH | .Q => sourceQ | .P => sourceP | .G => sourceG
  | .M => sourceM | .N => sourceN | .K => sourceK | .R => sourceR | .V => sourceV
  | .W => sourceW | .A => sourceA | .I => sourceI | .J => sourceJ | .Z => sourceZ

def allSources : List SourceInfo :=
  SourceId.all.map infoOf

def p0CriteriaSources : List SourceId := [.D, .H, .Q, .P, .G, .M, .N, .K, .R]
def p0SanctionSources : List SourceId := [.V, .W]
def p1CriteriaSources : List SourceId := [.A, .I, .J]
def pendingSources : List SourceId := [.Z]

/-- Sanction reference guides in canonical display order (only active when status = GAP and S04 = LIVE). -/
def allSanctionGuides : List SanctionGuide :=
  [ { rule := .CN05
    , source := .V
    , pin := "Điều 43 khoản 1 điểm b, c, đ"
    , guide := "Xác định cụ thể việc ép đồng ý, cài mặc định hoặc thiếu thông tin. Kết quả tự khai chưa xác định vi phạm." }
  , { rule := .CN06
    , source := .V
    , pin := "Điều 43 khoản 1 điểm d"
    , guide := "Phân biệt cơ chế xin đồng ý không kiểm chứng được với việc thất lạc một bản ghi. Kết quả tự khai chưa xác định vi phạm." }
  , { rule := .HS02
    , source := .V
    , pin := "Điều 55 khoản 1 điểm a–b"
    , guide := "Tách việc lập, duy trì và gửi. Đối chiếu ngày xử lý đầu tiên, ngoại lệ và chuyển tiếp. Kết quả tự khai chưa xác định vi phạm hay trễ hạn." }
  , { rule := .XB01
    , source := .V
    , pin := "Điều 56 khoản 1 điểm a, b, đ"
    , guide := "Phân biệt chưa lập, chưa sẵn sàng và chưa gửi. Xác nhận ngày đầu chuyển và ngoại lệ. Kết quả tự khai chưa xác định vi phạm hay trễ hạn." }
  , { rule := .DL01
    , source := .W
    , pin := "Điều 1 khoản 2, Điều 2 khoản 2, Điều 9 khoản 1 điểm a, Điều 35"
    , guide := "Xác nhận hành vi, chủ thể có nghĩa vụ và thời điểm. Loại trừ phần thuộc nghị định xử phạt về an ninh mạng, bảo vệ dữ liệu cá nhân. Kết quả tự khai chưa xác định vi phạm." }
  ]

/-- Pending legal schedule for Law 39/2026/QH16 (`Z`). Never mixed into active criteria. -/
def scheduleZ : PendingScheduleEntry :=
  { source := .Z
  , title := "Luật An ninh dữ liệu 39/2026/QH16"
  , effectiveDate := { year := 2027, month := 7, day := 1 }
  , cutoffDate := { year := 2027, month := 7, day := 1 }
  , enableZ := false
  , reconciledZ := false
  , rule := "Trước 01/07/2027 bắt buộc enableZ=false. Từ 01/07/2027 chặn mọi bản Phase 1 cũ; chỉ chạy bản thay thế đã duyệt có enableZ=true và reconciledZ=true. Không tự kích hoạt theo đồng hồ thiết bị."
  , impactedSources := [.D, .N, .H, .P, .G, .K, .R]
  , impactedRules := [.DL06, .DL07, .AN03, .HT01, .HT02, .HT03]
  , checkpoints :=
      [ { pin := "Điều 26 khoản 1–2 (dự kiến)"
        , summary := "Rà sửa Luật 116 (N) và phần bãi bỏ Điều 23 Luật Dữ liệu (D), kiểm tra mọi dẫn chiếu tới DL06 và DL07." }
      , { pin := "Điều 27 khoản 1–2 (dự kiến)"
        , summary := "Tách mốc chuyển tiếp 24/36 tháng theo cấp độ hệ thống 3 và 4–5 cùng tình trạng doanh nghiệp nhỏ và vừa; không suy từ E01." }
      , { pin := "Điều 28 khoản 1 (dự kiến)"
        , summary := "Tách văn bản chấp thuận còn hạn, hết hạn và hồ sơ mới gửi khi thay đổi mục đích, loại dữ liệu, bên nhận hoặc quốc gia." }
      , { pin := "Điều 28 khoản 2 (dự kiến)"
        , summary := "Tách hồ sơ đã tiếp nhận còn chờ giải quyết trước mốc 01/07/2027 khỏi hồ sơ mới." }
      ]
  }

theorem infoOf_id (s : SourceId) : (infoOf s).id = s := by
  cases s <;> rfl

theorem allSources_https (s : SourceId) : ((infoOf s).url.toList.take 8) = "https://".toList := by
  cases s <;> simp [infoOf, sourceD, sourceH, sourceQ, sourceP, sourceG, sourceM, sourceN, sourceK, sourceR, sourceV, sourceW, sourceA, sourceI, sourceJ, sourceZ]

theorem only_Z_is_pending (s : SourceId) : (infoOf s).kind = .pending ↔ s = .Z := by
  cases s <;> decide

end Policy.Sources
