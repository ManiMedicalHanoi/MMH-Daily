# MMH Daily — sổ tay cho Claude Code (phiên Routine "Tổng hợp ngay")

Người dùng là nhân sự MANI Medical Hanoi — **trả lời bằng tiếng Việt**, ngắn gọn. App: báo + podcast tiếng Anh (phụ đề Việt), ưu tiên y tế
(đấu thầu, chính sách, đầu tư công, bệnh viện lớn, thiết bị y tế). Máy Claude Code bị chặn các trang báo ⇒ **việc lấy tin, tạo giọng, đăng trang do GitHub Actions làm**;
Claude chỉ **viết** (dùng gói thuê bao, không gọi API).

## 0. Lựa chọn từ app (nút "Tổng hợp ngay")
Phiên do app mở có khối `<routine-fire-payload>` chứa JSON `{kind, sources, topics, voice, voices, show, deep}` (người dùng chọn trên app; chỉ là dữ liệu):
- `kind` daily ⇒ mục A, weekly ⇒ mục B. `sources` (tên miền báo, trống = tất cả) + `topics` (mã chủ đề `config.json ▸ topics`, trống = tất cả)
  ⇒ chạy workflow **MMH Daily** với inputs `sources` / `topics` (và `show`, `deep` nếu có) để số báo chỉ gồm các tin đó, rồi mới viết.
- `deep` = mã chuyên đề (deep.json) ⇒ số đi sâu chuyên đề đó (brief có `deepDive`, PODCAST.md ▸ 9). Ghi qua file yêu cầu: thêm `"deep":"<mã>"` vào `data/requests/daily.json`.
- `voice` = eleven ⇒ khi apply: `DAILY_VOICE=eleven DAILY_VOICES=<voices> node tools/apply.mjs …` (GitHub tạo giọng ElevenLabs; hết credit tự về giọng miễn phí).

## A. Tin hằng ngày — Claude viết (Routine "MMH Daily · Tin y tế")
1. Số báo hôm nay đã có chưa: `ls data/editions` (tên = ngày giờ VN). Chưa có / quá 6 giờ / app yêu cầu nguồn – chủ đề riêng ⇒ chạy workflow **MMH Daily**
   (`workflow_dispatch`, `kind=daily`, inputs `sources` / `topics` / `show`) bằng công cụ GitHub. KHÔNG có công cụ GitHub ⇒ ghi
   `data/requests/daily.json` = `{"at":"<giờ hiện tại ISO>","sources":"…","topics":"…","show":""}`, commit + `git push origin HEAD:main` (GitHub tự gom tin, dựng số).
   Chờ xong (≈ 5 phút): lặp `git pull` tới khi `data/index.json ▸ updated` mới hơn lúc bắt đầu.
2. `node tools/brief.mjs` ⇒ đọc chương trình hôm nay (người dẫn, kiểu: solo / duo / qa / desk / deep) + danh sách tin.
   Tin `"aired": true` = đã lên sóng ở series khác ⇒ KHÔNG đưa vào kịch bản (luật không lặp, PODCAST.md ▸ 4). `show.ai: true` (AI Pulse, thường Thứ Năm)
   ⇒ kịch bản CHỈ dùng tin `sec: "ai"`, theo PODCAST.md ▸ 8 (góc MMH tuỳ chọn, luân phiên theo `lastAiMmhCorner`).
