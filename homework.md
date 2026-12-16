# Bài tập về nhà Session 08: Từ plan đến bản 0.1 trên mạng

Được dùng AI (Antigravity). Không cần tự gõ code. Thời gian khoảng 3 giờ.

## Tình huống

Spec và plan của bạn (Session 07) đã duyệt. Giờ biến chúng thành tính năng chạy được và đưa lên một địa chỉ người khác mở được.

## Đầu vào

Repo của bạn, có `AGENTS.md`, `docs/specs/...` và `docs/plans/...`.

## Việc cần làm

1. **Làm theo plan, từng task một.** Mỗi task: cho agent làm, bạn kiểm theo mục "cách kiểm", đạt thì commit rồi mới sang task sau. Ghi vào `release-log.md`.
2. **Đối chiếu spec.** Tự bấm từng tiêu chí nghiệm thu, đánh dấu đạt hoặc chưa đạt. Build thành công không tính là đã kiểm.
3. **Chuẩn bị bản chạy thật.** Dùng câu trong `prompt-deploy.txt` để agent làm app chạy được trên một dịch vụ web và viết `docs/deploy.md`.
4. **Đưa lên mạng.** Chọn một dịch vụ có gói miễn phí, **tự tạo tài khoản** và làm theo `docs/deploy.md`. Đặt tag `v0.1` cho commit đã đưa lên.
5. **Kiểm bản trên mạng.** Mở bằng điện thoại, chạy lại hai tiêu chí chính.

## Lưu ý về dữ liệu

Gói miễn phí thường không giữ tệp trên đĩa. Ví dụ ở Render (tài liệu `render.com/docs/free`, xem ngày 10/12/2026): dịch vụ miễn phí ngủ sau 15 phút không có truy cập, bật lại mất khoảng một phút, và tệp SQLite bị mất khi ngủ, khởi động lại hay deploy lại. Bản 0.1 chấp nhận dữ liệu quay về mẫu; hãy ghi rõ điều này cho người dùng thử. Điều kiện của dịch vụ có thể đổi, đọc lại trước khi dùng.

## Nộp

- Link bản chạy thật.
- Link repo, có tag `v0.1`.
- `release-log.md` (mẫu trong gói).

Không đưa khóa API, mật khẩu, token của dịch vụ vào repo, nhật ký hay ảnh chụp, và không dán vào khung chat.

## Chấm (100)

| Tiêu chí | Điểm |
|---|---|
| Bản trên mạng chạy đúng các tiêu chí của spec | 50 |
| Giao việc cho AI: commit theo từng task, nhật ký ghi lời giao và chỗ agent làm lệch | 25 |
| Bằng chứng và giải thích: bảng tiêu chí đã tự kiểm, cách quay lại bản trước | 25 |

Nếu không tạo được tài khoản dịch vụ: nộp video quay bản chạy bằng `npm start` ở máy và ghi lý do; phần "trên mạng" chấm trên bản đó, tối đa 35/50.
