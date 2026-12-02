# Giảng đường MMH — cách viết bài (02/12/2026, người dùng yêu cầu)

Podcast **học thuật TIẾNG VIỆT** trong MMH Daily Podcast, 2 series RIÊNG, mỗi tập một chuyên đề, không chen tin tức:

| Series | Ngày phát | Giảng viên (A) | Học viên (B) | Nội dung |
|---|---|---|---|---|
| **Nhãn khoa chuyên sâu** (`nhan`) | Thứ Tư | BS. Hiền | Phong (trình dược viên nhãn khoa) | glôcôm, đục thủy tinh thể, giác mạc, võng mạc – dịch kính, mi mắt, lác |
| **Nha khoa chuyên sâu** (`nha`) | Chủ nhật | BS. Lương | Mai (marketing nha khoa) | giải phẫu răng, bệnh học, nội nha, phục hồi – phục hình thẩm mỹ, phẫu thuật, nha chu |

Giọng: ElevenLabs giọng người Việt có sẵn trong thư viện giọng của tài khoản (Hien · Nhật Phong · Xuan Luong · Mai, `language_code: vi`), hết credit ⇒ Microsoft `vi-VN-HoaiMyNeural` / `vi-VN-NamMinhNeural`.
Cấu hình: `tools/shows.mjs ▸ ACAD`. Lịch + kho: `tools/acad.mjs`. App: `#/acad` (acad.js / acad.css), mục Nghe ▸ Giảng đường.

## 1. Lịch
- Mỗi series 1 tập / tuần đúng thứ của series (bắt đầu CN 06/12/2026). **Một ngày tối đa 1 tập Giảng đường**; lượt chạy bị lỡ ⇒ ngày sau bù (≤ 3 ngày).
  Iron Discipline (ngày ngẫu nhiên) không rơi vào thứ Tư từ tuần 07/12/2026; Chủ nhật vốn không có Iron Discipline ⇒ không ngày nào có 2 podcast phụ.
- Workflow MMH Daily mỗi sáng gọi `node tools/acad.mjs due` ⇒ lấy bài `order` nhỏ nhất của series đến lịch trong `data/acad/bank/` ⇒ `data/acad/eps/<ngày>.json` ⇒ giọng ⇒ MP3 lên Releases `acad-<ngày>`.
- Phát ngay: Actions ▸ MMH Daily ▸ Run workflow ▸ kind = `acad-nhan` / `acad-nha`. Xem lịch: `node tools/acad.mjs plan 6`. Kho còn ≤ 1 bài ⇒ log cảnh báo; hết ⇒ không phát.

## 2. Viết thêm bài (phiên Claude)
1. Đọc `data/acad/syllabus.json` (lộ trình) ⇒ viết tập kế tiếp chưa có trong `data/acad/bank` / `data/acad/eps` (đúng `slug`, `order`). Đổi / thêm tập ⇒ sửa syllabus trước.
2. Nguồn — chỉ dùng thông tin kiểm được, ưu tiên theo thứ tự:
   - **Văn bản Bộ Y tế**: Hướng dẫn chẩn đoán và điều trị các bệnh về mắt (QĐ 40/QĐ-BYT, 2015) · Hướng dẫn chẩn đoán và điều trị đục thể thủy tinh (QĐ 7328/QĐ-BYT, 2018) ·
     Hướng dẫn chẩn đoán và điều trị một số bệnh về Răng Hàm Mặt (QĐ 3108/QĐ-BYT, 28/07/2015) · Hướng dẫn quy trình kỹ thuật chuyên ngành Mắt (QĐ 3906/QĐ-BYT, 2012) và bản mới
     **Hướng dẫn quy trình kỹ thuật về Mắt (QĐ 3518/QĐ-BYT, 12/11/2025)** · Răng Hàm Mặt: QĐ 3207/QĐ-BYT (2013, 347 quy trình), QĐ 2121 (2020), bản mới **QĐ 3634/QĐ-BYT ngày 24/11/2025 – Tập 1** (thay 3207 và 2121) ·
     Danh mục kỹ thuật **Thông tư 23/2024/TT-BYT** (thay TT 43/2013 và TT 21/2017; Phụ lục 02 áp dụng từ 01/7/2026).
     Tên bệnh, tên thủ thuật gọi ĐÚNG như văn bản; cách gọi quen ở phòng khám chỉ nói thêm sau.
   - **Hướng dẫn hội chuyên ngành / tổ chức quốc tế**: EGS (Terminology and Guidelines for Glaucoma), AAO Preferred Practice Pattern, ICO, WHO (World report on vision), ESE / AAE (nội nha), FDI.
   - **Giáo trình**: giáo trình Nhãn khoa, Răng Hàm Mặt của các trường đại học y; sách giải phẫu răng.
   - **Nghiên cứu quan trọng**: thử nghiệm ngẫu nhiên, tổng quan hệ thống có tên (vd. LiGHT – Lancet 2019, EMGT, OHTS, Tham 2014; Ng 2007/2008 Int Endod J, Opdam 2014 J Dent Res) — nêu tên tạp chí + năm + kiểu nghiên cứu, không bịa con số.
   - **Thư viện MMH**: `mmh-library` ▸ `Ophthalmic product/Training series - Thủ thuật nhãn khoa/`, `Dental product/Training series - Thủ thuật nha khoa/`,
     `Dental product/Tài liệu Bộ Y tế - Răng Hàm Mặt/` (QĐ 3207 + bảng đối chiếu), `wiki/nguon/glossary-nhan-khoa.md`, `glossary-nha-khoa.md`.