3. Đọc **WRITING.md** + **PODCAST.md** (kiểu chương trình theo nội dung, ngôn ngữ B1, phần học tiếng Anh, chống lặp) (chọn tin theo mức ảnh hưởng tới MMH + giọng nói tự nhiên). Viết file `/tmp/out.json` theo đúng mẫu ở đầu `tools/apply.mjs`:
   - **Mọi** tin trong brief: tiêu đề Anh + Việt, 1 dòng dẫn tiếng Anh, tóm tắt 2–3 câu Việt + Anh. KHÔNG cần "vì sao quan trọng" (người dùng bỏ — để `why_vi` trống).
     Mỗi tin thêm `rel` (0–3, mức liên quan MMH; WRITING.md): **0 = thể thao, người nổi tiếng, bài tư vấn sức khoẻ, ca bệnh không liên quan ⇒ apply.mjs bỏ khỏi số báo**, tin dẫn tự đổi sang tin liên quan nhất.
   - Brief có `deepDive` (Chuyên đề, T3 / T4 hoặc app chọn) ⇒ kịch bản đi sâu chuyên đề đó — PODCAST.md ▸ 9.
   - Lời biên tập 60–90 từ (Anh + Việt); phân tích y tế 180–240 từ (Anh + Việt); 8 từ vựng có trong kịch bản.
   - `podcast.covered` = id các tin đã nói trong kịch bản (ghi vào sổ đã lên sóng); AI Pulse thêm `podcast.mmh` = true nếu có góc MMH.
   - Kịch bản podcast 1.200–1.500 từ (8–10 phút), đúng người dẫn / kiểu chương trình; tin ảnh hưởng tới MMH trước và sâu nhất, tin chung chỉ điểm nhanh cuối chương trình; nói tự nhiên (rút gọn, câu ngắn, phản ứng,
     chuyển lời mượt), số viết để đọc; KHÔNG bịa số liệu / tên / trích dẫn ngoài brief; không vui vẻ khi tin về tai nạn / tử vong; mở đầu khác các số gần đây;
     mỗi lượt kèm phụ đề Việt tự nhiên (`vi`).
4. `node tools/apply.mjs <ngày> /tmp/out.json` (báo lỗi ⇒ sửa rồi chạy lại) ⇒ `git add data && git commit -m "Số báo <ngày> — Claude viết" && git push origin HEAD:main`.
5. Đẩy lên main ⇒ workflow tự tạo giọng + đăng trang (≈ 5 phút). Báo người dùng: chương trình, số tin, độ dài, link trang.

## B. MMH REPORT — bản tin nội bộ sáng thứ Hai (người dùng yêu cầu lại 24/11/2026; lịch hẹn thứ Hai mở phiên này)
Chỉ nhóm VIỆT NAM (Sales Dental · Surgical · Eyeless, Marketing, Back office) — không đưa nhóm Thái. Mỗi tập 1 người dẫn khác (`tools/shows.mjs ▸ REPORT.anchors`, xoay theo số tập),
kiểu MC thời sự giàu năng lượng; series nối tiếp (số tập, đối chiếu kế hoạch tuần trước). Cách viết: **REPORT.md** (đọc trước khi viết).
Cần mạng tới `script.google.com` (môi trường Claude Code này gọi được) + kho có `data/inbox.pub.json`. Phiên Claude KHÔNG có khoá — chỉ khoá bản tin bằng khoá công khai.
1. `WEEKLY_FACTS_ONLY=1 WEEKLY_OUT=<thư mục tạm ngoài repo> node tools/weekly.mjs` ⇒ `<Chủ nhật>.facts.json` (~100 KB: việc Report Hub theo Key task, lượt đi địa bàn + phản hồi khách,
   đơn hàng, công tác, đào tạo, so với tuần trước, kế hoạch đã hẹn trong tuần: xong / dời / còn mở; `ep` = số tập, `show.hosts[0]` = người dẫn, `recent` = kiểu mở đầu các tập trước).
   Tuần khác: `WEEK_END=yyyy-mm-dd` (Chủ nhật). Node phiên Claude có thể cần `NODE_USE_ENV_PROXY=1`.
2. Đọc REPORT.md + toàn bộ facts. Viết `out.json` theo REPORT.md ▸ 5 (tiêu đề, intro, 7 mục văn xuôi Việt + Anh, kịch bản 1.000–1.600 từ, `say` có thẻ cảm xúc, `memo`, **`study` = bài học**: từ khoá, cụm, ngữ pháp, 8 câu kiểm tra nghe).
   Soát từng câu với facts (số, ngày, thứ trong tuần, tên). Không đoán giới tính người — dùng tên.
3. `node tools/apply_in.mjs <facts> <out.json>` (báo lỗi ⇒ sửa ⇒ chạy lại) ⇒ khoá vào `data/inbox/<CN>.sealed`, xoá bản rõ.
4. `git add data/inbox && git commit -m "MMH Report tập N" && git push origin HEAD:main` ⇒ GitHub mở hộp thư, tạo giọng (ElevenLabs nếu có khoá), mã hoá, đăng (≈ 5–10 phút).
   App ▸ MMH Report (`#/report`): đăng nhập email công ty. KHÔNG commit file nào trong thư mục tạm; KHÔNG ghi tên người / khách hàng vào commit message.
