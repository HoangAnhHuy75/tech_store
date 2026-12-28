# TechStore

TechStore là ứng dụng web thương mại điện tử theo mô hình client–server. Repository gồm frontend Next.js, backend Spring Boot và các dịch vụ PostgreSQL, Redis; ảnh sản phẩm được lưu trên Cloudinary.

## Tính năng

- Duyệt sản phẩm, danh mục và thông số kỹ thuật.
- Đăng ký, đăng nhập và xác thực bằng access token/refresh token.
- Giỏ hàng, xem trước và tạo đơn hàng; áp dụng voucher và quy tắc khuyến mãi.
- Thanh toán COD hoặc chuyển khoản qua SePay webhook.
- Quản lý sản phẩm, danh mục, người dùng, chiến dịch và voucher qua giao diện quản trị.
- Tải ảnh sản phẩm lên Cloudinary.
- Nhắn tin thời gian thực qua WebSocket/STOMP.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Axios, Zustand |
| Backend | Java 21, Spring Boot 4.1.1, Spring Web, Spring Security, Spring Data JPA/Redis |
| Cơ sở dữ liệu | PostgreSQL 16 |
| Cache và khóa phân tán | Redis 7 |
| Lưu trữ ảnh | Cloudinary |
| Thanh toán | SePay webhook |

## Cấu trúc repository

```text
techstore/
├── docs/                    # Tài liệu kiến trúc và cơ sở dữ liệu
├── techstore_backend/       # REST API Spring Boot
├── techstore_frontend/      # Ứng dụng Next.js
├── docker-compose.yaml      # PostgreSQL và Redis
└── .env.example             # Mẫu cấu hình dịch vụ
```

Backend tổ chức theo module nghiệp vụ trong `techstore_backend/src/main/java/com/techstore/techstore_backend/modules` (auth, user, product, category, order, campaign, rule, voucher, payment, message...). Mỗi module thường có controller, service, repository, entity và DTO. Phần cấu hình và xử lý dùng chung nằm trong `shared`.

Frontend dùng Next.js App Router: `app/` chứa các trang cửa hàng, thanh toán và quản trị; `components/` chứa giao diện; `services/` gọi API backend; `hooks/` và `stores/` quản lý logic và trạng thái giao diện.

Xem thêm [kiến trúc hệ thống](docs/architecture.md) và [tài liệu cơ sở dữ liệu](docs/database.md).

## Yêu cầu

- Node.js tương thích với Next.js 16 và npm
- JDK 21 (hoặc dùng Maven Wrapper đi kèm backend)
- Docker Desktop/Engine và Docker Compose
- Tài khoản Cloudinary để tải ảnh lên
- Thông tin tích hợp SePay nếu cần kiểm thử thanh toán webhook

## Chạy môi trường phát triển

### 1. Cấu hình dịch vụ dữ liệu

Từ thư mục gốc repository, tạo `.env` từ mẫu và điền cấu hình PostgreSQL, Redis cùng Cloudinary:

```powershell
Copy-Item .env.example .env
```

Điền ít nhất `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` và `REDIS_PORT`, sau đó khởi động PostgreSQL và Redis:

```powershell
docker compose up -d postgres redis
```

Backend mặc định kết nối PostgreSQL `localhost:5431/tech_store` và Redis `localhost:6378`. Cấu hình các giá trị trong `.env` và `techstore_backend/src/main/resources/application.yaml` sao cho tên database, thông tin đăng nhập và cổng khớp nhau. Docker Compose chỉ khởi động PostgreSQL và Redis; service backend trong Compose hiện đang được comment.

### 2. Chạy backend

Mở terminal tại `techstore_backend`:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend mặc định chạy tại `http://localhost:8080`, API có base path `/api/v1`. Có thể dùng `mvn spring-boot:run` nếu đã cài Maven.

Các nhóm API chính gồm `/auth`, `/users`, `/products`, `/images`, `/categories`, `/specifications`, `/orders`, `/vouchers`, `/user-vouchers`, `/campaigns`, `/rules`, `/roles`, `/permissions` và `/messages`. Phần lớn API yêu cầu JWT Bearer token; danh sách endpoint công khai được khai báo trong `SecurityConfig`.

### 3. Chạy frontend

Mở terminal khác tại `techstore_frontend`:

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000). Frontend hiện khai báo URL backend và WebSocket trực tiếp trong `techstore_frontend/lib/config.tsx` (`http://localhost:8080/api/v1` và `http://localhost:8080/ws`). Nếu backend chạy ở địa chỉ khác, cập nhật hai giá trị đó. CORS backend hiện cho phép origin `http://localhost:3000`.

Frontend có thể cấu hình thông tin hiển thị cho thanh toán SePay bằng `NEXT_PUBLIC_SEPAY_BANK`, `NEXT_PUBLIC_SEPAY_ACCOUNT`, `NEXT_PUBLIC_SEPAY_HOLDER` trong `techstore_frontend/.env.local`.

## API và WebSocket

- REST API: `http://localhost:8080/api/v1`
- STOMP/SockJS endpoint: `http://localhost:8080/ws`
- Client gửi tin nhắn tới `/app/chat` và đăng ký nhận tin tại `/user/queue/messages`.
- SePay webhook: `POST /api/v1/payments/sepay/webhook`, xác thực qua header `Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>`.

## Kiểm tra và build

Backend, từ `techstore_backend`:

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

Frontend, từ `techstore_frontend`:

```bash
npm run lint
npm run build
```

## Lưu ý cấu hình

- Không đưa `.env`, `.env.local` hoặc secrets vào Git. Dùng giá trị riêng cho PostgreSQL, JWT, Cloudinary và SePay trong từng môi trường.
- Một số giá trị bí mật và thông tin tích hợp đang có giá trị mặc định trực tiếp trong `application.yaml`; cần chuyển sang secrets/biến môi trường và thay đổi trước khi triển khai.
- Khi khởi động lần đầu, backend tự tạo tài khoản `admin` với mật khẩu mặc định `123456`. Đây là thiết lập phát triển cần được thay đổi trước khi dùng môi trường thật.
- Backend đang dùng Hibernate `ddl-auto: update` và bật log SQL; hãy rà soát cấu hình schema và logging trước khi triển khai.
- Cookie refresh token có cờ `Secure`, nên luồng refresh trên trình duyệt yêu cầu HTTPS.
