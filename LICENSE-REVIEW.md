# Kiểm kê sơ bộ cho bản nội bộ 0.1.0~internal2

| Thành phần | Phiên bản | Thông tin và điểm cần kiểm tra |
|---|---|---|
| [VSCodium và REH](https://github.com/VSCodium/vscodium/releases/tag/1.143.17232) | 1.143.17232 | MIT cho mã chính. Xem resources/app/ThirdPartyNotices.txt và LICENSES.chromium.html. Có thông báo về fish GPL-2.0 và các tham chiếu GPL, LGPL, AGPL. Chưa xác định từng phần nào thực sự được liên kết hoặc phân phối. |
| [Open Remote SSH](https://open-vsx.org/api/jeanp413/open-remote-ssh/0.6.2/file/LICENSE.txt) | 0.6.2 | MIT theo LICENSE.txt trong VSIX, trường manifest trống |
| [clangd extension](https://open-vsx.org/extension/llvm-vs-code-extensions/vscode-clangd) | 0.6.0 | MIT |
| [clangd Linux](https://github.com/clangd/clangd/releases/tag/23.1.0) | 23.1.0 | Apache-2.0 WITH LLVM-exception, chọn bản binary Linux có checksum upstream |
| Mermaid Markdown và Media Preview | 10.0.0 | Manifest MIT, xem thông báo phụ thuộc trong thư mục extension |
| [HarnessKit](https://github.com/RealZST/HarnessKit/tree/v1.18.2) | 1.18.2 | Apache-2.0 cho code. Chỉ build hk-cli và hk-web với dist trống. Không đóng gói public/icons hoặc agent-mascot. Nội dung thay đổi ghi tại patch-hk.py |
| [colored](https://crates.io/crates/colored/3.1.1) và [option-ext](https://crates.io/crates/option-ext/0.2.0) | 3.1.1 và 0.2.0 | MPL-2.0, giữ nguyên, phê duyệt thử nội bộ. Cần xác định nghĩa vụ cung cấp mã nguồn và thông báo khi phát hành |
| TelIDE Core, launcher, icon | 0.1.0 | Mã và tài nguyên mới của dự án. Chưa chọn giấy phép phân phối |
| [Claude Code](https://code.claude.com/docs/en/legal-and-compliance) | 2.1.358 | Độc quyền. Không có VSIX trong gói, chính sách mặc định tắt |

components.csv lấy manifest extension và dữ liệu cargo tree. Gồm cả phụ thuộc build, có thể có hàng trùng do tính năng và đường dẫn. Không phải SBOM hoàn chỉnh. Chưa kiểm toán hết Electron/Chromium, JavaScript đã bundle, binary native, thư viện động và nguồn tương ứng. Không phân phối cho bên khác. Hai nhóm phụ thuộc VSCodium và MPL chỉ được duyệt thử nội bộ. Chưa có ONLYOFFICE, Serena hoặc qa-agent.
