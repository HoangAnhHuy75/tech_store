<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
- Dự án được phát triển với Backend sử dụng Spring Boot 4.1.1 và Next.js, cơ sở dữ liệu sử dụng PostgresSQL, Redis
- Frontend bao gồm:
+ Thư mục service chứa các file xử dụng axios để giao tiếp với backend
+ Thư mục lib bao gồm thư mục validations để kiểm tra dữ liệu form được gửi đến backend và file cấu hình axios
+ Thư mục hooks bao gồm các file để fetch dữ liệu (được sử dụng ở các useEffect trong page)
+ Thư mục stores sử dụng thư viện Zustand dùng để lưu trữ username, token, role ở localStorage
+ Thư mục component bao gồm các form để thực hiện thao tác CRUD
- Quy tắc code Frontend : 
+ Mọi file trong hooks đều được code dựa theo cấu trúc của file useCategory.tsx
+ Mọi file code trong lib/validations đều được code dựa theo cấu trúc file category.tsx
+ Mọi file trong services đều được code dựa theo cấu trúc file categoryService.tsx
+ Các form create, update trong components tùy theo bạn thiết kế
+ Các page thì gọi hooks theo cấu trúc của useCategory
