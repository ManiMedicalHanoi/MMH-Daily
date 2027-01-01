# Canh Ba: app đọc truyện (`/truyen/` của trang MMH Daily)

Người dùng (Giang) là **người đọc**. Trả lời tiếng Việt, ngắn. App riêng của người dùng, không liên quan nội dung MMH; không đưa dữ liệu công ty vào đây.
Trang: https://manimedicalhanoi.github.io/MMH-Daily/truyen/ (kho và trang đều công khai).

## Luật quan trọng nhất
- `*/mat/` là dàn ý bí mật của từng truyện. **Không kể, không gợi ý, không trích cho người dùng**, kể cả trong lời nhắn, tên commit, tên việc, chú thích ảnh. Chỉ mở khi viết hồi mới: `base64 -d truyen/tan-kiem/mat/dan-y.b64 | gunzip`. Viết xong hồi nào thì ghi thêm mục "Đã ra" rồi mã hoá lại: `gzip -9 < dan-y.md | base64 > dan-y.b64`.
- Nhân vật mới: gửi người dùng duyệt ảnh và hồ sơ trước, không kèm cốt truyện.

## Ra một hồi mới
1. Đọc dàn ý, đọc lại hồi gần nhất. Viết `tan-kiem/nguon/hoi-N.txt`, 3.000 tới 5.000 chữ, khoảng 90% chữ, 2 tới 5 tranh, cuối hồi có móc câu. Mỗi hồi có một nước cờ quyền lực, một cái giá, một chi tiết đọc lại mới hiểu.
2. Đưa qua ChatGPT (người dùng yêu cầu): `python3 truyen/cong-cu/van.py tan-kiem de N > /tmp/de.txt`, nối Codex theo skill `gpt-soat-chu` rồi `gpt.py hoi /tmp/de.txt --ra /tmp/tra.txt` (không dùng lệnh `soat`, lệnh đó cho chữ giao diện). Đọc từng đoạn: giữ bản cũ ở chỗ mất manh mối, sai luật truyện, hoặc dở hơn. Rồi `van.py tan-kiem nhan N /tmp/tra.txt`.
   Không nối được Codex ⇒ gửi người dùng tệp đề bài để họ tự đính vào ChatGPT và dán câu trả lời về.
3. Dựng: `python3 truyen/cong-cu/dung.py`. Thử: mục dưới. Cập nhật mục "Đã ra" trong dàn ý.
4. `git add truyen && git commit -m "Canh Ba: Tàn Kiếm hồi N" && git push origin HEAD:main` ⇒ GitHub tự đăng trang, khoảng 5 phút. Ai đã cài app mở lại là thấy.

ChatGPT đã nhận xét Hồi 1: hay giải thích thừa sau hình ảnh; lạm dụng "như"; đoạn giới thiệu nghề nặng thuyết minh; cảnh Cao Tịch và Thẩm Mặc nên đấu trí sâu hơn. Viết hồi sau tránh sẵn các lỗi này.

## Thêm truyện mới (chữ hoặc tranh)
Tạo `truyen/<ten-khong-dau>/` gồm `nguon/du-lieu.py`, `nguon/hoi-1.txt`, `nguon/boi-canh.txt`, `anh/`, `am/`, `mat/`. Chép mẫu từ `tan-kiem`. Bắt buộc trong `TRUYEN`: `ten`, `loi`, `bia`, `cuoi`; tuỳ chọn: `bia_alt`, `mo` (đúng 3 ảnh ngang 1000x620 cho màn mở), `nhac`, `the_cuc`, cùng `NV`, `TC`, `TC0`. Có từ 2 truyện trở lên thì trang chủ tự hiện kệ vuốt ngang và mục Kho truyện. Thứ tự: `truyen/thu-tu.json`, vd `["tan-kiem","truyen-moi"]`.
Truyện tranh: thêm `@kieu tranh` ở đầu hồi, rồi mỗi trang một dòng `@anh ten | mô tả`; ảnh nối liền nhau, xen chữ và tiếng vẫn được.