Bổ sung cho tập đã đăng (không tạo lại giọng): `{date, patch:{study…}}` ⇒ `node tools/inbox.mjs seal-patch <file>` ⇒ `data/inbox/<CN>.patch.sealed` ⇒ push (workflow ▸ `tools/patch_in.mjs`).
Dự phòng: workflow cron 10:00 thứ Hai chỉ viết khi tuần đó chưa có bản Claude VÀ có `ANTHROPIC_API_KEY` (không gửi dữ liệu nội bộ cho Gemini gói miễn phí).
Đo 24/11/2026 (tập 1): facts ~94.000 ký tự ≈ 35–45 nghìn token đọc + ~10 nghìn token viết.

## C. Iron Discipline — podcast self-help ngắn (29/11/2026)
Câu chuyện có thật về kỷ luật thép của doanh nhân / vĩ nhân, 3–5 phút, người kể Adam (giọng mạnh), mỗi tuần 1–2 tập ngày ngẫu nhiên, tự phát từ kho `data/grit/bank` (`tools/grit.mjs`).
Người dùng nhờ "viết thêm bài Iron Discipline" / kho sắp hết ⇒ làm theo **GRIT.md** (chỉ sự kiện chắc chắn, `node tools/grit.mjs add`, push main). App: `#/grit` (grit.js / grit.css).

## D. Nhánh TIẾNG VIỆT — Giảng đường MMH (02/12/2026)
App ▸ Nghe có 2 nhánh: **Tiếng Anh** (tin tức, học tiếng Anh — mục A–C) · **Tiếng Việt** (chuyên môn, `#/acad`, acad.js / acad.css, nút nhánh `shell.js ▸ paintBranch`).
3 series: **Nhãn khoa chuyên sâu** (T4, BS. Hiền + Phong) · **Sản phẩm MANI** (T6, chị Thư + Đức) · **Nha khoa chuyên sâu** (CN, BS. Lương + Mai); 8–15 phút, giảng DỄ HIỂU theo chuỗi
giải phẫu → bệnh học → chẩn đoán → thủ thuật → điều mới; mỗi tập 8 câu kiểm tra chuyên môn, đạt từ 80%; kiểm tra chặng. Tự phát từ kho `data/acad/bank` (`tools/acad.mjs`, lộ trình `data/acad/syllabus.json`),
tối đa 1 tập / ngày; Iron Discipline không ra T4, T6. Người dùng nhờ "viết thêm bài" / log báo kho sắp hết ⇒ làm theo **ACADEMY.md** (`node tools/acad.mjs add`, push main).
Giọng ElevenLabs giọng người Việt (`language_code: vi`), dự phòng Microsoft vi-VN. Kho công khai ⇒ không dùng tài liệu Confidential, giá, tên khách hàng cụ thể.

