# Nhật ký bản 0.1

Link chạy: https://cntt-3-aidd-session08-btvn.vercel.app/
Dịch vụ dùng: Vercel
Commit gắn tag v0.1: `v0.1` (xem `git show-ref --tags v0.1`)

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1: Khởi tạo mã nguồn nền và cài phụ thuộc | Đưa mã nguồn ứng dụng đặt phòng vào `homework-session-08` và cài `npm` | Chạy `npm.cmd install` và kiểm tra cấu trúc thư mục, commit `9c158ba` | Đạt | Không có |
| Task 2: Chặn giới hạn 14 ngày và ngày quá khứ ở máy chủ | Tạo `shared/dateUtils.js` và kiểm tra ngày ở `POST /api/bookings` và `PATCH /api/bookings/:id/reschedule` | Chạy unit test cho `validateBookingDate` và integration test gọi trực tiếp HTTP tới `server/index.js`, commit `8f36fef` | Đạt | Không có |
| Task 3: Kiểm tra ngày, gợi ý giới hạn và báo lỗi tiếng Việt trên giao diện | Cập nhật `BookingForm.jsx`, `MyBookings.jsx`, `styles.css` (mặc định hôm nay, `min`/`max`, gợi ý ngày xa nhất, báo lỗi tiếng Việt) | Chạy `npm.cmd run build` (33 modules thành công) và kiểm tra mã nguồn hiển thị, commit `d0a608c` | Đạt | Không có |
| Task 4: Chuẩn bị bản chạy một tiến trình & cấu hình deploy | Cập nhật `package.json`, `server/index.js`, `server/db.js`, thêm `api/index.js`, `vercel.json` và `docs/deploy.md` | Chạy `npm.cmd run build` và `npm.cmd start` với `PORT=5299`, kiểm tra `/` và `/api/...` | Đạt | Lần deploy Vercel đầu thiếu adapter `/api` nên đã bổ sung `api/index.js` và `vercel.json` |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| Đặt phòng ngày hôm nay được | Đạt (API `POST /api/bookings` trả 201) | Đạt (đã kiểm trên `https://cntt-3-aidd-session08-btvn.vercel.app/api/bookings` trả 201) |
| Đặt phòng ngày thứ 14 kể từ hôm nay được | Đạt (API `POST /api/bookings` trả 201) | Đạt (đã kiểm trên Vercel trả 201) |
| Đặt phòng ngày đã qua bị từ chối và báo rõ không thể đặt ngày trong quá khứ | Đạt (API trả 400: `Không thể đặt ngày trong quá khứ`) | Đạt (đã kiểm trên Vercel trả 400: `Không thể đặt ngày trong quá khứ`) |
| Đặt phòng ngày quá xa (ngày thứ 15+) bị từ chối và ghi rõ ngày xa nhất còn đặt được | Đạt (API trả 400 kèm ngày xa nhất dạng `Thứ Tư, 30/12`) | Đạt (đã kiểm trên Vercel trả 400 kèm `Thứ Tư, 30/12`) |
| Lịch đã đặt từ trước (xa hơn 14 ngày) vẫn giữ nguyên | Đạt (`GET /api/bookings` vẫn trả về lịch > 14 ngày) | Đạt (`GET /api/bookings` trên Vercel trả 200 với dữ liệu SQLite) |
| Đổi giờ lịch đã đặt từ trước (> 14 ngày, ngày không đổi) không bị chặn; lịch ngày đã qua vẫn bị từ chối | Đạt (`PATCH /api/bookings/:id/reschedule` trả 200 với lịch tương lai > 14 ngày, trả 400 với lịch quá khứ) | Đạt (cùng mã nguồn `server/index.js` chạy trên `/api/index.js` Vercel; đã kiểm ở máy và kiểm live `/api` trên Vercel hoạt động) |
| Gửi yêu cầu trực tiếp lên máy chủ vẫn kiểm tra và từ chối | Đạt (đã kiểm trực tiếp qua `fetch` tới `http://localhost:5191`) | Đạt (đã kiểm trực tiếp qua `fetch` tới `https://cntt-3-aidd-session08-btvn.vercel.app/api/bookings`) |

## Cách quay lại bản trước

- Dùng `git log --oneline` để xem lịch sử commit; quay lại bản nền trước khi thêm tính năng bằng `git checkout 9c158ba` hoặc tạo commit hoàn tác bằng `git revert d0a608c 8f36fef`. Trên Vercel có thể chọn **Deployments → Instant Rollback** về bản deploy trước.

## Giới hạn người dùng thử cần biết

- Trên môi trường miễn phí (Vercel serverless dùng `/tmp/data.db` hoặc Render gói Free), dữ liệu SQLite không được lưu bền vững giữa các lần cold start / ngủ / deploy lại và sẽ quay về dữ liệu mẫu ban đầu.
