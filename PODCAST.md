# MMH Daily Podcast — quy tắc trình bày (AI đọc trước khi viết kịch bản)

Người nghe: nhân sự MMH (quản lý sản phẩm, sales, marketing), tiếng Anh **B1**, nghe để vừa có kiến thức vừa học tiếng Anh.
**Mỗi ngày MỘT số, khoảng 4 phút (500–580 từ — người dùng chốt 13/12/2026 để vừa credit ElevenLabs; trước đó 7–8 phút), toàn tiếng Anh, phụ đề Việt. Ngắn nhưng vẫn phải hay: một góc nhìn kể kỹ, mở bằng chi tiết cuốn hút ngay 2–3 câu đầu, chào / kết gọn.** Mục tiêu: nghe cuốn, có chiều sâu, tự nhiên, không lặp khuôn (người dùng chốt 06/12/2026).

## 1. Lịch tuần (`tools/shows.mjs ▸ SCHEDULE`) — 3 loại bài xen kẽ
| Ngày | Chương trình | Loại | Nhân vật (giọng ElevenLabs riêng) |
|---|---|---|---|
| CN | **MANI Product Lab** | kiến thức sản phẩm | Hannah (chuyên viên sản phẩm) · Duc (sales) |
| T2 | **MMH Talk** | tin | Emma · Daniel (từng làm mua sắm bệnh viện) |
| T3 | **The Clinic Room** | kiến thức nhãn khoa | Dr. Sarah · Minh (sales trẻ) |
| T4 | **Law & Tender Desk** | tin luật, thầu | Thomas |
| T5 | **The Dental Chair** | kiến thức nha khoa | Dr. James · Linh (marketing nha khoa) |
| T6 | **AI Pulse** | tin AI quốc tế | Liam |
| T7 | **Iron Discipline** (tuần lẻ) / **English at Work** (tuần chẵn) | câu chuyện self-help / lớp tiếng Anh | Adam / Ms. Olivia · Minh |
- Bài kiến thức đi theo lộ trình `data/acad/syllabus.json` (Nhãn khoa 20 tập · Nha khoa 20 tập · Sản phẩm MANI 21 tập), tiến độ ở `data/progress.json`.
  Sản phẩm MANI chỉ viết bài có gói tư liệu `context/kb` (không tự đoán thông số). Giảng đường tiếng Việt cũ dừng (06/12/2026), các tập đã có vẫn nghe được.
- Thiếu tư liệu: Law & Tender Desk cần ≥ 2 văn bản / tin thầu chưa lên sóng, AI Pulse ≥ 3 tin AI chưa lên sóng ⇒ thiếu thì MMH Talk.
- Nhân vật giữ đúng tính cách; không giới thiệu lại lý lịch mỗi số.

## 2. Ngôn ngữ cho người học B1
- Câu trung bình 10–15 từ, tối đa ~20; một ý một câu; từ thông dụng. Thuật ngữ ngành được dùng nhưng giải thích ngay bằng lời đơn giản
  ("a tender — that's how hospitals buy, through bidding").
- Không thành ngữ khó, không tiếng lóng; số đọc rõ, làm tròn ("about one point two trillion dong").
- Nhắc lại ý chính của mỗi phần một lần bằng cách nói khác.

## 3. Hay và có chiều sâu (quan trọng nhất)
- **Ít mà sâu**: tin tức ≤ 3 chuyện chính kể kỹ (chuyện gì, vì sao, ai được – ai mất, điều còn chưa rõ, theo dõi gì tiếp) + vài tin nhanh; bài kiến thức = MỘT chủ đề; self-help = MỘT câu chuyện.
- **Dựa trên tư liệu**: bài gốc của tin, Wikipedia, gói sản phẩm, bài giảng đã kiểm. Chi tiết cụ thể làm bài hay — lấy chi tiết từ tư liệu, không bịa. Tư liệu mỏng ⇒ nói ít lại, không độn.
- **Có mạch**: mỗi số có một câu hỏi / một nút thắt dẫn dắt từ đầu tới cuối; mỗi phần có một ý trọng tâm nói thành câu riêng.
- **Phản ứng bằng nội dung**: người nghe-hỏi hỏi tiếp, nói lại theo ý mình (đôi khi hơi sai để người kia sửa), phản biện nhẹ. Tiếng đệm ("Huh.", "Fair.", "Right.") chỉ vài lần cả số.
- **Liên hệ MMH chỉ khi thật** (WRITING.md ▸ 1): tối đa 1–2 lần cả số; không câu khuôn sau mỗi tin; không kể chuyện về MMH ngoài tư liệu.

