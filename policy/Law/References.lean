import Sources

namespace Policy.Sources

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

end Policy.Sources
