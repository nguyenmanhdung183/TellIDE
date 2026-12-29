# TelIDE 0.2.2 · Ubuntu amd64 · Thử nội bộ

## Chọn nơi sửa

| Thành phần | Mã nguồn |
|---|---|
| VSCodium 1.143.17232 | [Build và cấu hình](upstream/vscodium) · [Bản vá](upstream/vscodium/patches) |
| Code OSS 1.143.1 | [Mã TypeScript](upstream/vscode/src) · [Extension tích hợp](upstream/vscode/extensions) |
| Giao diện IDE | [Sidebar](upstream/vscode/src/vs/workbench/browser/parts/sidebar) · [Editor](upstream/vscode/src/vs/workbench/browser/parts/editor) · [Thanh trạng thái](upstream/vscode/src/vs/workbench/browser/parts/statusbar) |
| TelIDE | [Sessions và đăng nhập](ui) · [HarnessKit và quota](core) · [Cấu hình](defaults.json) · [Máy chủ](server) |

## Tùy biến lõi IDE

    GIT_LFS_SKIP_SMUDGE=1 git clone https://github.com/nguyenmanhdung183/TellIDE.git
    cd TellIDE
    bash prepare-source.sh

Gói ZIP lớn không cần thiết khi chỉnh mã. Hai cây mã nguồn nằm trực tiếp trong repo. Sửa trong upstream/vscode và upstream/vscodium. Script lấy nội dung hiện tại của các file được Git theo dõi, kể cả thay đổi chưa commit. Dùng git add cho file mới trước khi chạy lại script. Cần Bash, Git, tar, jq và coreutils cho bước chuẩn bị.

Script in ra lệnh chạy dev/build.sh -s trong bản sao tạm. Chỉ chạy lệnh đó trong bản sao, vì script upstream có bước đặt lại cây Git. Mỗi lần sửa, chạy lại prepare-source.sh từ repo chính. Xem [yêu cầu build Linux](upstream/vscodium/docs/howto-build.md) và [phiên bản Node.js](upstream/vscode/.nvmrc). Cần chuẩn bị các phụ thuộc riêng, bao gồm Electron và npm. Đã kiểm tra bước tạo bản sao, chưa biên dịch trọn bộ IDE từ nguồn. Kết quả build upstream chưa tự tích hợp các phần TelIDE trong ui và core.

