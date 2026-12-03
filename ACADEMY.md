# Giảng đường MMH — nhánh TIẾNG VIỆT của MMH Daily Podcast (02/12/2026, người dùng yêu cầu)

App ▸ Nghe chia **2 nhánh**: **Tiếng Anh** (tin tức, podcast học tiếng Anh — như cũ) · **Tiếng Việt** (chuyên môn). Nhánh tiếng Việt gồm 3 series RIÊNG, mỗi tập một chuyên đề, không chen tin tức.
**Người dùng chốt (02/12/2026, lần 2): đừng quá nghiên cứu — giải thích thật dễ hiểu; mỗi tập có bài KIỂM TRA CHUYÊN MÔN phải đạt (không phải kiểm tra tiếng Anh).**

| Series | Ngày phát | Giảng viên (A) | Học viên (B) | Nội dung |
|---|---|---|---|---|
| **Nhãn khoa chuyên sâu** (`nhan`) | Thứ Tư | BS. Hiền | Phong (trình dược viên nhãn khoa) | glôcôm, đục thủy tinh thể, giác mạc, võng mạc – dịch kính, mi mắt, lác |
| **Sản phẩm MANI** (`mani`) | Thứ Sáu | Chị Thư (chuyên viên sản phẩm) | Đức (trình dược viên) | MANI là ai, công nghệ lõi, từng dòng sản phẩm nhãn – nha – ngoại khoa, dùng ở bước nào, khách hàng là ai, câu bác sĩ hay hỏi |
| **Nha khoa chuyên sâu** (`nha`) | Chủ nhật | BS. Lương | Mai (marketing nha khoa) | giải phẫu răng, bệnh học, nội nha, phục hồi – phục hình thẩm mỹ, phẫu thuật, nha chu |

Giọng: ElevenLabs giọng người Việt có sẵn trong thư viện giọng của tài khoản (Hien · Nhật Phong · Xuan Luong · Mai · Minh Thư · MC Anh Đức, `language_code: vi`), hết credit ⇒ Microsoft `vi-VN-HoaiMyNeural` / `vi-VN-NamMinhNeural`.
Cấu hình: `tools/shows.mjs ▸ ACAD`. Lịch + kho: `tools/acad.mjs`. App (acad.js / acad.css, nhánh do `shell.js ▸ paintBranch`): `#/acad` tổng quan · `#/acad/s/<series>` lộ trình ·
`#/acad/<series>/<ngày>` một tập (`/q` = mở thẳng bài kiểm tra) · `#/acad/test` · `#/acad/test/<series>/<chặng>`.

## 0. Bài kiểm tra (bắt buộc mỗi tập)
- Mỗi tập **8 câu** (tối thiểu 6), hỏi KIẾN THỨC CHUYÊN MÔN có trong lời giảng; 4 lựa chọn, người viết để đáp án đúng ở `a` — `acad.mjs add` tự xáo vị trí.
- Làm hết rồi **Nộp bài** ⇒ chấm, **đạt từ 80%** (8 câu cần 7), hiện giải thích + "Nghe lại đoạn này"; làm lại không giới hạn, máy giữ điểm cao nhất (`localStorage mmh_acad_res`), XP qua `RANK.event('quiz')`.
- Cuối mỗi chặng: **kiểm tra chặng** = câu hỏi các tập đã phát của chặng, xáo ngẫu nhiên, tối đa 15 câu, đạt từ 80%.
- Câu hỏi tốt: hỏi điều người làm việc thật cần nhớ (vì sao, phân biệt, bước nào dùng gì, dấu hiệu nào), có 1–2 câu tình huống; tránh hỏi năm xuất bản, tên tác giả, con số vụn.


## 1. Lịch
- Mỗi series 1 tập / tuần đúng thứ của series (bắt đầu CN 06/12/2026; Sản phẩm MANI T6 11/12/2026). **Một ngày tối đa 1 tập Giảng đường**; lượt chạy bị lỡ ⇒ ngày sau bù (≤ 3 ngày).
  Iron Discipline (ngày ngẫu nhiên) không rơi vào thứ Tư, thứ Sáu từ tuần 07/12/2026; Chủ nhật vốn không có Iron Discipline ⇒ không ngày nào có 2 podcast phụ.
