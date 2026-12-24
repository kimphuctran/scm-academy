# Học tăng cường phản thực với ngân sách hữu hạn (BCRL) trong quản trị chuỗi cung ứng

[English](README.md) · [Français](README.fr.md) · [Nederlands](README.nl.md) · **Tiếng Việt**

**Kim Phuc Tran** — mã nguồn và tài liệu nghiên cứu đi kèm bài báo *Budgeted Counterfactual Reinforcement Learning for Interactive Supply Chain Decision Support*.

**Bài báo đang được phản biện.**

Phần mở rộng của SCM Academy mô phỏng tồn kho ba cấp, bảo toàn lượng hàng qua các khâu. Mô hình Double DQN học cách điều chỉnh đơn hàng tham chiếu. Các mô phỏng ghép cặp dựa trên dự báo giúp so sánh phương án này với đơn hàng ban đầu. Hệ thống có thể từ chối đưa ra gợi ý dựa trên kết quả của nhiều mô hình và giới hạn số gợi ý được chấp nhận. Nghiên cứu chỉ dùng dữ liệu tổng hợp, chưa đánh giá tác động lên người dùng hoặc kết quả kinh doanh.

## Bài tập tương tác

Sau khi tải xuống hoặc sao chép kho mã, mở [interactive_rl.html](exercises/interactive_rl.html) trong trình duyệt hiện đại. Bài tập chạy được khi không có máy chủ, kết nối mạng hoặc thư viện bổ sung. Có ba kịch bản gồm nhu cầu ổn định, dịch chuyển nhu cầu và gián đoạn nguồn cung. Hãy so sánh đơn hàng tham chiếu với đề xuất từ mô hình, xem ước lượng chi phí của từng mô hình, chấp nhận gợi ý hoặc tự quyết định, rồi xuất nhật ký. Trình duyệt dùng bộ sinh kịch bản riêng có hạt giống và các trọng số đã làm tròn, nên diễn biến mô phỏng có thể khác với phiên bản Python.

### Thử hai hạn mức gợi ý

Chọn **Gián đoạn và tăng vọt**, đặt hạt giống bằng 2026 và chạy bài tập với ngân sách bằng 0. Chạy lại với cùng hạt giống và ngân sách bằng 10. Mỗi khi không chấp nhận gợi ý, hãy dùng đơn hàng tham chiếu. Xuất cả hai nhật ký. Việc chấp nhận gợi ý làm thay đổi tỷ lệ đáp ứng nhu cầu, chi phí hay cả hai? Ngân sách chỉ tính những lần chấp nhận gợi ý. Bạn luôn có thể tự quyết định.

## Tái lập thí nghiệm

Từ thư mục này, cài các gói Python cần thiết và chạy lần lượt các lệnh sau.

```bash
python -m pip install -r requirements.txt
python train.py
python evaluate.py --pilot
python evaluate.py
python analyze.py
python exercises/build_demo.py
python -m unittest discover -s tests -v
node tests/test_demo.js
```

Quá trình huấn luyện chạy trên CPU với năm hạt giống, mỗi hạt giống dùng 48 môi trường được vector hóa. Chương trình lưu năm mô hình đã cố định trọng số, bộ đệm kinh nghiệm và nhật ký huấn luyện. Bước đánh giá tạo các tệp CSV theo từng lượt mô phỏng cho hai giai đoạn thăm dò và xác nhận. Bước phân tích tạo `results/summary.csv` và các biểu đồ. Giai đoạn xác nhận đánh giá chín tổ hợp chính sách và ngân sách trên 1.500 cặp kịch bản và hạt giống, tổng cộng 13.500 dòng. Mỗi phép so sánh dùng chung chuỗi yếu tố ngoại sinh. Thay đổi thư viện tính toán có thể làm trọng số học được chênh lệch ít hoặc nhiều. Bản tóm tắt và cấu hình đi kèm mô tả lần chạy trong bài báo.

## Kết quả và giới hạn

Chính sách tham chiếu được hiệu chỉnh trên một lưới tham số riêng trong điều kiện huấn luyện. Với ngân sách mười lần, bộ lọc đa mô hình chấp nhận trung bình 4,58 lần can thiệp ở điều kiện thông thường, 7,03 lần khi nhu cầu dịch chuyển và 7,85 lần khi chịu áp lực. Chênh lệch chi phí trung bình so với chính sách tham chiếu lần lượt là −15,33, −14,80 và +19,67 đơn vị. Bộ lọc dùng một mô hình cho kết quả tốt hơn ở điều kiện thông thường nhưng gây tổn thất lớn hơn khi chịu áp lực. Bộ lọc mô phỏng chưa cung cấp bảo đảm an toàn đã hiệu chuẩn. Kết quả chưa chứng minh người học tiến bộ hay chuỗi cung ứng thực tế được hưởng lợi. Bài báo và bản tóm tắt còn trình bày khoảng bất định cho các so sánh ghép cặp và các chỉ số phụ.

## Các tệp và thư mục

- `scm.py` mô tả trạng thái, cân bằng lượng hàng, sinh dữ liệu ngẫu nhiên và chính sách tham chiếu.
- `train.py` chọn tham số trên lưới, huấn luyện Double DQN và cố định trọng số.
- `evaluate.py` tách hai giai đoạn thăm dò và xác nhận, đồng thời so sánh các bộ lọc.
- `analyze.py` thực hiện bootstrap phân cấp theo cặp, lập bảng và vẽ biểu đồ.
- `exercises/` chứa bài thực hành độc lập, chương trình tạo bài và mẫu nguồn.
- `tests/` kiểm tra cân bằng lượng hàng, ngân sách, khả năng tái lập và logic tương tác.
- `results/` chứa cấu hình và tóm tắt kết quả. Các chương trình có thể tạo lại dữ liệu từng lượt mô phỏng.

Tác giả giữ riêng bản thảo để phản biện. Thư mục này cung cấp tài liệu tái lập nghiên cứu và giữ nguyên ứng dụng SCM Academy hiện có.