Nguồn [VSCodium](https://github.com/VSCodium/vscodium/tree/ca7f7b44b5e5c3faa663f6cdc043998f71936653) chỉ định [Code OSS](https://github.com/microsoft/vscode/tree/e646868227c3e3a9e3f24277c8c7220be42c0be7) trong [stable.json](upstream/vscodium/upstream/stable.json). Đã lược [98 tệp cache kiểm thử Copilot](upstream/omitted-test-cache.txt) lưu bằng Git LFS ở upstream. Các bài thử phụ thuộc cache này cần khôi phục dữ liệu từ repo gốc.

## Đóng gói nhanh và offline

[Tải bộ ZIP offline](./TelIDE-0.2.2-offline.zip) bằng Download raw file trên GitHub. Nếu đã clone, cài Git LFS và chạy lệnh sau từ thư mục repo.

    git lfs pull
    sha256sum -c offline-zip.sha256
    unzip TelIDE-0.2.2-offline.zip
    cd telide-offline
    cat OFFLINE.md
    bash build.sh

ZIP là bản chụp 0.2.2. Cả ZIP lẫn build.sh ở thư mục gốc sử dụng binary VSCodium đã biên dịch sẵn, không lấy thay đổi trong upstream/. Xem [hướng dẫn TelIDE](GUIDE-0.2.md) và [giấy phép](LICENSE-REVIEW.md). Chỉ dùng nội bộ.

---

> Bản 0.2 xem [hướng dẫn mới](GUIDE-0.2.md). Nội dung dưới đây ghi lại phiên bản 0.1.

# TelIDE 0.1.0~internal2

Bản thử nghiệm giai đoạn 1, chỉ dùng nội bộ với dữ liệu giả lập. Tên TelIDE và Ubuntu 24.04 amd64 là lựa chọn tạm. Chưa được phép phát hành. Không đưa mã nguồn nhạy cảm vào bản thử. Chưa có biện pháp cưỡng chế cách ly Internet. Chỉ thử trong mạng lab có kiểm soát đường ra. Không dùng tùy chọn tắt sandbox của bài test trên máy thật.

## Cài và gỡ

Lưu package.sha256 và telide-internal-amd64.deb cùng thư mục. Trên máy Ubuntu amd64 dùng tài khoản thường có quyền sudo, chạy

    sha256sum -c package.sha256
    sudo apt install ./telide-internal-amd64.deb
    telide

APT cần kho Ubuntu hoặc kho nội bộ chứa thư viện hệ thống. Gói chưa ký. So sánh checksum qua kênh tin cậy. Chọn File → Open Folder, chỉ tin cậy thư mục đã kiểm tra. Mở file .c trong dự án có compile_commands.json. Dùng Ctrl+Shift+V xem Markdown có khối mermaid. Mở HarnessKit qua thanh trạng thái hoặc Ctrl+Shift+P → TelIDE: HarnessKit. Tab hiện chỉ quét và liệt kê cấu hình. Quét cập nhật cơ sở dữ liệu cá nhân ~/.harnesskit/metadata.db. Hãy dùng tài khoản thử mới. Không có mascot upstream.

Muốn gỡ, đóng IDE rồi chạy

    sudo apt remove telide

Gỡ gói giữ dữ liệu người dùng, cấu hình quản trị, repository và phần đã cài trên server. Không tự xóa ~/.telide, ~/.config/TelIDE, ~/.local/state/TelIDE, ~/.harnesskit hoặc ~/.telide-server. Không dùng apt purge nếu cần giữ cấu hình hệ thống.

## SSH

Chỉ chuẩn bị trên server thử nghiệm đã được cấp quyền. Server phải có Linux amd64, Bash, tar, gzip, thư viện tương thích Ubuntu 24.04, đủ đĩa và SSH cho phép chuyển tiếp. Khai báo alias trong ~/.ssh/config, dùng khóa riêng có passphrase và ssh-agent. Đưa host key đã xác minh qua kênh quản trị vào known_hosts. Không chấp nhận host key lấy từ mạng mà chưa đối chiếu.

    Host telide-lab
        HostName lab.example.internal
        User developer
        Port 22
        IdentityFile ~/.ssh/id_ed25519
        IdentitiesOnly yes
        StrictHostKeyChecking yes
        ForwardAgent no

Chạy một lần cho mỗi tài khoản và máy chủ

    telide-ssh telide-lab

Lệnh ghi remote host và bộ công cụ vào ~/.telide-server/bin/<commit> qua SSH. Không chạy bằng root. Dừng nếu đích tồn tại thiếu marker phiên bản. Chưa tối ưu truyền lại và chưa có nâng cấp thư mục cũ. Trong IDE chọn Remote-SSH: Connect to Host... rồi telide-lab. Khi chưa chạy bước chuẩn bị, Remote SSH có thể cố tải từ Internet. Không dùng tính năng này trên server thật chưa được duyệt.

## Chính sách

/etc/telide/policy.json đặt allowCloud=false. Launcher vô hiệu hóa Claude và không tải VSIX khi chính sách tắt. Không có Claude trong gói. Nhánh tải cục bộ kiểm tra SHA-256 cho 2.1.358 linux-x64, chưa thử với tài khoản thật. Không bật trước khi kiểm tra lưu credential, chặn truy cập ngoài chính sách và phê duyệt dữ liệu. Chưa tự cài Claude remote. Gallery Open VSX đã bỏ trong cấu hình bản lab. Có thể cài VSIX đã kiểm tra qua Extensions → Install from VSIX. Chưa cưỡng chế danh sách cho phép. Các mặc định chỉ được tạo nếu chưa có settings.json, không phải chính sách bất biến. Không có bảo vệ đầy đủ trước agent tự ghi file.

## Build từ mã nguồn

Cần Linux amd64, Bash, Docker, Python 3, curl, jq, unzip, tar, ImageMagick, dpkg-deb có zstd và Node.js cho test. Chạy ở thư mục chứa build.sh trong môi trường build biệt lập, không có dữ liệu sản xuất.

    bash fetch.sh
    docker run -d --name telide-rust -w /src rust:slim-bookworm@sha256:caa025454039d15b7ee1b7b546feda744fd691614fb9a9299c92b33459e0d7de sleep 7200
    docker cp /etc/ssl/certs/ca-certificates.crt telide-rust:/tmp/ca.crt
    docker exec telide-rust sh -c 'apt-get update && apt-get install -y --no-install-recommends make pkg-config libssl-dev g++'
    bash hk.sh
    node test.js
    node auth-test.js
    bash build.sh
    sha256sum telide-internal-amd64.deb

Không cần npm frontend. patch-hk.py thay đổi hk serve để lấy token từ stdin, chỉ bind loopback port 0, bỏ in token và bỏ đối chiếu marketplace sau scan. Bản hk này dành cho extension đi kèm. Dùng dpkg-deb để tùy biến binary VSCodium chính thức. Chưa build toàn bộ Electron từ source. build.sh giữ thư mục staging ở /tmp. Chưa đảm bảo build lặp lại cùng checksum.

## Kiểm thử riêng trong container mới

    docker run -d --name telide-clean ubuntu:24.04 sleep 5400
    docker cp telide-internal-amd64.deb telide-clean:/tmp/tel.deb
    docker exec telide-clean apt-get update
    docker exec telide-clean env DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends /tmp/tel.deb
    bash lab.sh

lab.sh chỉ dành cho container rỗng, tạo khóa thử, chạy sshd loopback và Xvfb với tài liệu giả. Không chạy test-gui.sh trên máy làm việc. Xem TESTS.md để biết những gì đã chạy thực tế.
