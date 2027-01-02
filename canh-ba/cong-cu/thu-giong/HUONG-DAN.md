# Thu giọng ElevenLabs cho một hồi

Khoá ElevenLabs nằm trong secret `ELEVENLABS_API_KEY` của kho **`MMH-Daily`** (không chép khoá sang kho này), chỉ GitHub Actions của kho đó đọc được. Thu giọng vì vậy chạy trên nhánh tạm `thu-giong` của `MMH-Daily`; phiên chưa có kho ấy thì thêm vào (`add_repo`, quyền push). Đây là credit của công ty ⇒ **mỗi hồi hỏi người dùng đồng ý trước khi thu**, nói khoảng bao nhiêu credit (đo thật: 0,5 tới 0,6 credit mỗi ký tự trong `loi`, tính cả thẻ diễn cảm; số ký tự của các câu; Hồi 1 cùng 14 giọng nhân vật hết chưa tới 1.000).

1. Viết `<truyện>/nguon/loi-N.json` (mẫu: `tan-kiem/nguon/loi-1.json`, `loi-nhan-vat.json`). Thẻ cảm xúc trong ngoặc vuông, mỗi câu một thẻ: `[calm] [serious] [firmly] [tired] [sad] [bitterly] [tenderly] [warmly] [amused] [playful] [curious] [hesitant] [pleading] [angry] [urgent] [coldly]`, nghỉ giữa câu `[long pause]`. **Không dùng** `[softly] [whispers] [deep voice] [elderly voice] [trembling voice] [shouting]`: giọng biến thành người khác. Câu hô lớn dùng `[urgent]` hoặc `[serious]`, đặt một câu thường ở đầu mục cho giọng có chỗ bám. Câu rất ngắn nên ghép vài câu vào một mục rồi cắt bằng `cat`, giọng sẽ tự nhiên hơn. Mỗi hồi 20 tới 35 câu (người dùng muốn nhiều tiếng nói hơn, 02/01/2027): 2 tới 3 đoạn dẫn chuyện giọng người kể (câu mở hồi, lúc đỉnh điểm, câu chốt), còn lại là câu thoại đắt rải đều cả hồi, không dồn quá 3 câu liền nhau. Tránh câu thu có chữ nằm trong `[[tiếng|…]]` khác.
   `thu.py` tự dừng khi credit còn dưới 6 lần số ký tự ⇒ nhiều câu thì chia hai đợt.
   **Cách nhanh (từ Hồi 6):** viết `câu.json` rồi để `cong-cu/thu-giong/soan.py` lo phần còn lại: `soan` kiểm câu có đúng trong truyện và gộp mỗi giọng một lần gọi; thu xong `cat` tự tìm chỗ nghỉ, cắt câu, ghi `loi-N.json`, gắn `[[g-…]]`, chạy `giong.py`. Câu nào báo `<<< soi lại` thì xem dạng phổ. Hồi 6: 37 câu, 2.255 ký tự, tốn 698 credit (khoảng 0,31 credit mỗi ký tự).
2. Nhánh tạm (không đụng `main`):
   ```
   rm -rf /tmp/thu && mkdir -p /tmp/thu/.github/workflows && cd /tmp/thu && git init -qb thu-giong
   cp <kho canh-ba>/cong-cu/thu-giong/thu.py . && cp <kho canh-ba>/cong-cu/thu-giong/thu-giong.yml .github/workflows/
   cp <kho canh-ba>/<truyện>/nguon/loi-N.json loi.json
   git add -A && git commit -qm "Thu lời thoại" && git push -f <địa chỉ origin của MMH-Daily> HEAD:thu-giong
   ```
   Chờ khoảng 2 phút, `git pull` nhánh đó ⇒ `am/*.mp3` và `am/ket-qua.json` (credit trước, sau; lỗi từng câu).
3. Xử lý: `python3 cong-cu/giong.py <truyện> N /tmp/thu/am [tên câu …]`. Nghe hoặc xem dạng sóng để chỉnh `cat` (giây bắt đầu, kết thúc), chạy lại cho riêng câu cần sửa. Chữ trong `[[g-…|…]]` của tệp hồi phải khớp câu đã thu.
   Mục có `"cu": 1` trong `loi-N.json` là câu cắt từ bản thu cũ (tiết kiệm credit), không có `giong`, `loi`: bỏ ra khỏi `loi.json` trước khi gửi thu, và chỉ chạy `giong.py` kèm tên câu mới. Xem dạng phổ bằng `ffmpeg -i a.mp3 -lavfi showspectrumpic=stop=5000 a.png` để biết đâu là hơi thở, tiếng ho, đâu là chữ.
   **Cắt xong phải cho máy nghe lại:** `python3 cong-cu/thu-giong/nghe.py <truyện> N` so lời đọc với chữ (cách cài ở đầu tệp). 02/01/2027 người đọc phát hiện Hồi 1 tới 5 có 33 câu phát nhầm câu khác, vì năm hồi chạy song song chép đè tệp tạm; `giong.py` nay dùng tệp tạm riêng.
4. Xong thì dọn: đẩy một lần commit rỗng lên nhánh `thu-giong`. Xoá nhánh từ phiên Claude có thể bị chặn ⇒ nhờ người dùng xoá ở trang Branches trên GitHub.

**Không thu được hoặc người dùng chưa đồng ý:** vẫn ra hồi mới bình thường với tiếng động và nền, bỏ các `[[g-…]]`. Thu sau thì thêm vào.

# Tiếng động, nền mới
Cần tiếng chưa có thì thêm vào `tieng-theo-chu.py` (hàm `lamTieng`, `lamNen`). Kho tiếng thu thật đặt ở `/tmp/am-that` (hoặc biến `AMTHAT`), ba thư mục: `moodist` (`git clone --depth 1 https://github.com/remvze/moodist`), `blanket` (`git clone --depth 1 https://github.com/rafaelmardojai/blanket`), `gse` (`npm pack game-sound-effects`, giải nén). Tiếng của Hồi 2 tới 4 nằm trong hàm `lamTieng2`, của Hồi 5 trong `lamTieng3` (chỉ cần thư mục `gse`): `python3 cong-cu/tieng-theo-chu.py lamTieng3`. Hồi sau thêm hàm mới, chạy riêng hàm đó thì không đụng tiếng cũ. Chạy cả hàm thì ghi đè mọi tiếng cũ ⇒ chỉ giữ tệp mới, `git checkout` các tệp còn lại. Đặt độ to cho tiếng mới trong bảng `CA` của `dung.py`.
