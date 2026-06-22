# Collaborative Full-Stack Kanban Workspace

Một ứng dụng quản lý công việc theo mô hình Kanban (tương tự Trello) được xây dựng với kiến trúc Full-Stack hiện đại. Hệ thống hỗ trợ làm việc nhóm thời gian thực (Real-time Collaboration), xử lý kéo thả mượt mà, và tuân thủ các tiêu chuẩn bảo mật nghiêm ngặt cấp Enterprise.


## Tính năng nổi bật

### 1. Real-time Collaboration (Socket.io)
* Đồng bộ hóa trạng thái bảng ngay lập tức giữa nhiều thiết bị khác nhau nhờ kết nối WebSockets hai chiều.
* Tự động phân chia Room theo `boardId`, đảm bảo các sự kiện di chuyển thẻ, thêm cột, hoặc bình luận chỉ phát sóng đúng đối tượng trong cùng phòng làm việc.

### 2. Enterprise-Grade Security
* **XSS Mitigation**: Token xác thực (JWT) được lưu trữ hoàn toàn dưới dạng `httpOnly Cookie` ở phía trình duyệt, khiến mã độc Javascript không thể tiếp cận và đánh cắp tài khoản.
* **CSRF Protection**: Cấu hình cơ chế Cookie `SameSite: 'lax'` kết hợp kiểm soát nghiêm ngặt cờ CORS `credentials: true`, chỉ cho phép các Domain được chỉ định danh tính giao tiếp với hệ thống.

### 3. Thao tác Kéo thả & Thuật toán Vị trí tối ưu
* Tích hợp mượt mà thư viện `@hello-pangea/dnd` cho trải nghiệm kéo thả thẻ (Card) giữa các cột không độ trễ.
* Áp dụng chiến lược **Optimistic UI Updates** (Cập nhật giao diện Client ngay lập tức và đồng bộ ngầm xuống Database phía sau).
* Thuật toán tính toán `position` động bằng số thực thập phân (`(vị trí trước + vị trí sau) / 2`), loại bỏ hoàn toàn bài toán sập hiệu năng hệ thống khi phải đánh lại số thứ tự (re-index) hàng loạt thẻ trong DB.

### 4. Quản lý Không gian làm việc nhóm
* Tạo và quản lý nhiều Bảng (Board) khác nhau trong một tài khoản.
* **Role-based Access Control**: Phân quyền chặt chẽ thông qua các Middleware tùy biến. Chỉ có Chủ bảng (Board Owner) mới có quyền mời, xóa thành viên, hoặc hủy bỏ thẻ.
* Gán thành viên chịu trách nhiệm trực tiếp vào từng đầu việc cụ thể (**Assign Members**).

### 5. Tương tác Thẻ chi tiết (Card Modal Popover)
* Chỉnh sửa nhanh Tiêu đề, Mô tả chi tiết (Description) của thẻ việc.
* Hệ thống quản lý Nhãn màu (**Labels/Tags Panel**) đi kèm bảng chọn mã màu chuyên nghiệp.
* Luồng Activity/Comment thời gian thực, tự động gộp dữ liệu thành viên (JOIN Queries) để hiển thị Avatar trực quan.

---

## Công nghệ sử dụng

**Frontend:**
* **Core**: React 18, React Router DOM v6
* **Styling**: Tailwind CSS
* **Interactions**: `@hello-pangea/dnd` (Drag and Drop)
* **Icons**: Lucide React
* **Real-time client**: Socket.io-client

**Backend:**
* **Runtime**: Node.js (Express.js)
* **Real-time server**: Socket.io
* **Authentication**: JSON Web Token (JWT), `bcryptjs`
* **Parsing**: `cookie-parser`, `cors`

**Database:**
* **RDBMS**: PostgreSQL (Kết nối qua Connection Pool, tối ưu hóa xử lý truy vấn đồng thời bằng Raw SQL)

---

## Cấu trúc Cơ sở dữ liệu (Database Schema)

Ứng dụng sử dụng cơ sở dữ liệu quan hệ PostgreSQL với các bảng được liên kết chặt chẽ:
* `users`: Lưu trữ thông tin tài khoản, mật khẩu băm mã hóa, link ảnh đại diện.
* `boards`: Quản lý các bảng công việc và ID của người tạo (`owner_id`).
* `columns`: Các cột trạng thái (To Do, In Progress, Done...) thuộc về một bảng, định vị bằng cột `position`.
* `cards`: Các thẻ công việc chứa thông tin nhãn màu, tiến độ (`progress`), nội dung và cột cha liên kết.
* `comments`: Lưu trữ nội dung bình luận của từng thành viên trong thẻ việc.
* `board_members`: Bảng trung gian xử lý mối quan hệ nhiều-nhiều (N-N) phục vụ tính năng mời thành viên vào bảng.
* `card_assignees`: Bảng trung gian gán nhân sự chịu trách nhiệm cho từng thẻ công việc cụ thể.

---

## Hướng dẫn cài đặt và chạy dự án

### Điều kiện tiên quyết
* Đã cài đặt [Node.js](https://nodejs.org/) (Phiên bản 16 trở lên)
* Đã cài đặt và khởi chạy [PostgreSQL Server](https://www.postgresql.org/)
* Đã clone thư mục về máy

### 1. Cài đặt Backend
Di chuyển vào thư mục backend:

```bash
cd backend
npm install
```

Khởi chạy server:

```bash
npm run dev
```

### 2. Cài đặt Frontend
Di chuyển vào thư mục frontend:

```bash
cd frontend
npm install
```

Khởi chạy frontend:

```bash
npm run dev
```