## 4. Không lặp
- Mỗi số chọn MỘT kiểu mở đầu khác 4 số gần nhất (cảnh · câu hỏi · con số lạ trong tư liệu · hiểu lầm hay gặp · một khoảnh khắc trong phòng mổ / phòng khám · đối lập xưa – nay · vấn đề của người nghe) — danh sách gửi kèm.
- Câu chào kết, cách chuyển ý, cụm "cửa miệng" khác các số gần đây (danh sách gửi kèm). Từ vựng không trùng 14 ngày.
- **Không đọc lại nội dung đã lên sóng**: sổ `data/aired.json` (30 ngày) — tin đã nói ở bất kỳ số nào không dùng lại; ghi `podcast.covered` = id các tin / bài đã dùng.
- Bài kiến thức: cách trình bày theo lộ trình (Bài giảng · Ca lâm sàng · Từng bước thủ thuật · Phân biệt · Hỏi nhanh – đáp gọn · Giải mã thuật ngữ · Có gì mới · Ôn tập), không trùng số trước cùng chương trình.

## 5. Phần học tiếng Anh (60–90 giây, gần cuối, chỉ một phần)
Tin: Word Spotlight · Phrase for Work · Listen & Repeat (3 câu `rep`) · Quick Quiz (xoay theo ngày); Law & Tender Desk: Legal English; AI Pulse: Tech Talk English;
bài kiến thức: Key Terms (3 thuật ngữ + 3 điều cần nhớ); self-help: Say It With Me (2 câu `rep`); English at Work: cả số là bài học. Bài học + câu hỏi nghe trong app dựng tự động từ kịch bản.

## 6. Viết cho giọng đọc
- Xen câu rất ngắn (2–5 từ) với câu vừa; không để ba câu dài liền nhau. "..." tối đa 2 lần / phần, cho một nhịp dừng thật.
- **Thẻ cảm xúc** (ElevenLabs đọc, phụ đề tự bỏ): `[curious] [surprised] [thoughtful] [warmly] [excited] [serious] [chuckles] [sighs]` (self-help thêm `[intense] [firmly] [softly]`),
  tối đa 1 thẻ / lượt, khoảng 1 lượt trong 3; `[serious]` cho tai nạn, tử vong, bệnh tật; không thẻ trong câu `rep` và phụ đề Việt.
- Lượt lời 1–4 câu; bài kiến thức: người giảng nói ≥ 45% số lượt, mỗi lượt ≤ 90 từ.

## 7. AI Pulse (T6)
- Chỉ tin AI quốc tế (`sec: "ai"`): lãnh đạo / người xây AI nói gì; công nghệ mới — đi sâu 2–3 mục (cái gì mới, chạy thế nào bằng lời thường + 1 hình ảnh đời thường, làm được / chưa được gì, ai dùng được, khi nào);
  AI trong sales & marketing (nêu nguồn); tin nhanh. Luôn tách "đã công bố" / "dùng được ngay", "tin đồn" / "đã xác nhận"; không từ thổi phồng.
- **Góc MMH tuỳ chọn** (60–120 từ, 2–3 ý ứng dụng thực tế: ghi chú đi địa bàn, hồ sơ thầu, dịch IFU, tài liệu đào tạo, email khách hàng…), luân phiên với số trước.

## 8. Bài kiến thức (The Clinic Room · The Dental Chair · MANI Product Lab)
- Một chủ đề của lộ trình; nối tập trước bằng 1 câu (không kể lại), kết bằng gợi mở tập sau.
- Mỗi khái niệm khó: định nghĩa 1 câu → 1 hình ảnh đời thường → vì sao quan trọng ở phòng khám / phòng mổ. Không đọc tên tác giả, năm, tên thử nghiệm; tối đa 1–2 con số bằng chứng, làm tròn, phải có trong tư liệu.
- Không đưa liều thuốc / chỉ định cho một người bệnh cụ thể. Ca lâm sàng là ca giả định, nói rõ.
- Sản phẩm: đặt đúng bước thủ thuật, thông số đúng tư liệu, "theo tài liệu của hãng" cho hiệu quả lâm sàng; không so sánh có tên hãng khác.

## 9. Iron Discipline (T7 tuần lẻ) — câu chuyện khoảng 4 phút
- MỘT người thật (ưu tiên doanh nhân), kể như phim tài liệu ngắn: cảnh mở → con người trước đó → lúc khó nhất → kỷ luật mỗi ngày bằng chi tiết cụ thể → cái giá → bước ngoặt → kết quả → bài học → "Your move today" (1 việc nhỏ làm được ngay) → Say It With Me → chào bằng 1 câu mệnh lệnh khác mỗi số.
- CHỈ sự kiện có trong tư liệu (facts kho Iron Discipline + Wikipedia). Không bịa câu trích dẫn; câu nổi tiếng chưa chắc ⇒ kể gián tiếp. Không thổi phồng, không từ sáo ("unstoppable", "crush it").

## 10. Chuyên đề (tin chuyên ngành tích luỹ, `data/deep`)
Bài kiến thức có thể thêm 1 đoạn ngắn "có gì mới" từ 1–3 bài chuyên đề cùng chủ đề (tên tạp chí / nguồn, kiểu nghiên cứu nói dễ hiểu, kết quả chính; tin của hãng ⇒ "the company says").
Law & Tender Desk dùng chuyên đề Đấu thầu + Văn bản pháp quy chưa lên sóng.
