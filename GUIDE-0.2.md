> 0.2.2 · Danh sách Sessions cao 176 px ở thanh bên dọc khi hiện tiêu đề. Bấm tiêu đề để thu vùng, mũi tên để thu nhóm. patch-sessions.py sửa hai getter trong workbench VSCodium khi build. Cần thử lại sau mỗi lần cập nhật upstream. Kiểm tra bằng node test-sessions-layout.js /opt/telide/resources/app. Chưa chạy lại GUI bản này.

> Phiên bản 0.2.1 mở Explorer khi vào workspace lần đầu. Mặc định mới áp dụng cho profile mới. Dùng Ctrl+Shift+E để hiện Explorer bất kỳ lúc nào.

# TelIDE 0.2.0~internal1 · Thử nội bộ

Ubuntu 24.04 amd64. Chưa dùng với dữ liệu thật. Tên TelIDE là tạm thời. Cấu hình Cloud AI mặc định tắt, chưa cưỡng chế chặn Internet. Chưa phát hành công khai. Xem LICENSE-REVIEW.md. Bản 0.2 giữ nguyên các phụ thuộc đã duyệt nội bộ, thêm tiện ích C dùng syscall Linux, extension UI và bản vá Open Remote - SSH MIT cho thông báo xác thực multiplexing của OpenSSH.

## Cài và gỡ

    sha256sum -c package-0.2.2.sha256
    sudo apt install ./telide-0.2.2-amd64.deb
    telide

Đóng các cửa sổ trước khi nâng cấp. Để gỡ, dùng sudo apt remove telide. Lệnh giữ dữ liệu, cấu hình và thư mục server. APT cần kho phụ thuộc hệ thống. Khi build từ nguồn, xem README.md, cài thêm GCC và Linux headers. Gói mới mang tên telide-0.2.2-amd64.deb.

## SSH

1. Quản trị viên cấp tài khoản Linux và xác minh host key qua kênh tin cậy. Cài host key vào known_hosts đúng host và port. SSH server phải cho phép forward, xác thực đã chọn và có Bash, tar, gzip, Linux amd64 tương thích Ubuntu 24.04.
2. Trong Local bấm Đăng nhập trên thanh trạng thái hoặc Ctrl+Shift+P → TelIDE: Đăng nhập SSH. Điền hostname (DNS hoặc IPv4), cổng, user, chọn mật khẩu hoặc khóa. Mật khẩu được nhập trực tiếp tại prompt OpenSSH trong terminal, không hiện ký tự. Không nhập mật khẩu vào khung chat.
3. Khi đúng, công cụ chuẩn bị ~/.telide-server-v2, tạo ~/Data/<user> với quyền 700 và mở cửa sổ Remote. Terminal mới bắt đầu ở thư mục workspace theo mặc định. Cần dự trù khoảng 650 MB trở lên cho runtime, chưa tính index. Cấu hình shell riêng có thể thay đổi cwd.
4. TelIDE dùng OpenSSH native, đặt remote.SSH.configFile trỏ đến ~/.telide/ssh/config trong profile TelIDE và không ghi đè khi có đường dẫn tùy chỉnh khác. Chỉ lưu thông tin kết nối, không lưu mật khẩu. Socket ControlMaster riêng được tái sử dụng khi còn hiệu lực, giữ 60 giây sau khi hết kết nối. Không có yêu cầu nhập lại mật khẩu cho từng tab. Dùng ssh -F ~/.telide/ssh/config -O exit ALIAS để kết thúc master khi đã đóng mọi phiên liên quan.

## Nhiều tab Claude trong một session