- Workflow MMH Daily mỗi sáng gọi `node tools/acad.mjs due` ⇒ lấy bài `order` nhỏ nhất của series đến lịch trong `data/acad/bank/` ⇒ `data/acad/eps/<ngày>.json` ⇒ giọng ⇒ MP3 lên Releases `acad-<ngày>`.
- Phát ngay: Actions ▸ MMH Daily ▸ Run workflow ▸ kind = `acad-nhan` / `acad-nha` / `acad-mani`. Xem lịch: `node tools/acad.mjs plan 6`. Kho còn ≤ 1 bài ⇒ log cảnh báo; hết ⇒ không phát.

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
`thuat-ngu` Giải mã thuật ngữ · `cap-nhat` Có gì mới (kỹ thuật / vật liệu mới, nói dễ hiểu) · `thi-truong` Thị trường & thực tế lâm sàng (khảo sát + chính sách, mục 5c) · `on-tap` Ôn tập chặng (`tools/shows.mjs ▸ ACAD_FORMATS`). Cũng đổi: câu mở đầu, cách chuyển ý, câu kết, hình ảnh so sánh.

## 4. Chuỗi bài (series = nhiều chặng, mỗi chặng đi từ nền tới điều trị)
Giải phẫu – sinh lý → bệnh học (cơ chế, phân loại, yếu tố nguy cơ, triệu chứng) → khám và chẩn đoán → điều trị nội khoa / laser → thủ thuật – phẫu thuật theo quy trình Bộ Y tế → kỹ thuật mới + bằng chứng → ôn tập.
Tập sau mở đầu bằng 1–2 câu nối tập trước (không kể lại). Mỗi tập kết bằng "3 điều cần nhớ" + gợi mở tập sau.

## 5. Lời giảng (8–15 phút, 1.300–2.600 chữ tiếng Việt) — DỄ HIỂU TRƯỚC TIÊN
- KHÔNG đọc tên tác giả, tạp chí, năm, tên thử nghiệm trong lời giảng ("theo một nghiên cứu theo dõi nhiều năm…" là đủ); để chi tiết ở `sources`. Tối đa 1–2 con số bằng chứng mỗi tập, làm tròn.
- Mỗi khái niệm khó: định nghĩa 1 câu → 1 hình ảnh đời thường → vì sao quan trọng ở phòng khám / phòng mổ.
- Giọng giảng viên: chậm, chắc, mạch lạc — "Thứ nhất… Thứ hai…", câu ngắn (≤ 30 chữ), mỗi ý khó có 1 hình ảnh đời thường. Học viên hỏi đúng chỗ người nghe vướng, thỉnh thoảng tóm lại sai một chút để giảng viên sửa.
- Giảng viên nói ≥ 45% số lượt; mỗi lượt ≤ 170 chữ. Không đọc danh sách dài — biến thành lời nói.
- Con số: làm tròn khi được, đọc dễ nghe ("khoảng hai đến ba micro lít mỗi phút"); mọi con số phải có trong nguồn ghi ở `sources`.
- Liều thuốc, chỉ định cụ thể cho một người bệnh: KHÔNG đưa (chỉ nói nguyên tắc). Sản phẩm MMH: chỉ nhắc khi đúng bước thủ thuật, 1–2 câu, không quảng cáo.
- Thẻ cảm xúc ElevenLabs (tối đa 1 / lượt, ~1/5 số lượt): `[thoughtful] [warmly] [serious] [curious] [surprised] [chuckles] [softly] [calm]`.
- Viết số và ký hiệu để đọc: "mi-li-mét thủy ngân" thay "mmHg", "phần trăm" thay "%", "mười trên không" cho chỉ 10-0.

## 5b. Tuyến Sản phẩm MANI — nguồn và giới hạn (kho + trang app là CÔNG KHAI)
- Nguồn: MMH Library ▸ hồ sơ sản phẩm (`<Sản phẩm> document/… - Hồ sơ sản phẩm.md`, "Thuật ngữ & thông điệp chuẩn"), catalogue VN / EN, IFU, technical sheet, bằng sáng chế đã công bố,
  báo cáo công khai của MANI (`Dental product/Company profile, other/MANI-IR2025 extract/TOM_TAT.md`), skill mmh-product. Tên sản phẩm, thuật ngữ theo catalogue tiếng Việt chính thức.
- KHÔNG dùng thư mục `Confidential/`, giá, bảng giá NPP, số liệu bán hàng nội bộ, tên khách hàng / bệnh viện / NPP cụ thể, đánh giá KOL, so sánh có tên hãng đối thủ.
  Khách hàng nói theo nhóm (bác sĩ phẫu thuật Phaco, khoa Răng Hàm Mặt, phòng khám nha tư nhân, khoa dược – đấu thầu, nhà phân phối).
- Mỗi sản phẩm luôn đặt vào ĐÚNG BƯỚC của thủ thuật (nối với tập nhãn khoa / nha khoa tương ứng), nêu công nghệ bằng lời dễ hiểu + thông số của hãng, cách nói với bác sĩ không nói quá tài liệu.
  Hiệu quả lâm sàng: chỉ nói như tài liệu hãng mô tả ("theo tài liệu hãng…"), nhắc kết quả còn phụ thuộc kỹ thuật của bác sĩ.

