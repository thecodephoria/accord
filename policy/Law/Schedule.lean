import Sources

namespace Policy.Sources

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

end Policy.Sources