3. **Thuật ngữ chuẩn**: theo glossary MMH Library (skill mmh-term-translator) + văn bản Bộ Y tế: *cắt bè củng giác mạc*, *vùng bè*, *ống Schlemm*, *góc tiền phòng*, *thể mi*, *thủy tinh thể*
   (văn bản Bộ Y tế viết "thể thủy tinh" — nói rõ hai cách gọi một lần), *lợi* (không "nướu" trong lời giảng chính), *dây chằng quanh răng*, *viêm quanh răng*, *răng hàm lớn / nhỏ*,
   *sửa soạn cùi răng làm mão*, *máy đo chiều dài ống tủy*. Thuật ngữ mới: nói tên Việt → tên Anh / Latinh → giải nghĩa bằng hình ảnh đời thường.
4. Viết file nguồn JSON (mẫu cuối file) ⇒ `node tools/acad.mjs add <file.json…>` (kiểm độ dài, người nói, thẻ, thuật ngữ có trong lời giảng, câu hỏi có đáp án trong lời giảng, nguồn, cách trình bày không trùng tập trước)
   ⇒ commit `data/acad/bank` + `data/acad/index.json` ⇒ push `main`. Không commit file nguồn.

## 3. Cách trình bày — mỗi tập một kiểu (không trùng tập liền trước của cùng series)
`giang` Bài giảng · `ca` Ca lâm sàng (tình huống giả định, đặt `"fictional": true`) · `buoc` Từng bước thủ thuật · `phan-biet` Phân biệt · `hoi-dap` Hỏi nhanh – đáp gọn ·
`thuat-ngu` Giải mã thuật ngữ · `nghien-cuu` Đọc một nghiên cứu · `on-tap` Ôn tập chặng (`tools/shows.mjs ▸ ACAD_FORMATS`). Cũng đổi: câu mở đầu, cách chuyển ý, câu kết, hình ảnh so sánh.

## 4. Chuỗi bài (series = nhiều chặng, mỗi chặng đi từ nền tới điều trị)
Giải phẫu – sinh lý → bệnh học (cơ chế, phân loại, yếu tố nguy cơ, triệu chứng) → khám và chẩn đoán → điều trị nội khoa / laser → thủ thuật – phẫu thuật theo quy trình Bộ Y tế → kỹ thuật mới + bằng chứng → ôn tập.
Tập sau mở đầu bằng 1–2 câu nối tập trước (không kể lại). Mỗi tập kết bằng "3 điều cần nhớ" + gợi mở tập sau.

## 5. Lời giảng (8–15 phút, 1.300–2.600 chữ tiếng Việt)
- Giọng giảng viên: chậm, chắc, mạch lạc — "Thứ nhất… Thứ hai…", câu ngắn (≤ 30 chữ), mỗi ý khó có 1 hình ảnh đời thường. Học viên hỏi đúng chỗ người nghe vướng, thỉnh thoảng tóm lại sai một chút để giảng viên sửa.
- Giảng viên nói ≥ 45% số lượt; mỗi lượt ≤ 170 chữ. Không đọc danh sách dài — biến thành lời nói.
- Con số: làm tròn khi được, đọc dễ nghe ("khoảng hai đến ba micro lít mỗi phút"); mọi con số phải có trong nguồn ghi ở `sources`.
- Liều thuốc, chỉ định cụ thể cho một người bệnh: KHÔNG đưa (chỉ nói nguyên tắc). Sản phẩm MMH: chỉ nhắc khi đúng bước thủ thuật, 1–2 câu, không quảng cáo.
- Thẻ cảm xúc ElevenLabs (tối đa 1 / lượt, ~1/5 số lượt): `[thoughtful] [warmly] [serious] [curious] [surprised] [chuckles] [softly] [calm]`.
- Viết số và ký hiệu để đọc: "mi-li-mét thủy ngân" thay "mmHg", "phần trăm" thay "%", "mười trên không" cho chỉ 10-0.

## 6. Mẫu file nguồn
```json
{ "slug": "nhan-01-goc-tien-phong", "series": "nhan", "order": 1,
  "module": { "id": "glocom", "name": "Glôcôm", "part": 1, "of": 6 }, "format": "giang",
  "title": "…", "intro": "2 câu giới thiệu", "goals": ["3–4 mục tiêu"], "key": ["3 điều cần nhớ"],
  "terms": [{ "vi": "vùng bè", "en": "trabecular meshwork", "note": "giải nghĩa ngắn" }],          // ≥ 6, phải có trong lời giảng
  "sources": [{ "kind": "byt|guide|book|study|mmh", "t": "tên đầy đủ", "url": "" }],               // ≥ 1 byt hoặc guide
  "lines": [["A", "[warmly] Lời giảng viên."], ["B", "Lời học viên."]],
  "quiz": [{ "q": "…", "opts": ["4 lựa chọn"], "a": 0, "why": "giải thích", "at": "đoạn chữ của lượt chứa đáp án" }],   // ≥ 5
  "next": "Tập sau: … + 1 câu gợi mở", "fictional": false }
```
