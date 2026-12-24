# SCM Academy

[English](README.md) · [Français](README.fr.md) · [Nederlands](README.nl.md) · **Tiếng Việt**

**Kim Phuc Tran**

Phòng thực hành quản trị chuỗi cung ứng chạy ngay trong trình duyệt. Người học có thể thử các quyết định khác nhau, đối chiếu kết quả tính toán với mô phỏng có thể lặp lại, đọc biểu đồ và làm bài tập.

## Hình ảnh từ trình mô phỏng ngoại tuyến

### Tồn kho an toàn và mức phục vụ

![Phân phối nhu cầu và điểm đặt hàng lại](docs/images/safety-stock.png)

### Biến động tồn kho

![Mô phỏng quá trình bổ sung hàng](docs/images/inventory.png)

### Hiệu ứng roi da

![Biến động nhu cầu khuếch đại dọc chuỗi cung ứng](docs/images/bullwhip.png)

## Chạy trên máy cá nhân

Tải xuống hoặc sao chép kho mã, rồi mở `index.html` trong trình duyệt hiện đại. Bạn có thể dùng trực tiếp mà không cần cài gói phần mềm, tạo tài khoản, kết nối mạng hoặc sử dụng dịch vụ bên ngoài. Nếu muốn dùng máy chủ cục bộ, hãy chạy lệnh sau.

```bash
python -m http.server 8000
```

Mở http://localhost:8000. Màn hình đầu tiên hiển thị tồn kho an toàn và điểm đặt hàng lại. Giao diện mặc định dùng tiếng Anh, trừ khi đường dẫn chỉ định ngôn ngữ khác. Bạn có thể chọn tiếng Anh, tiếng Pháp, tiếng Hà Lan hoặc tiếng Việt trong trình đơn.

## Thử nâng mức phục vụ

Trong **Tồn kho an toàn và mức phục vụ**, giữ giả định nhu cầu giữa các ngày độc lập, trung bình 68 đơn vị mỗi ngày, độ lệch chuẩn 4, thời gian giao hàng ba ngày và hạt giống mô phỏng bằng 7. Tăng mức phục vụ mục tiêu theo chu kỳ từ 95% lên 99%. Điểm đặt hàng lại tăng từ 216 lên 221 đơn vị. Vì sao cần thêm năm đơn vị dù nhu cầu kỳ vọng trong ba ngày vẫn là 204?

## Nội dung thực hành

- Dự báo nhu cầu, phân tích xu hướng và tính mùa vụ.
- Lượng đặt hàng kinh tế, quy mô lô sản xuất kinh tế và chiết khấu theo số lượng.
- Tồn kho an toàn, điểm đặt hàng lại và các kịch bản về mức phục vụ.
- Biến động tồn kho, bổ sung hàng và mô phỏng chi phí.
- Lập kế hoạch sản xuất, hiệu ứng roi da và chia sẻ thông tin.
- Lựa chọn nhà cung cấp, phân loại ABC và lập lịch bằng sơ đồ mạng.
- Bài tập, lời giải thích và theo dõi tiến độ học tập.
- Học tăng cường và hỗ trợ quyết định (BCRL) trong mục **Học tăng cường và quyết định**.

Tệp `js/models.js` chứa các mô hình tính toán. Ngân hàng bài tập, bộ điều khiển và giao diện nằm trong các mô-đun riêng. Mỗi mô phỏng hiển thị giả định bên cạnh kết quả và cho phép đặt hạt giống ngẫu nhiên. Trình duyệt lưu tiến độ học tập trên máy. Các kịch bản phục vụ giảng dạy, không dùng để dự báo hay đưa ra khuyến nghị cho một doanh nghiệp cụ thể.

## Kiểm thử tính toán

```bash
node tests/models.test.js
```

Các phép thử kiểm tra một số kết quả tiêu biểu và khả năng lặp lại mô phỏng mà không cần thư viện ngoài.

## Nghiên cứu về học tăng cường phản thực với ngân sách hữu hạn

**Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support** — Kim Phuc Tran.

**Bài báo đang được phản biện.** Mở `index.html` và chọn **Học tăng cường và quyết định**. Bài thực hành tích hợp ngay trong SCM Academy và cũng có thể mở riêng để trình chiếu. [Thư mục nghiên cứu](research/bcrl/) cung cấp môi trường tồn kho ba cấp, mô hình Double DQN học phần hiệu chỉnh, kết quả mô phỏng ghép cặp, quy tắc chọn khuyến nghị theo ngân sách, quy trình tái lập kết quả và [bài tập tương tác ngoại tuyến](research/bcrl/exercises/interactive_rl.html). Kết quả từ dữ liệu tổng hợp chưa chứng minh được tác động lên việc học của người tham gia.
