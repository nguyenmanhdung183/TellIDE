# Nhật ký thử nghiệm TelIDE

## Phạm vi

Gói 0.1.0~internal2, amd64, kiểm tra bằng Docker rootless, image Ubuntu 24.04 (digest sha256:541f4bc68ba6724c7bbf055e3f8e9fd1be134f690a5521a22e7904249ed82f09). Đây là container Ubuntu tối giản với kho APT trực tuyến. Không tương đương máy Ubuntu Desktop sạch chạy GNOME, Wayland, keyring và sandbox đầy đủ.

## Kết quả đã quan sát

- Đã xác minh SHA-256 của gói VSCodium, remote host, binary clangd và hai VSIX so với nguồn cung cấp. Hash mã nguồn HarnessKit là hash tính cục bộ sau khi tải qua HTTPS.
- Build hk-cli từ Cargo.lock với giao diện web upstream trống. Chạy node test.js với HOME tạm và một skill giả. Nhận đúng telecom-demo.
- APT cài gói internal2 trực tiếp vào container mới, kéo các phụ thuộc từ kho Ubuntu. Sau khi cài mới thêm Xvfb và sshd cho thử nghiệm.
- smoke.sh chạy dưới tài khoản ubuntu. CLI trả phiên bản 1.143.17232, telemetry và tự cập nhật tắt trong settings mới. Chạy lại không ghi đè. clangd kiểm tra C mẫu không báo lỗi.
- auth-test.js xác nhận API list_extensions từ chối thiếu/sai token, chấp nhận token đúng và không tạo ~/.harnesskit/web-token. Không kiểm thử mọi endpoint.
- Bản internal1 đọc demo.c qua SSH loopback. Log ghi nhận bắt tay TLS lỗi, chưa xác minh đích và nội dung. internal2 thay đổi khởi tạo mặc định. Chưa xác minh chặn kết nối ra Internet.
- Electron sandbox mặc định không khởi chạy được trong container rootless do thiếu quyền namespace. Chỉ bài thử Xvfb trên dữ liệu giả dùng --no-sandbox và --disable-workspace-trust. Không đưa hai cờ này vào launcher sản phẩm.

## Chưa nghiệm thu

Claude và credential, Open VSX tương tác, cài VSIX tùy chọn, hiển thị chính xác ảnh và Mermaid, cô lập mạng, tương thích Ubuntu Desktop, SSH giữa hai máy thật, nhiều người dùng, repo viễn thông 5 triệu dòng, xung đột do agent, quota và các chức năng giai đoạn sau. Không có kết quả benchmark để suy ra RAM hoặc dung lượng thực tế.

## Bài thử IDE qua Xvfb trên internal2

| Hạng mục | Kết quả |
|---|---|
| SSH chưa có host key | OpenSSH từ chối kết nối như dự kiến |
| Sau khi đưa public host key từ container vào known_hosts | Trình chuẩn bị remote chạy thành công qua 127.0.0.1 |
| Local | Đọc, sửa, lưu, đọc lại main.c qua API IDE, mở tab HarnessKit, tìm symbol main thành công |
| SSH loopback | Đọc, sửa, lưu, đọc lại main.c qua URI vscode-remote thành công. Lượt đầu kiểm tra lệnh trước khi extension đăng ký xong. Thêm thời gian chờ trong probe rồi chạy lại đạt cả tab HarnessKit và symbol main. Log remote ghi nhận xử lý provider clangd và thực thi telide.skills |
| Gỡ | Chỉ mô phỏng apt-get -s remove telide, dự kiến gỡ một gói |

Bài thử kiểm tra tên tab và kiểm tra API HarnessKit độc lập, chưa xác nhận nội dung tab bằng mắt. Log remote có PendingMigrationError liên quan navigator trong bundle vscode-clangd dù xử lý symbol thành công. Cần kiểm tra tương thích. Kết nối loopback dùng cùng user và filesystem. Không kết luận cô lập giữa các tài khoản. Chưa kiểm thử host key bị thay đổi. GUI test dùng profile mới với defaults.json và CLI VSCodium trong /opt/telide. Launcher /usr/bin/telide được kiểm tra riêng bằng smoke.sh.