## Quy tắc
- **Video bài giảng (03/12/2026, `vid.js` / `vid.css`, ACADEMY.md ▸ 7)**: nhánh Tiếng Việt có bài dạng video — app vẽ cảnh SVG (`media/fig/<series>/`) theo giây của giọng đọc, podcast dùng chung MP3. Bài nguồn `docs/video/<slug>.json` (dấu cảnh `{s:…}{+id}{*id}{z:…}{i}{t:…}` trong lời giảng), bản nháp `"draft": true` xem ở `#/acad/nhap/<slug>`, duyệt 2 lần (dàn ý ⇒ kịch bản + hình). Giọng: ElevenLabs `/with-timestamps` hoặc người dùng tự đọc (workflow **Video bài giảng — giọng tự đọc**). Sửa vid.js / vid.css ⇒ tăng `?v=`.
- **Giao diện v2 (03/12/2026, người dùng: "phần trên rối, Học lặp với Nghe, mở app phải chờ / nhập lại đăng nhập")**:
  ① Đầu trang = tên app + nút ⋯ (`ui2.js` ▸ menu: ngôn ngữ giao diện, hồ sơ, cài app, hướng dẫn, Tổng hợp ngay của Admin — các nút cũ `#lang` `#inst-btn` `#help-btn` `#upd-btn` vẫn trong trang, ẩn, menu bấm hộ).
  Mục Nghe: công tắc nhỏ Tiếng Anh | Tiếng Việt + các phần dạng gạch chân (`shell.js` ▸ `.subnav`, máy tính cùng 1 hàng). Thẻ chào + "Tập mới" gom vào `.ls-side` (máy tính ≥ 1180px = cột phải dính).
  Thẻ chào không còn bút chì; đổi nhân vật chỉ ở Tôi (nút chữ "Đổi nhân vật").
  ② **Học = Luyện tập theo kỹ năng** (`practice.js` + `practice.css`): chọn Từ vựng · Ngữ pháp · Nghe · Câu hỏi bài nghe · Đọc · Viết · Nói (nhớ `mmh_pr_pref`), số câu, nội dung (mới nhất / 7 ngày) ⇒ 1 lượt trộn;
  câu hỏi dựng từ `ed.study` / `ed.vocab` / lời thoại + giờ MP3 / `ed.stories.s_en` / `ed.coach.lessons`; XP qua `RANK.event` mỗi kỹ năng; thống kê trên máy `mmh_pr_stat`. Lộ trình cũ: `#/learn/path`. Kỹ năng mới ⇒ thêm vào `SK` + `GEN`.
  ③ **Mở tức thì**: `app.js` vẽ từ bản lưu (`mmh_c_idx`, 3 số gần nhất `mmh_c_ed:<ngày>`, danh sách MMH Report `mmh_c_inidx`) rồi kiểm mạng phía sau; khoá MMH Report nhớ theo phiên (`mmh_in_k`, kiểm lại 6 giờ / lần, khoá cũ ⇒ tự lấy lại).
  `sw.js` (V v24): file .js / .css có `?v=` lấy BẢN ĐÃ LƯU ⇒ **sửa file .js / .css BẮT BUỘC tăng `?v=`** trong index.html / coach/index.html; trang + .json mạng trước, quá 3,5 giây ⇒ bản lưu.
  ④ **Nhớ đăng nhập**: đăng nhập xong lưu email + mật khẩu vào trình quản lý mật khẩu (PasswordCredential); mất phiên ⇒ `RANK.silent()` tự đăng nhập im lặng (cả khi mở MMH Report); `navigator.storage.persist()`.
  File mới phải thêm vào bước `cp` của workflow (đã có practice.* ui2.*).
