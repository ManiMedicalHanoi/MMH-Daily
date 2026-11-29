# Iron Discipline (Kỷ luật thép) — cách viết bài (29/11/2026, người dùng yêu cầu)

Podcast **self-help ngắn** trong MMH Daily Podcast: mỗi tập = **một câu chuyện CÓ THẬT** về kỷ luật thép của một **doanh nhân** (ưu tiên)
hoặc người nổi tiếng trong lịch sử — họ rèn luyện gì mỗi ngày, vượt khó thế nào, thành công ra sao. Tiếng Anh B1, phụ đề Việt.
Người kể cố định: **Adam** (ElevenLabs "Adam – Dominant, Firm", dự phòng edge `en-US-GuyNeural`) — mạnh mẽ, dứt khoát, nói thẳng với người nghe ("you").

## Lịch
- Mỗi tuần (T2 → CN, giờ VN) **1 hoặc 2 tập vào ngày ngẫu nhiên** T2–T7 (`node tools/grit.mjs plan`), tối đa 1 tập / ngày; lượt chạy bị lỡ ⇒ ngày sau bù.
- Workflow MMH Daily (mỗi sáng) gọi `tools/grit.mjs due` ⇒ lấy bài có `order` nhỏ nhất trong `data/grit/bank/` ⇒ `data/grit/eps/<ngày>.json` ⇒ tạo giọng ⇒ MP3 lên Releases `grit-<ngày>`.
- Phát ngay: Actions ▸ MMH Daily ▸ Run workflow ▸ kind = `grit`. Kho còn ≤ 2 bài ⇒ log có cảnh báo; hết bài ⇒ không phát (không viết máy móc).

## Viết thêm bài (phiên Claude — không cần API)
1. Chọn người CHƯA có trong `data/grit/eps` + `data/grit/bank`. Ưu tiên doanh nhân (Nhật, Mỹ, châu Á…), xen người nổi tiếng (nhà văn, vận động viên, lãnh tụ…).
   Đã dùng: Kazuo Inamori, Sam Walton, Benjamin Franklin, Soichiro Honda, Nelson Mandela, Konosuke Matsushita, Thomas Edison, Colonel Sanders, Haruki Murakami, Henry Ford.
2. **Chỉ dùng sự kiện chắc chắn** (năm, tuổi, con số có nguồn phổ biến); ghi vào `facts` (tiếng Anh, hiện ở app). Không bịa câu trích dẫn —
   câu nổi tiếng chưa chắc ⇒ kể gián tiếp ("He often said…", "The story goes that…"). Không thổi phồng ("bị từ chối 1.009 lần" kiểu truyền miệng ⇒ bỏ).
3. Viết file nguồn JSON (mẫu bên dưới), chạy `node tools/grit.mjs add <file.json…>` (kiểm thẻ, độ dài 300–800 từ, vị trí từ / câu hỏi trong lời kể; xáo đáp án),
   commit `data/grit/bank` + push `main` (bài chỉ phát theo lịch). Không commit file nguồn.

## Cấu trúc một tập (3–5 phút, ~330–450 từ, 25–30 lượt)
Câu mở đánh thẳng vào cảnh / con số (không chào hỏi) → tên nhân vật + "I'm Adam, and this is Iron Discipline." → bối cảnh + khó khăn →
**kỷ luật cụ thể mỗi ngày** (giờ dậy, thói quen, hệ thống, con số) → kết quả → "So here is the lesson…" (1–2 câu) →
"Your move …" (1 việc nhỏ làm được ngay, có thể gắn việc văn phòng / sales) → "Say it with me." + 2 câu ngắn `rep` → chào kết bằng 1 câu mệnh lệnh khác nhau mỗi tập.
- Câu ngắn (≤ 14 từ, xen câu 2–4 từ), thì hiện tại để kể chuyện cho sống động, giọng mạnh nhưng không la hét, không sáo rỗng ("unstoppable", "crush it").
- Thẻ cảm xúc (ElevenLabs): tối đa 1 / lượt, ~1/3 số lượt, chỉ `[intense] [firmly] [determined] [serious] [thoughtful] [softly] [warmly]`; không thẻ trong câu `rep` và phụ đề Việt.
- Phụ đề Việt tự nhiên, xưng "bạn".

## Mẫu file nguồn
```json
{ "slug": "ten-nguoi", "order": 11, "person": "Full Name", "years": "1900–1980",
  "field": { "en": "Founder of …", "vi": "Nhà sáng lập …" },
  "title": { "en": "Name: short promise", "vi": "…" }, "intro": { "en": "2 sentences", "vi": "…" },
  "lesson": { "en": "…", "vi": "…" }, "action": { "en": "…", "vi": "…" },
  "facts": ["Year: verifiable fact", "…"],
  "lines": [["[intense] Opening line.", "Phụ đề Việt."], ["Say it with me.", "Hãy nói theo tôi."], ["Short line to repeat.", "…", true]],
  "study": {
    "words":   [{ "en": "word", "vi": "nghĩa", "ex": "đoạn chữ có trong lời kể" }],            // 6–7 từ
    "phrases": [{ "en": "chunk", "vi": "nghĩa", "use": "mẹo dùng ở chỗ làm", "at": "đoạn chữ (nếu khác en)" }],   // 3
    "grammar": [{ "p": "mẫu", "vi": "giải thích", "ex": "đoạn chữ có trong lời kể" }],          // 2
    "quiz":    [{ "kind": "gist|detail|vocab|inference", "q": "…", "opts": ["4 lựa chọn"], "a": 0, "why": "giải thích Việt", "at": "đoạn chữ của lượt chứa đáp án" }] } }  // 5
```
