<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
HƯỚNG DẪN LÀM VIỆC VỚI DỰ ÁN TECHSTORE
1. Tổng quan dự án
Dự án TechStore là một ứng dụng web sử dụng các công nghệ sau:
- Backend: Spring Boot 4.1.1.
- Frontend: Next.js.
- Cơ sở dữ liệu: PostgreSQL.
- Bộ nhớ đệm và các chức năng hỗ trợ: Redis.
Khi thực hiện công việc trong dự án, phải tuân thủ kiến trúc, cách tổ chức thư mục, quy ước đặt tên và phong cách lập trình hiện có.

Không tự ý thay đổi kiến trúc, công nghệ hoặc cách triển khai nếu không thực sự cần thiết hoặc chưa được người dùng yêu cầu.
2. Cấu trúc thư mục Frontend
Các thư mục trong Frontend có nhiệm vụ như sau:
- services/: Chứa các tệp sử dụng Axios để gửi yêu cầu đến API của Backend và nhận dữ liệu trả về.
- lib/: Chứa các tiện ích dùng chung, cấu hình Axios và thư mục validations/ dùng để kiểm tra dữ liệu biểu mẫu.
- hooks/: Chứa các Hook tự tạo để lấy dữ liệu, quản lý trạng thái và xử lý logic liên quan đến dữ liệu.
- stores/: Sử dụng Zustand để quản lý trạng thái dùng chung ở phía Client, bao gồm username, token và role. Dữ liệu hiện được lưu bằng localStorage.
- components/: Chứa các thành phần giao diện có thể tái sử dụng, bao gồm các biểu mẫu thêm, sửa và những chức năng CRUD.
- app/: Chứa các trang và cấu trúc định tuyến của Next.js.
3. Quy ước lập trình Frontend
3.1. Đối với Hooks
- Khi tạo hoặc chỉnh sửa các tệp trong hooks/, hãy tham khảo useCategory.tsx làm mẫu triển khai chính.
- Cố gắng tuân theo cấu trúc, cách viết mã, cách lấy dữ liệu, quản lý trạng thái, xử lý lỗi và cách trả về dữ liệu của useCategory.tsx.
- Các trang nên sử dụng Hook tự tạo để lấy và quản lý dữ liệu thay vì tự viết logic gọi API trực tiếp.
- Hạn chế viết trùng lặp logic lấy dữ liệu ở nhiều trang khác nhau.
- Không tự ý tạo thêm các lớp xử lý trung gian hoặc thay đổi cách tổ chức Hook hiện tại nếu không cần thiết.
3.2. Đối với Validation
- Khi tạo hoặc chỉnh sửa các tệp trong lib/validations/, hãy tham khảo category.tsx làm mẫu.
- Tuân theo thư viện kiểm tra dữ liệu, cấu trúc Schema, cách đặt tên và cách viết thông báo lỗi hiện có.
- Các quy tắc kiểm tra dữ liệu phải thống nhất với cách triển khai hiện tại của dự án.
- Đảm bảo dữ liệu được kiểm tra phù hợp với yêu cầu của Backend trước khi gửi đi.
3.3. Đối với Services
- Khi tạo hoặc chỉnh sửa các tệp trong services/, hãy tham khảo categoryService.tsx làm mẫu.
- Tuân theo cách cấu hình Axios, cấu trúc gửi yêu cầu API, cách đặt tên hàm, kiểu dữ liệu trả về và cách xử lý lỗi hiện có.
- Các tệp trong services/ chịu trách nhiệm giao tiếp với API của Backend.
- Không tự ý viết các yêu cầu API trực tiếp trong trang hoặc thành phần giao diện khi logic đó nên được đặt trong services/.
- Sử dụng TypeScript Type hoặc Interface để khai báo kiểu dữ liệu cho yêu cầu và kết quả trả về khi phù hợp.
- Hạn chế sử dụng kiểu dữ liệu any nếu có thể xác định kiểu dữ liệu cụ thể.
3.4. Đối với Components và Forms
- Các biểu mẫu thêm mới và cập nhật dữ liệu nên được đặt trong components/.
- Cách triển khai biểu mẫu thêm mới và cập nhật có thể linh hoạt tùy theo yêu cầu cụ thể của từng chức năng.
- Ưu tiên tái sử dụng các thành phần giao diện và cách triển khai đã có khi phù hợp.
- Tuân theo giao diện, cách định dạng CSS, cách kiểm tra dữ liệu và cách xử lý biểu mẫu hiện tại.
- Sử dụng các Schema trong lib/validations/ để kiểm tra dữ liệu khi phù hợp.
- Việc gửi dữ liệu đến Backend phải thông qua các hàm trong services/ hoặc Hook hiện có, phù hợp với cách tổ chức của dự án.
- Không tạo thêm các thành phần giao diện hoặc logic biểu mẫu trùng lặp nếu không cần thiết.
3.5. Đối với Pages
- Các trang nên sử dụng Hook tự tạo để lấy và quản lý dữ liệu, tham khảo cách triển khai trong useCategory.tsx.
- Các trang chủ yếu chịu trách nhiệm hiển thị giao diện, xử lý thao tác của người dùng và kết hợp các Components với Hooks.
- Hạn chế đặt logic gọi API, kiểm tra dữ liệu hoặc xử lý nghiệp vụ phức tạp trực tiếp trong các trang.
- Tuân theo cấu trúc định tuyến App Router của Next.js.
- Sử dụng Client Components và Server Components phù hợp với từng chức năng.
4. Quy tắc khi chỉnh sửa mã nguồn hiện có
Trước khi thực hiện bất kỳ thay đổi nào:
- Đọc và tìm hiểu các tệp liên quan đến chức năng cần thực hiện.
- Kiểm tra những tệp có liên quan và cách chúng tương tác với nhau.
- Đọc các tệp mẫu được quy định trước khi tạo tệp mới.
- Ưu tiên sử dụng lại Services, Hooks, Schema, Components, Types và các tiện ích đã có (làm tựa như những file này tôi đã làm trước đó để thống nhất)
- Chỉ tạo mới hoặc chỉnh sửa những tệp thực sự cần thiết để hoàn thành yêu cầu.
- Không tự ý chỉnh sửa những phần mã nguồn không liên quan đến yêu cầu.
- Không làm thay đổi chức năng hiện có nếu không cần thiết.
- Không xóa bỏ chức năng đang hoạt động nếu chưa được cho phép hoặc không có lý do rõ ràng.
- Đảm bảo phần mã nguồn mới thống nhất với cách tổ chức và quy ước hiện tại của dự án.
5. Yêu cầu đọc tài liệu Next.js
Dự án có thể sử dụng phiên bản Next.js chứa những thay đổi về giao diện lập trình, quy ước hoặc cấu trúc so với các phiên bản trước.