## Cách viết tệp hồi
- `@so 1`, `@ten Câu trên | Câu dưới`, `@bia ten-anh`, `@anh ten | mô tả`, `@fx lua|la|long|mua|suong|trang|-` (hiệu ứng rơi), `***` chuyển cảnh, `*…*` in nghiêng, `@het …`. Mỗi đoạn cách nhau một dòng trống.
- `@nen mua.6+cang.3`: lớp nền từ đoạn kế tiếp (`am/n-*.mp3`, số sau dấu chấm là độ to 0 tới 1).
- `[[ram|*Rầm!*]]`: tiếng động gắn vào chữ (`am/t-*.mp3`, dùng chung mọi truyện). `[[g-tro|"Câu thoại."]]`: giọng đọc (`<truyện>/am/g-*.mp3`), chữ phải khớp câu đã thu, app tô đỏ từng chữ. `[[n:mua.1|chữ]]`: đổi nền giữa đoạn.
- Có sẵn: nền `bien buon cang chim de gio la lua mua muu nuoc suong`; tiếng động xem `ls truyen/am`. Độ to từng tiếng: bảng `CA` trong `cong-cu/dung.py`.

## Giọng, tranh
- Giọng ElevenLabs: mã giọng nằm trong dàn ý. Thu bằng GitHub Actions trên nhánh tạm với secret `ELEVENLABS_API_KEY`, xong xoá nhánh. Tốn credit công ty ⇒ **hỏi người dùng trước mỗi lần thu**, báo số credit đã dùng.
- Tranh: nét hoạt hình cổ trang Trung Quốc, viền mực đậm, nhiều chi tiết, không "nửa người nửa tranh". Bộ đang dùng: artbot.site, mẫu Anima-Turbo-v1.1, k_euler_a, guidance 1, 832x1216, 14 bước, 2 ảnh mỗi lượt. Mở đầu lời tả: `masterpiece, best quality, score_9, score_8, safe, newest, absurdres, highres, extremely detailed, donghua character portrait, wuxia, gufeng illustration, bold ink brush outlines, intricate details, rich layered watercolor, dramatic lighting.` Ghi rõ "asian", "chinese jian sword", tuổi, màu áo. Soi kỹ: chữ triện giả, kiếm châu Âu, mặt Tây, tay thừa ngón.
- `cong-cu/tranh.py`, `mat.py`, `sach.py` phóng nét, cắt mặt, dọn viền (cần `realesrgan-ncnn-py`; ảnh gốc để ngoài kho, đặt biến `GOC`). `tieng-theo-chu.py`, `nhac.py`, `tron.py` chế tiếng (đường dẫn `/home/claude/…` phải đổi; kho thu thật: GitHub `remvze/moodist`, `rafaelmardojai/blanket`, gói npm `game-sound-effects`).

## App
- `index.html`, `app.js`, `app.css`, `mo-man.js` (màn mở), `sw.js` (đệm, đọc được khi mất mạng), `manifest.webmanifest`, `icons/`. Chạy `dung.py` sau mỗi lần sửa js, css, ảnh, tiếng: nó đổi số `?v=`, thiếu bước này máy người đọc vẫn dùng bản cũ.
- Chỗ đọc dở, cỡ chữ lưu trên máy: `localStorage["canhba.v1"]`, khoá hồi `<truyện>:<số hồi>`. Đổi cấu trúc thì phải chuyển dữ liệu cũ.
- Nút Quay lại của điện thoại: mỗi lớp mở ra gọi `vaoLop(hàm đóng)`, đóng bằng `raLop()`.
- Cài đặt: app nằm trong phạm vi của MMH Podcast, nên Android đã cài MMH Podcast sẽ không hiện hộp cài Canh Ba (giới hạn của Chrome). Cách xử lý ghi sẵn trong hộp Cài. Không đổi `scope` của MMH Daily vì việc này.
- Thử: `cong-cu/thu/app.py` (cài, đọc, quay lại, mất mạng), `thu/tieng.py trang 90 62` (tiếng kêu đúng chữ), `thu/mo.py` (quay màn mở). Cần Playwright Chromium. Không được để thanh cuộn ngang ở 340, 390, 1280 px.
