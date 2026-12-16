# Nhật ký bản 0.1

Link chạy: (chưa đưa lên mạng)
Dịch vụ dùng: (chưa chọn)
Commit gắn tag v0.1: (chưa gắn)

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1: Khởi tạo mã nguồn nền và cài phụ thuộc | Đưa mã nguồn ứng dụng đặt phòng vào `homework-session-08` và cài `npm` | Chạy `npm.cmd install` và kiểm tra cấu trúc thư mục, commit `9c158ba` | Đạt | Không có |
| Task 2: Chặn giới hạn 14 ngày và ngày quá khứ ở máy chủ | Tạo `shared/dateUtils.js` và kiểm tra ngày ở `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule` | Chạy unit test cho `validateBookingDate` và integration test gọi trực tiếp HTTP tới `server/index.js`, commit `8f36fef` | Đạt | Không có |
| Task 3: Kiểm tra ngày, gợi ý giới hạn và báo lỗi tiếng Việt trên giao diện | Cập nhật `BookingForm.jsx`, `MyBookings.jsx`, `styles.css` (mặc định hôm nay, `min`/`max`, gợi ý ngày xa nhất, báo lỗi tiếng Việt) | Chạy `npm.cmd run build` (33 modules thành công) và kiểm tra mã nguồn hiển thị, commit `d0a608c` | Đạt | Không có |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| Đặt phòng ngày hôm nay được | Đạt (API `POST /api/bookings` trả 201) | Chưa kiểm |
| Đặt phòng ngày thứ 14 kể từ hôm nay được | Đạt (API `POST /api/bookings` trả 201) | Chưa kiểm |
| Đặt phòng ngày đã qua bị từ chối và báo rõ không thể đặt ngày trong quá khứ | Đạt (API trả 400: `Không thể đặt ngày trong quá khứ`) | Chưa kiểm |
| Đặt phòng ngày quá xa (ngày thứ 15+) bị từ chối và ghi rõ ngày xa nhất còn đặt được | Đạt (API trả 400 kèm ngày xa nhất dạng `Thứ Tư, 30/12`) | Chưa kiểm |
| Lịch đã đặt từ trước (xa hơn 14 ngày) vẫn giữ nguyên | Đạt (`GET /api/bookings` vẫn trả về lịch > 14 ngày) | Chưa kiểm |
| Đổi giờ lịch đã đặt từ trước (> 14 ngày, ngày không đổi) không bị chặn; lịch ngày đã qua vẫn bị từ chối | Đạt (`PATCH /api/bookings/:id/reschedule` trả 200 với lịch tương lai > 14 ngày, trả 400 với lịch quá khứ) | Chưa kiểm |
| Gửi yêu cầu trực tiếp lên máy chủ vẫn kiểm tra và từ chối | Đạt (đã kiểm trực tiếp qua `fetch` tới `http://localhost:5191`) | Chưa kiểm |

## Cách quay lại bản trước

- Dùng `git log --oneline` để xem lịch sử commit; quay lại bản nền trước khi thêm tính năng bằng `git checkout 9c158ba` hoặc tạo commit hoàn tác bằng `git revert d0a608c 8f36fef`.

## Giới hạn người dùng thử cần biết

- Hiện mới kiểm ở máy; chưa chạy bản sản phẩm trên mạng. Khi đưa lên gói miễn phí (như Render), dữ liệu SQLite (`server/data.db`) sẽ quay về dữ liệu mẫu khi dịch vụ ngủ hoặc khởi động lại.