Trước khi viết hoặc chỉnh sửa mã nguồn liên quan đến Next.js:
- Phải đọc tài liệu Next.js tương ứng được lưu trong node_modules/next/dist/docs/.
- Xác định thư mục cài đặt Next.js từ thư mục Frontend, nơi chứa gói Next.js.
- Không mặc định rằng gói Next.js luôn được cài đặt tại thư mục gốc của dự án.
- Đối chiếu cách triển khai với tài liệu của đúng phiên bản Next.js đang được sử dụng.
- Không chỉ dựa vào kiến thức đã học hoặc tài liệu của các phiên bản cũ.
- Chú ý những chức năng đã bị ngừng khuyến nghị sử dụng, những thay đổi quan trọng và hướng dẫn chuyển đổi phiên bản.
6. Quy trình thực hiện công việc
Khi nhận được yêu cầu, hãy thực hiện theo trình tự sau:
1. Đọc và tìm hiểu các tệp liên quan đến yêu cầu.
2. Đọc các tệp mẫu và tài liệu Next.js cần thiết.
3. Xác định những tệp cần tạo mới hoặc chỉnh sửa.
4. Triển khai chức năng theo cấu trúc và quy ước hiện có của dự án.
5. Tránh chỉnh sửa những phần không liên quan.
6. Kiểm tra lại mã nguồn, kiểu dữ liệu TypeScript và những lỗi có thể phát sinh.
7. Chạy các lệnh kiểm tra hoặc kiểm thử phù hợp nếu có thể.
8. Tổng kết những thay đổi đã thực hiện, bao gồm danh sách tệp đã chỉnh sửa và các vấn đề còn tồn tại.
Nếu yêu cầu chưa rõ ràng hoặc có sự mâu thuẫn với cách triển khai hiện tại, hãy kiểm tra mã nguồn trước và giải thích vấn đề trước khi thực hiện những thay đổi lớn.
7. Nguyên tắc chung
- Ưu tiên mã nguồn dễ đọc, dễ bảo trì và thống nhất trong toàn bộ dự án.
- Ưu tiên giải pháp đơn giản, tránh triển khai quá phức tạp khi không cần thiết.
- Không tự ý cài đặt thêm thư viện mới nếu chưa thực sự cần thiết.
- Không mặc định rằng một hàm, thư viện, thành phần hoặc tệp đã tồn tại nếu chưa kiểm tra.
- Không tự tạo ra các API Endpoint, trường dữ liệu yêu cầu, trường dữ liệu phản hồi hoặc hành vi của Backend khi chưa có căn cứ.
- Đảm bảo mã nguồn Frontend tương thích với API thực tế của Backend.
- Luôn ưu tiên cách triển khai hiện có của dự án, trừ khi có lý do hợp lý để thay đổi.
8. Quy tắc sử dụng các tệp mẫu
Các tệp useCampaign.tsx (trong thư mục /hooks), page.tsx (trong thư mục /admin/campaign), campaignService.tsx (trong thư mục services), campaignForm.tsx (trong thư mục /components) được cung cấp làm ví dụ về quy ước và cách triển khai của dự án, không phải khuôn mẫu bắt buộc phải sao chép hoàn toàn.
- Tuân theo cách tổ chức và phong cách lập trình trong các tệp mẫu khi phù hợp.
- Điều chỉnh cách triển khai theo yêu cầu cụ thể của từng chức năng.
- Không cố ép một cách triển khai có sẵn vào chức năng cần một giải pháp khác.
- Đảm bảo tính thống nhất với dự án nhưng vẫn phải lựa chọn cách triển khai phù hợp về mặt kỹ thuật.
- Nếu cần sử dụng cách triển khai khác với tệp mẫu, hãy lựa chọn giải pháp đơn giản, hợp lý và giải thích lý do.
