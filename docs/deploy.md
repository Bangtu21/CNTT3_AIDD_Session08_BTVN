# Hướng dẫn đưa ứng dụng lên mạng (bản 0.1)

Ứng dụng chạy trong **một tiến trình Node.js duy nhất**: `npm run build` đóng gói giao diện vào `dist/`, sau đó `npm start` (`node server/index.js`) phục vụ cả giao diện tĩnh lẫn các API `/api/...` trên cổng lấy từ biến môi trường `PORT` (mặc định `5191` nếu không đặt `PORT`).

## 1. Yêu cầu môi trường

- **Node.js `>= 22.13.0`** (được khai báo trong `package.json` mục `engines.node`) vì máy chủ dùng mô-đun `node:sqlite` tích hợp sẵn của Node.

## 2. Chạy thử bản sản phẩm ở máy

```bash
npm install
npm run build
npm start
```

Mở trình duyệt tại `http://localhost:5191` (hoặc đặt biến môi trường `PORT`, ví dụ `PORT=3000 npm start`, rồi mở `http://localhost:3000`).

## 3. Các bước đưa lên mạng (ví dụ dùng Render – gói miễn phí)

1. Đẩy mã nguồn lên GitHub (gồm cả commit gắn tag `v0.1` sau khi đã hoàn tất).
2. Đăng nhập vào [Render](https://render.com) và chọn **New + → Web Service**.
3. Kết nối kho GitHub chứa dự án và chọn nhánh `main`.
4. Cấu hình dịch vụ:
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
5. Không cần tự thêm biến `PORT` (Render tự truyền `PORT` vào tiến trình Node).
6. Bấm **Create Web Service** và chờ build hoàn tất, sau đó mở đường dẫn `.onrender.com` được cấp để kiểm tra trên điện thoại/máy tính.

## 4. Giới hạn dữ liệu SQLite trên gói miễn phí

- Gói miễn phí của các dịch vụ như Render dùng **ổ đĩa tạm (ephemeral disk)** và tự cho dịch vụ **ngủ sau khoảng 15 phút** không có truy cập (lần mở lại sau đó mất khoảng 1 phút để khởi động).
- Mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại, tệp `server/data.db` sẽ bị xóa và ứng dụng sẽ tự khởi tạo lại **dữ liệu mẫu ban đầu** (3 phòng họp và các lịch mẫu trong `server/db.js`).
- Bản `0.1` chấp nhận hành vi quay về dữ liệu mẫu này; cần ghi chú rõ cho người dùng thử không lưu dữ liệu quan trọng lâu dài trên bản thử nghiệm miễn phí.

## 5. Cách quay lại bản trước (Rollback)

- **Cách 1 — Trên bảng điều khiển Render**: vào mục **Deploys** của Web Service, tìm bản deploy ổn định trước đó và bấm **Redeploy** (hoặc **Rollback to this deploy** nếu có).
- **Cách 2 — Qua Git**:
  1. Xem lịch sử commit bằng `git log --oneline`.
  2. Tạo commit hoàn tác thay đổi lỗi: `git revert <commit-hash>` (hoặc `git checkout <commit-hash>` để kiểm tra cục bộ).
  3. Đẩy lên GitHub (`git push origin main`) để dịch vụ tự build và chạy lại bản trước.
