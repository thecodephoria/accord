# Tuân thủ số

Công cụ giúp doanh nghiệp vừa và nhỏ, hộ kinh doanh và nhóm làm sản phẩm tự rà soát nghĩa vụ về dữ liệu, an ninh mạng và AI tại Việt Nam khi chưa có bộ phận IT hay pháp chế riêng.

## Chủ thể và người dùng

**Chủ thể vận hành**:
Doanh nghiệp, tổ chức ngoài nhà nước, hộ kinh doanh hoặc cá nhân trực tiếp đứng tên và chịu trách nhiệm cho hoạt động xử lý dữ liệu tại Việt Nam.
_Avoid_: Người dùng hệ thống, tài khoản, khách hàng

**Đơn vị không có bộ phận chuyên trách**:
Doanh nghiệp vừa và nhỏ (trong hoặc ngoài ngành công nghệ), hộ kinh doanh và nhóm làm sản phẩm tự xoay xở công cụ số mà không có phòng IT hay pháp chế riêng. Đây là nhóm người dùng chính của sản phẩm.
_Avoid_: Người dùng phi kỹ thuật, doanh nghiệp phổ thông

**Tổ chức có bộ phận chuyên trách**:
Công ty hoặc tổ chức đã có phòng IT, an toàn thông tin và pháp chế nội bộ. Nhóm này có thể dùng công cụ để đối chiếu tham khảo nhưng giao diện không viết theo thuật ngữ nội bộ của họ.
_Avoid_: Khách hàng enterprise, đối tượng chính

## Hành trình tự rà soát

**Hoạt động cần rà soát**:
Một việc cụ thể có thu thập, lưu trữ, gửi nhận hoặc xử lý dữ liệu trong vận hành hằng ngày, được tách riêng để kiểm tra trong một lượt. Công cụ chia sẵn bốn nhóm quen thuộc: tài liệu và tin nhắn đưa vào AI, danh sách khách hàng và tài khoản, đo lường truy cập web và nhật ký hệ thống, gửi thông báo tự động và kết nối phần mềm.
_Avoid_: Luồng dữ liệu, data flow, pipeline

**Giai đoạn sắp triển khai**:
Hoạt động đã chốt cách làm dự kiến nhưng chưa thu thập hay xử lý dữ liệu thật của khách hàng, nhân sự hoặc người dùng bên ngoài (gồm cả sản phẩm phần mềm sắp mở dùng thử beta).
_Avoid_: Sắp mở beta (khi dùng làm nhãn chung cho mọi đơn vị), bản nháp

**Giai đoạn đang vận hành**:
Hoạt động đã phát sinh dữ liệu thật của khách hàng, nhân sự hoặc người dùng bên ngoài nhóm xây dựng.
_Avoid_: Bản live, production

**Phiên làm việc trên máy**:
Lượt trả lời và xem báo cáo diễn ra ngay trên trình duyệt của người dùng, không gửi dữ liệu đi đâu và tự mất khi đóng trang.
_Avoid_: Phiên RAM, 100% RAM (trên giao diện chính)

## Kết quả và phân việc

**Trạng thái đối chiếu**:
Một trong sáu kết luận cho từng tiêu chí pháp lý dựa trên thông tin tự khai (*Cần thực hiện*, *Cần rà soát riêng*, *Chưa đủ thông tin*, *Đã thực hiện theo tự khai*, *Có ngoại lệ theo tự khai*, *Không kích hoạt tiêu chí*). Kết quả giữ nguyên dạng việc cần làm, không quy đổi ra điểm số hay phần trăm.
_Avoid_: Điểm tuân thủ, phần trăm tuân thủ, chứng nhận đã tuân thủ

**Ba đầu mối xử lý công việc**:
Cách chia việc thực tế trên báo cáo cho đơn vị không có phòng ban chuyên môn, gồm: việc người quản lý tự sửa quy trình và biểu mẫu, việc nhờ bên cung cấp phần mềm hoặc người làm web chỉnh cấu hình, và việc gom lại để hỏi luật sư trong một buổi.
_Avoid_: Nhãn phòng ban lớn đứng trơ trọi (Pháp chế, Phụ trách bảo vệ dữ liệu, Kỹ thuật hạ tầng) mà không có hướng dẫn quy đổi

**Hồ sơ kiểm chứng kỹ thuật**:
Phần tra cứu chuyên sâu về bằng chứng kiểm tra quy tắc, mã phiên bản, vòng đời dữ liệu kỹ thuật và sổ rà pháp lý, đặt gọn trong ngăn mở rộng cho người muốn đối chiếu sâu.
_Avoid_: Thông số cấu hình phiên, spec ticket, spec strip