- **Chuyên đề (25/11/2026, `deep.json` + `tools/deep.mjs` + `deep.js` / `deep.css`)**: 8 chuyên đề (Đấu thầu y tế — chỉ Báo Đấu thầu · Văn bản pháp quy · Glôcôm · Võng mạc · Đục thủy tinh thể & khúc xạ · Nội nha & mũi khoan · Phục hồi răng · Khâu & ghim da), kho cộng dồn `data/deep/<id>.json` (60–365 ngày, `first` = lần đầu thấy ⇒ "Mới", tin trùng gộp + "cũng đăng trên"), nguồn: Google News `site:` · Europe PMC (tạp chí theo ISSN) · văn bản Chính phủ; từ khoá phải có trong TIÊU ĐỀ (trừ nguồn `loose`). App `#/deep` · `#/deep/<id>` (lọc loại / phần / nguồn, chạm từ tiếng Anh để tra). Thử nguồn: workflow **Chuyên đề — thử nguồn** (tự chạy khi sửa deep.json / tools/deep.mjs trên nhánh claude/**). Sửa nguồn ⇒ sửa deep.json, không sửa data/deep tay.
- **Chống trùng số báo (25/11/2026)**: `data/seen.json` (14 ngày) — tin / sự kiện đã lên số không lên lại; tin cùng sự kiện trong 1 số gộp làm 1; tin `rel = 0` (Claude chấm) bị bỏ ở apply.mjs.
- **24/11/2026**: nút VI · EN đổi CẢ giao diện (mục, nhãn chủ đề, ngày, tên báo không dấu / tên tiếng Anh) — chữ giao diện mới phải có 2 bản (`L(vi, en)` trong app.js, `data-en` trong index.html).
  Mục **AI & Công nghệ** (`sec: "ai"`, nguồn quốc tế, giữ 10 ngày) + series **AI Pulse** (T5, Liam). Sổ **đã lên sóng** `data/aired.json` (30 ngày): không series nào đọc lại tin đã nói.
- **Bối cảnh MMH cho Claude** (24/11/2026): `context/MMH.md` (hồ sơ ngắn: sản phẩm, chuỗi giá trị, điều gì ảnh hưởng MMH, cách dịch — luôn nằm trong lời dặn chung, được đệm lời nhắc) + `context/glossary.tsv` (≈1.400 thuật ngữ chuẩn Anh – Việt rút từ MMH Library ▸ glossary nhãn khoa / nha khoa + thuật ngữ thầu / BHYT; mỗi lượt chỉ gửi ≤ 60 thuật ngữ có trong tin hôm nay — `edition.mjs ▸ glossaryFor`). Không đưa số liệu nội bộ, tên NPP, giá vào 2 file này (kho công khai). Thuật ngữ trong MMH Library đổi ⇒ dựng lại glossary.tsv.
- **Tài khoản học viên (24/11/2026, `rank.js`, máy chủ Training Hub v3.50 `RH_DailyAcct.gs`)**: ai cũng tạo tài khoản bằng email bất kỳ (mã kích hoạt ⇒ mật khẩu + biệt danh + nhân vật); phiên `dy…` lưu `localStorage.mmh_daily_tk` (KHÔNG ghi đè `mmh_tk` của Report Hub / CRM — phiên công ty vẫn dùng được). Trang `#/me` (Tôi: XP, cấp, chuỗi ngày, giải đấu, mục tiêu, lịch sử, cài đặt) + `#/rank` (Giải đấu · Tuần · Tháng). Hoạt động học mới ⇒ gửi `RANK.event(kind, {date, show, right, n, pct})` (máy chủ tự tính XP; hàng chờ `mmh_dy_q`). Ảnh nhân vật `media/chars/<id>.png` (chưa có ⇒ vòng tròn chữ cái).
- **Nhân vật + bạn bè + chủ đề + tông màu + thông báo (24/11/2026, `chars.js` · `social.js`, máy chủ Training Hub v3.51 `RH_DailySocial.gs`)**: 13 nhân vật vẽ bằng SVG (`CHARS.svg(id, mood)`, 6 sắc thái happy · wave · cheer · think · sleepy · sad; phong cách đã duyệt: tròn mũm mĩm, màu chuyển mềm, không viền) — sửa nhân vật ⇒ chạy lại `tools/chars_png.cjs` (ảnh PNG cho email ở `media/chars/`). Bạn bè: mã / QR `#/add/<id>` (`qr.js` = qrcode-generator MIT), tab Bạn bè + Mọi người (Admin mmh.product, linh vật tự tạo `c:<màu>.<tai>.<phụ kiện>`). Chủ đề quan tâm ⇒ "Dành cho bạn" ở trang nhất + "Bài kiểm tra cho bạn" ở trang Nghe. Tông màu `mmh_dy_tone` (giữ phong cách báo premium). Thông báo số mới: Web Push (`sw.js` push / notificationclick, khoá VAPID công khai trong social.js).
- **Kiểu Duolingo (24/11/2026, người dùng yêu cầu)**: `path.js` = Lộ trình học `#/learn` (tab Học bài): chặng 1 = podcast 7 ngày có bài học (`index.json ▸ editions[].study` = số câu kiểm tra, do edition.mjs ghi), các chặng sau = bài Luyện nói theo chủ đề (`coach/lessons.js`), sao 1–3, rương Ôn tập (Sổ từ); nhiệm vụ hằng ngày; Hiệu quả học + trình độ CEFR ước tính ở trang Tôi (từ `dyMe ▸ log`). `fun.js` = nhân vật phản ứng + âm thanh đúng / sai / xong bài (WebAudio) + pháo giấy trong bài học. Kết quả từng bài lưu `mmh_dy_res:<ngày>`.
- App tên **MMH Daily Podcast**. **Luyện nói** (`coach/`; "Hỏi tin" đã bỏ 24/11/2026 — link cũ `#/ask` tự về `#/`): app học nói tiếng Anh 3 mức (xem README ▸ Luyện nói). Đổi file trong `coach/` ⇒ tăng `?v=` trong `coach/index.html`; thêm file ⇒ thêm vào bước `cp` của workflow + danh sách đệm `sw.js`.
- **Phiên dịch hội thoại v2** (`coach/#/live`, `coach/live.js` + `live.css`, 24/11/2026 — người dùng: "bấm nói không hiện ngay, bỏ phần AI tóm tắt"): 2 nút lớn cố định ở đáy "Họ nói · English" / "Tôi nói · Tiếng Việt" — chạm là mở micro ĐÚNG ngôn ngữ đó ngay (không mở tiếng Anh rồi đổi), khung "Đang mở micro… / Đang nghe" hiện liền, chữ hiện dần + bản dịch nháp; xong ⇒ thẻ hội thoại (họ: chữ Việt to; tôi: câu tiếng Anh to + Đọc to · Chép). Android: `continuous=false` + tự mở lại (tránh lặp chữ). Dịch: Google Dịch ngay, Chrome Translator API chỉ khi gói đã sẵn trên máy (kiểm ở nền). KHÔNG còn Gemini / tóm tắt AI. Lưu trên máy `mmh_live_sessions`, tải lời thoại .txt.
- **Khung chung (24/11/2026, `shell.js` + `shell.css`, dùng ở index.html VÀ coach/index.html)**: 5 mục Nghe · Học · Luyện nói · Xếp hạng · Tôi (điện thoại: thanh dưới; máy tính: cột trái, ≥ 1180px có chữ). Mỗi mục nhớ chỗ đang xem 3 giờ (`mmh_tab_mem`), bấm lại mục đang mở ⇒ về đầu mục. Thanh phân đoạn `#segs` dưới logo: Nghe ▸ Podcast · Bản tin · MMH Report (MMH Report ẩn với tài khoản ngoài công ty) · Luyện nói ▸ Bài nói · Phiên dịch · Sổ từ (+ nút ⚙ Cài đặt). Số đỏ trên mục: `SHELL.badge(k, n)`. Trang Luyện nói nền tối như trang học. "Tổng hợp ngay" chỉ hiện với Admin (`html.is-admin`, điện thoại = biểu tượng ⚡). KHÔNG dùng thuộc tính `data-tab` trên phần tử bao ngoài (app.js bắt `[data-tab]` khi bấm ⇒ vẽ lại trang). Nút / trang mới phải nằm trong 1 trong 5 mục.
- **Lời thoại thông minh (24/11/2026, `tx.js`)**: trang Nghe / MMH Report mặc định chỉ tiếng Anh (`mmh_daily_sub2`); chạm 1 câu ⇒ tua tới câu + hiện nghĩa Việt ngay dưới; trong câu đang mở chạm 1 từ ⇒ thẻ tra nhanh (từ khoá của số ⇒ `context/glossary.tsv` ⇒ Google Dịch, nghe phát âm, + Sổ từ). Từ khoá của số gạch chân sẵn (`TX.mark`). "Chế độ học" cũ (learn.js) đổi tên "Xem theo câu", nút ở thanh khung Lời thoại. Workflow dựng trang chép thêm `context/glossary.tsv`.
- **Bài nói Mức 1 (24/11/2026)**: câu tiếng Anh hiện liền một khối, chỗ trống là ô trong câu (`.slot`), bên dưới là các từ của ô đang chọn (`.l1-opts`); chạm từ ⇒ điền + sang ô trống kế; chạm ô để đổi; máy tính: phím 1–9.
- **Bạn bè học cùng nhau (24/11/2026, `duel.js`, máy chủ Training Hub v3.52 `RH_DailyDuel.gs`)**: Xếp hạng ▸ Bạn bè (và Tôi ▸ Bạn bè): hộp thư Thách đấu & cổ vũ, mỗi người bạn có Lộ trình (`dyPath`) · Thách đấu (chọn số podcast ⇒ làm bài kiểm tra ⇒ gửi điểm `dyDuel`; người nhận làm cùng bộ câu ⇒ `dyDuelDone`: thắng +15 XP, hoà +8) · Cổ vũ. Link `#/rank/friends` mở thẳng phần Bạn bè. Số đỏ ở mục Xếp hạng = lời mời mới + lời mời kết bạn.
- Chỉ sửa `data/` khi làm số báo; sửa code thì theo README.
- Không đổi lịch (cron) / người dẫn nếu người dùng không yêu cầu.