- Bấm + Session ở thanh trạng thái. Đặt tên như SCTP hoặc QA. Mỗi nhóm có một tab điều hướng và nằm trong Explorer → TelIDE · Sessions.
- Khi chính sách cho phép và extension đúng bản 2.1.358 đã hoạt động, bấm Mở tab Claude Code nhiều lần. Mỗi lần gọi lệnh chính thức Claude Code: Open in New Tab. Dùng nút này để TelIDE theo dõi tab. Tab mở trực tiếp từ Claude không tự gán nhóm.
- Chọn tên tab con để trở lại đúng cuộc hội thoại. Chuyển nhóm không đóng, không gửi lệnh dừng và không tạo lại tab trước. Nút đóng tab trong IDE có thể làm gián đoạn tác vụ.
- Menu chuột phải trên nhóm cho phép đổi tên, ghim, lưu trữ hoặc xóa nhóm trống. Tìm session để mở lại nhóm đã lưu trữ. Tên nhóm lưu theo workspace của profile. Liên kết tab con chỉ tồn tại trong cửa sổ hiện tại. Đổi tên tab con chỉ đổi nhãn trong nhóm. Không sao chép nội dung hội thoại hoặc credential Claude.
- Bản .deb không chứa Claude. Chính sách thật chưa được duyệt nên không bật Claude trong bản giao. Mở tab khi bị chặn sẽ có thông báo. Chưa tự cài hoặc xác minh Claude remote, chưa kiểm thử hội thoại sau khi thoát IDE. Không có dịch vụ duy trì agent khi mất kết nối.

## Quota trên máy thử nghiệm

Admin quản lý /etc/telide/admin-config.json, owner root, mode 0600. File mẫu minh họa 50 GB mặc định và 80 GB cho developer01, không áp dụng tự động. Dùng GB thập phân. User chỉ thấy dung lượng của mình nếu đọc được quota, cập nhật mỗi 60 giây khi extension workspace được phép chạy.

Yêu cầu Linux có quotactl_fd, filesystem hỗ trợ và đã bật thực thi user quota. Tài khoản đã tồn tại, home chuẩn /home/<user>, Data cùng filesystem. Cài thủ công sau phê duyệt của quản trị viên trên máy thử. Không ghi đè cấu hình đang dùng.

    gcc -O2 core/quota.c -o /tmp/telide-quota-lab
    sudo install -d -m755 /usr/local/lib/telide /etc/telide
    sudo install -m755 /tmp/telide-quota-lab /usr/local/lib/telide/quota
    sudo install -m755 server/apply /usr/local/lib/telide/apply
    sudo install -m600 server/admin-config.example.json /etc/telide/admin-config.json
    sudo /usr/local/lib/telide/apply --check developer01

Sau khi kiểm tra giá trị, --apply thay quyền home, Data và thư mục cá nhân thành 700, đặt cả soft/hard limit theo UID trên toàn filesystem chứa home. Áp dụng cả file tạo qua terminal. Không dùng khi đang chia sẻ thư mục home. Sao lưu giới hạn và quyền cũ trước khi đổi. --check chỉ đọc cấu hình và kiểm tra đường dẫn, không xác minh kernel. Nếu lỗi khi áp dụng quota, quyền thư mục có thể đã đổi. Không tự mount, bật quota, tạo tài khoản hay thay đổi server thật. Không đặt setuid cho tiện ích. Muốn gỡ phía server, quản trị viên khôi phục hạn mức và quyền cũ bằng công cụ filesystem của máy, sau đó ngừng dùng helper. Gỡ client không xóa quota.

## Phạm vi kiểm thử

Thử trong Ubuntu 24.04 Docker, Xvfb với sandbox và workspace trust tắt riêng cho test. Cài bản 0.1 trước rồi đưa các thành phần 0.2 vào lab để thử trước khi đóng gói. Không phải nghiệm thu lại toàn bộ trên Desktop sạch.

- Container chỉ có loopback. Dùng extension chính thức tải riêng từ Open VSX có SHA-256 0a24ccfbbd3d136fef99d8f7a0db74e047469b2f93ae963c1a08e86a706383f0, cho phép tạm trong lab, không đăng nhập. probe/sessions.js mở hai nhóm, ba tab, quay lại đúng đối tượng tab đầu, xác nhận còn ba tab. Ảnh chụp từ Extension Development Host. Không có tác vụ AI thật.
- Thử OpenSSH qua PTY với password tạm, chạy helper connect. Đã kiểm tra tạo thư mục, mở Remote qua alias bằng cấu hình native, probe/remote.js xác nhận pwd của terminal. Chưa tự động nhấp qua toàn bộ form đăng nhập. Kiểm tra quyền đọc hai tài khoản và cấu hình admin đạt.
- --check đọc đúng 8 GB mẫu. Kernel container từ chối quotactl_fd. Chưa chứng minh vượt quota bị chặn, chưa thử quota trên host thật. CPU/RAM và agent nền không nằm trong bản bổ sung này.