## 5c. Khảo sát bác sĩ + thị trường (02/12/2026, người dùng yêu cầu) — trộn linh hoạt với kiến thức và sản phẩm
Mục tiêu của tuyến bài: người nghe hiểu **giải phẫu, bệnh lý → kỹ thuật điều trị → sản phẩm MANI đáp ứng thế nào → thị trường phản hồi ra sao, nhu cầu thủ thuật thế nào**.
- **Số liệu khảo sát**: kho riêng tư `mmh-backend` ▸ `research/survey/digest.md` (+ `.json`) — số đếm từng câu của mọi khảo sát trong app Customer Survey, KHÔNG có thông tin cá nhân.
  Làm mới: push nhánh phiên Claude có sửa `research/survey/links.json` hoặc chạy workflow **Khảo sát — số liệu tổng hợp** (kết quả commit lên nhánh đó).
- **Cách nói** (formal, ngắn, tự nhiên): gọi theo NGƯỜI TRẢ LỜI và BỐI CẢNH, không theo tên file / mã / ngày dạng 20261127 / tên diễn giả.
  Đúng: "Trong khảo sát các bác sĩ tham dự workshop về trâm máy nội nha tháng 11, phần lớn cho biết…" · "Gần một nửa số bác sĩ nhãn khoa được hỏi ở buổi tập huấn chấn thương mắt…".
  Sai: "Theo survey 20261127 workshop JIZAI BS. Kiều Quốc Thoại, câu 5 có 63,6%…".
- **Không phải tập nào cũng dùng khảo sát** — chỉ khi đúng chủ đề và có số người trả lời đủ ý nghĩa. Mỗi tập tối đa 2–3 điểm số liệu, làm tròn ("khoảng 6 trên 10 bác sĩ").
  Nhóm nhỏ (dưới khoảng 30 người): nói rõ "một nhóm nhỏ bác sĩ", "gợi ý", không suy rộng ra cả thị trường. Không nêu tên bệnh viện / phòng khám, không trích nguyên văn góp ý có thể nhận ra người viết.
  Tách rõ điều bác sĩ NÓI (khảo sát) với điều đã CHỨNG MINH (hướng dẫn, nghiên cứu) và điều hãng MÔ TẢ (tài liệu MANI).
- **Thị trường & chính sách Việt Nam**: `context/acad-thitruong.md` (danh mục kỹ thuật TT 23/2024, quy trình kỹ thuật 2025, thanh toán BHYT thiết bị y tế TT 04/2017 sửa đổi bởi TT 24/2025,
  Luật BHYT sửa đổi 2024, giá dịch vụ, dịch tễ, xu hướng điều trị). Tìm thêm khi viết (WebSearch), ghi nguồn vào `sources`, cập nhật file này khi có văn bản mới.
- Cách trình bày `thi-truong` ("Thị trường & thực tế lâm sàng"): một thủ thuật / một dòng sản phẩm nhìn từ 3 phía — nhu cầu và thói quen của bác sĩ (khảo sát), chính sách
  (danh mục, thanh toán), điều MMH / MANI đáp ứng — kết bằng 2–3 điều người làm thị trường cần nhớ.

## 6. Mẫu file nguồn
```json
{ "slug": "nhan-01-goc-tien-phong", "series": "nhan", "order": 1,
  "module": { "id": "glocom", "name": "Glôcôm", "part": 1, "of": 6 }, "format": "giang",
  "title": "…", "intro": "2 câu giới thiệu", "goals": ["3–4 mục tiêu"], "key": ["3 điều cần nhớ"],
  "terms": [{ "vi": "vùng bè", "en": "trabecular meshwork", "note": "giải nghĩa ngắn" }],          // ≥ 6, phải có trong lời giảng
  "sources": [{ "kind": "byt|guide|book|study|mmh", "t": "tên đầy đủ", "url": "" }],               // ≥ 1 byt hoặc guide
  "lines": [["A", "[warmly] Lời giảng viên."], ["B", "Lời học viên."]],
  "quiz": [{ "q": "…", "opts": ["4 lựa chọn"], "a": 0, "why": "giải thích", "at": "đoạn chữ của lượt chứa đáp án" }],   // 8 câu (≥ 6)
  "next": "Tập sau: … + 1 câu gợi mở", "fictional": false,
  "push": "≤ 150 ký tự: tóm tắt hấp dẫn cho thông báo đẩy (không có ⇒ lấy câu đầu của intro)" }
```

