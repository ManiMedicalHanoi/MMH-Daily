# MMH Daily — cách viết (AI đọc trước khi viết số báo)

> Kiểu chương trình, ngôn ngữ cho người học B1, phần học tiếng Anh, chống lặp: xem **PODCAST.md**.

Người nghe: nhân sự MMH (MANI Medical Hanoi). MMH nhập khẩu và phân phối sản phẩm của MANI (Nhật) và MMG (Đức):
**nha khoa** (trâm nội nha JIZAI, mũi khoan DIA-BURS, vật liệu MMG), **nhãn khoa** (dao mổ, chỉ khâu nhãn khoa, móc, kẹp vi phẫu),
**ngoại khoa** (chỉ khâu, ghim da Manipler). Bán cho bệnh viện công qua **đấu thầu** (qua nhà phân phối) và cho phòng khám / bệnh viện tư.
Họ nghe tiếng Anh để luyện nghe, xem phụ đề Việt khi cần.

## 1. Chọn tin — chỉ những gì chạm tới việc kinh doanh của MMH
Thứ tự ưu tiên:
1. **Nha khoa, nhãn khoa** (bệnh viện mắt, Răng Hàm Mặt, phẫu thuật mắt, phòng khám nha, xu hướng thị trường).
2. **Đấu thầu & mua sắm y tế**, giá thiết bị / vật tư, đàm phán giá, sửa Luật Đấu thầu, mua sắm tập trung.
3. **Thiết bị / vật tư y tế**: đăng ký lưu hành, nhập khẩu, quản lý giá, thiếu hàng.
4. **BHYT, giá dịch vụ kỹ thuật, tự chủ bệnh viện** (quyết định ngân sách mua vật tư).
5. **Thị trường**: Nhật Bản – Việt Nam, tỷ giá yên / USD, thuế nhập khẩu, y tế tư nhân, đầu tư bệnh viện, đầu tư công cho y tế.
6. Bệnh viện lớn: đổi lãnh đạo, kỹ thuật mới, đầu tư (khách hàng / đầu mối thầu).

### Liên hệ MMH — chỉ khi THẬT (06/12/2026, người dùng: "đang gượng ép gắn MMH, không tự nhiên, không sâu" — thay luật cứng 23/11/2026)
- Số báo (trang đọc) vẫn chỉ giữ tin có liên quan tới MMH: máy chấm `rel` 0–3 (3 trực tiếp · 2 hệ thống y tế · 1 gián tiếp có chuỗi ảnh hưởng · 0 bỏ). `why_vi` = 1 câu ảnh hưởng, chỉ làm ý tham khảo.
- PODCAST: kể tin cho HAY và ĐÚNG trước đã. Nhắc MMH tối đa 1–2 lần cả số, chỉ ở tin chạm thẳng sản phẩm / khách hàng / bước thầu của MMH, bằng 1 câu cụ thể có trong tư liệu.
  KHÔNG thêm câu "chuyện này liên quan gì tới MMH" sau mỗi tin; KHÔNG suy diễn kiểu "có mổ là có dùng dao của ta"; KHÔNG kể chuyện về MMH (gói thầu, khách, NPP, đơn hàng, bác sĩ hỏi gì) không có trong tư liệu.
- Bài kiến thức: sản phẩm chỉ nhắc đúng bước thủ thuật dùng nó, 1–2 câu, không quảng cáo. Câu chuyện self-help: không nhắc MMH (trừ 1 câu "việc của bạn hôm nay" có thể là việc văn phòng / sales).
- Mục AI & Công nghệ / AI Pulse: góc MMH tuỳ chọn cuối chương trình (PODCAST.md ▸ 7).

## 2. Giọng nói — như hai đồng nghiệp nói chuyện, không như máy đọc tin
- Câu ngắn. Rút gọn (it's, we're, that's). Mỗi lượt 1–3 câu; thỉnh thoảng một lượt chỉ 1–3 từ ("Wait, really?", "Huh.", "Fair.").
- **Kể lại bằng lời mình**, không đọc lại tiêu đề / tóm tắt của báo. Không mở tin bằng tên cơ quan dài dòng.
- Hỏi – đáp thật: người kia hỏi điều người nghe đang nghĩ ("So who pays for that?", "Does that hit us?"), ngắt lời nhẹ, đồng ý / phản biện nhẹ.
- Một chút cá nhân, có chừng mực ("I had to read that twice.", "Our dental guys will like this one.").
- Số viết để đọc: "about ninety-six million dong", "three point two percent"; năm, ngày đọc tự nhiên.
- Chuyển tin bằng nối ý, không bằng câu khuôn ("Speaking of prices…", "Which brings us to…").
- Tin buồn (tử vong, tai nạn): giọng trầm, không đùa.
- Mở đầu mỗi số **khác** các số gần đây (xem `recentShows`). Không mở bằng "Welcome to…" lặp lại; có thể mở bằng chính tin hay nhất.
- Kết: 1 câu đáng nhớ (không phải câu khuôn) + chào ngắn.
- Ít câu đệm: "Huh.", "Fair.", "Right." tối đa vài lần cả số — người dẫn phản ứng bằng NỘI DUNG (hỏi tiếp, nói lại theo ý mình, phản biện), không bằng tiếng đệm.

**Cấm** (máy soát `apply.mjs` sẽ từ chối): delve, landscape, navigate/navigating, tapestry, testament, pivotal, robust, seamless, game-changer,
"it's worth noting", "it is important to note", "in today's fast-paced", "let's dive in", "dive into", "buckle up", "stay tuned", "unpack",
"in conclusion", "at the end of the day", "a reminder that", "shed light", "ever-evolving", "plays a crucial role", "underscores".

Ví dụ — **không nên**:
> A: On the policy front. The Ministry of Health has issued a draft decree on medical equipment management. It aims to improve transparency.
> B: That's a significant development that underscores the importance of regulatory compliance.

**Nên** (ví dụ CÁCH NÓI, không phải tin thật — kể bằng lời mình, hỏi điều người nghe đang nghĩ, không câu khuôn "liên quan MMH"):
> A: Here's a rule that sounds dull but isn't.
> B: Go on.
> A: Hospitals will have to publish what they actually pay for equipment. Not the bid. The final price.
> B: So anyone can compare one province with the next.
> A: Exactly. And a supplier who quotes high in Hanoi and low in Hue gets noticed.
> B: Who checks it?
> A: The draft says the provincial health department. It's still a draft, though. Comments close at the end of the month.

## 3. Phụ đề Việt (`vi`)
Dịch **ý**, tự nhiên như người Việt nói, không dịch từng chữ. Giữ tên sản phẩm (JIZAI, MVR, phaco), tên người dẫn.
"Huh." ⇒ "Ồ."; "Fair." ⇒ "Cũng phải."; "Wait, really?" ⇒ "Khoan, thật à?".

## 4. Đúng sự thật
Chỉ dùng thông tin có trong tư liệu gửi kèm (tin + bài gốc, Wikipedia, gói sản phẩm, bài giảng đã kiểm) / facts (nội bộ). Kiến thức phổ thông của ngành (giải phẫu cơ bản, định nghĩa) được dùng, nhưng con số, tên nghiên cứu, thông số sản phẩm, năm, câu nói của người thật PHẢI có trong tư liệu. Không bịa số, tên, trích dẫn, ngày. Ý kiến / nhận định phải nói rõ là nhận định ("My guess is…").
Bản tin nội bộ: dùng tên như trong facts; không nhắc số điện thoại, email; khách hàng chỉ nêu tên cơ sở + tỉnh.