## 7. VIDEO BÀI GIẢNG (03/12/2026, người dùng yêu cầu — bài chuyên môn dạng video, podcast dùng chung tiếng của video)
App tự vẽ từng cảnh theo giây của giọng đọc (`vid.js` / `vid.css`) — không phải file MP4: hình giải phẫu SVG nét ở mọi màn hình, ~5 MB / bài, sửa 1 câu không phải dựng lại.
Âm thanh = MP3 của tập (nghe như podcast khi tắt màn hình / rời trang). **Một giảng viên** trình bày, văn phong bài giảng học thuật, dễ hiểu (không trò chuyện 2 người).
Quy trình mỗi bài (người dùng duyệt 2 lần, Claude làm trong phiên do người dùng mở — không tự động):
1. Đọc lộ trình (`data/acad/syllabus.json`) + bài đã phát / trong kho ⇒ đề xuất 2–3 chủ đề nối tiếp ⇒ **dàn ý** (`docs/video/<slug>-dan-y.md`: mục tiêu, các phần + hình từng cảnh, 8 câu kiểm tra) ⇒ người dùng duyệt.
2. Hình: SVG trong `media/fig/<series>/` do script sinh (`tools/fig/<series>_<chủ đề>.py`, dùng lại được cho bài sau). Quy ước id: phần giải phẫu = tên ngắn (lớp `.dim` = mờ khi làm nổi phần khác) ·
   nhãn `L-…` (lớp `.lbl`; nhãn cho khung phóng to dùng hệ số `k`) · lớp tuỳ chọn `.opt` (dòng chảy, vòng khoanh, dụng cụ…) — ẩn cho tới khi lời giảng gọi. Không dùng ảnh người bệnh, tài liệu `Confidential/`.
3. File nguồn `docs/video/<slug>.json` (mẫu: `nhan-01-goc-tien-phong.json`): như mục 6 + `"video": true`, `"draft": true`, `scenes` (lay = title | list | key | refs | fig | cmp; views {tên:[x,y,w,h]}), lời giảng chỉ người nói "A" với dấu cảnh:
   `{s:<cảnh>}` sang cảnh · `{+<id>}` hiện · `{x:<id>}` ẩn · `{*<id>[,<id>]}` làm nổi · `{-}` bỏ làm nổi · `{z:<khung>}` phóng / thu · `{i}` hiện mục kế · `{t:<thuật ngữ>}` thẻ thuật ngữ (phải có trong terms).
   Dấu đặt ĐÚNG chỗ lời nói tới phần đó. `node tools/acad.mjs add docs/video/<slug>.json` kiểm: cảnh, id có trong SVG, khung nhìn, thuật ngữ, số mục; 1.300–2.800 chữ (8–16 phút).
4. Kiểm hình: `python3 -m http.server 8791` ⇒ `#/acad/nhap/<slug>` (bản nháp, chạy theo giờ ước tính), chụp khung máy tính + điện thoại (mọi cảnh), sửa tới khi không có nhãn bị cắt / chồng.
   Gửi người dùng: ảnh các cảnh + **kịch bản đọc** `node tools/vid_script.mjs data/acad/bank/<slug>.json` (PDF: đoạn theo cảnh, cách đọc tên riêng) ⇒ duyệt lần 2.
5. Duyệt xong: bỏ `"draft"` (giọng ElevenLabs) hoặc đặt `"voice": "self"` (người dùng tự đọc) ⇒ add lại ⇒ commit + push main. `due` không phát bài nháp / bài chờ giọng tự đọc, và không phát bài sau trước bài đó.
   - ElevenLabs: `tools/audio.py` gọi bản `/with-timestamps` ⇒ mốc từng từ (`turns[i].w`) ⇒ `tools/vidtime.mjs` gắn giây cho cảnh — cảnh khớp lời chính xác. ~900 ký tự / phút giọng Việt.
   - Tự đọc: người dùng gửi file ghi âm vào phiên ⇒ đặt vào `data/acad/rec/<slug>/01.m4a…` trên NHÁNH LÀM VIỆC (phiên Claude không tạo được Releases) ⇒ workflow **Video bài giảng — giọng tự đọc**
     (`tools/vid_rec.py`: lọc tạp âm, faster-whisper, khớp kịch bản, cắt đoạn đọc vấp, MP3 lên Releases `acad-rec-<slug>`) ghi mốc + `rec` vào bài trong kho và xoá file ghi âm khỏi nhánh ⇒ xem log
     (tỉ lệ khớp, câu "chưa thấy trong bản ghi" ⇒ đọc bổ sung hoặc sửa lời cho khớp) ⇒ gộp main (squash: không mang file âm thanh).
6. App: trang tập có khung video phía trên (chương, phụ đề bật / tắt, thẻ thuật ngữ, toàn màn hình, phím F), lời giảng + thuật ngữ + bài kiểm tra như cũ. Admin thấy "Bản nháp chờ duyệt" ở trang Giảng đường.
