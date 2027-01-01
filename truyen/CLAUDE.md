# Canh Ba: app đọc truyện (`/truyen/` của trang MMH Daily)

Người dùng (Giang) là **người đọc**. Trả lời tiếng Việt, ngắn. App riêng của người dùng, không liên quan nội dung MMH; không đưa dữ liệu công ty vào đây.
Trang: https://manimedicalhanoi.github.io/MMH-Daily/truyen/ (kho và trang đều công khai).

## BẮT ĐẦU TỪ ĐÂY (cập nhật sau mỗi hồi)
| Truyện | Đã đăng | Việc tiếp theo |
|---|---|---|
| Tàn Kiếm (`tan-kiem/`) | Hồi 1 (5.200 chữ, 5 tranh), Hồi 2 (4.800, 4), Hồi 3 (5.200, 4), Hồi 4 (5.300, 5), Hồi 5 (6.700, 5). Hồi 1 tới 4 ra 01/01/2027, Hồi 5 ra 02/01/2027; cả năm hồi **viết lại cho liền mạch 02/01/2027**. Đều đã qua ChatGPT; giọng 29, 36, 22, 25, 31 câu (thu thêm 67 câu 02/01/2027) | **Hồi 6**, nối ngay câu cuối Hồi 5, rồi lần lượt các hồi sau |

Người dùng nói "làm tiếp truyện", "ra hồi 2" ⇒ làm trọn từ viết tới đăng theo mục **Ra một hồi mới**, không hỏi lại về kịch bản. Chỉ dừng hỏi ba việc: nối ChatGPT (gửi mã đăng nhập), xin phép thu giọng (tốn credit công ty), duyệt nhân vật mới.
Nhiều hồi một lúc thì làm xong, đăng xong hồi này mới sang hồi sau, để người dùng có cái đọc và góp ý kịp áp dụng.

Đọc theo thứ tự trước khi viết:
1. Dàn ý mật `dan-y.b64` (lệnh ở mục dưới): sự thật, manh mối phải trả, mục 8 "Đã ra". Rồi **kịch bản mật `kich-ban.b64`**: từng cảnh của Hồi 6 tới 30 (Hồi 5 đã ra), lịch ngày, bảng bí mật, đường đi đồ vật, ai biết gì. Viết hồi nào theo đúng kịch bản hồi ấy.
2. `tan-kiem/nguon/hoi-1.txt` và hồi gần nhất: giọng văn, cách gắn tiếng. Đây là mức chất lượng tối thiểu.
3. `tan-kiem/nguon/du-lieu.py`: những gì người đọc đã biết về nhân vật, thế cục.

## Người dùng đã chốt
- Truyện chữ kiếm hiệp dài, lôi cuốn, bi tráng, khoảng 90% chữ. Có tranh quyền đoạt lợi, âm mưu chính trị xen giang hồ.
- **Không cho biết trước cốt truyện.** Chỉ gửi nhân vật mới để duyệt.
- Câu chữ phải qua ChatGPT (Codex). Tranh kiểu hoạt hình kiếm hiệp Trung Quốc, chi tiết, đẹp, làm kỹ, không nửa người nửa tranh.
- Lướt tới đâu tiếng tự bật tới đó, chữ tả tiếng gì thì kêu đúng tiếng đó. Giọng "phim chưởng" ở chỗ gay cấn.
- Đọc chủ yếu trên điện thoại.
- **Hành văn phải liền mạch (người dùng chê Hồi 2, 02/01/2027: "nối hành văn bị cụt, không hay, hơi khó hiểu, dồn dập mà cụt quá").** Luật này đứng trên mọi lời dặn "gọn, dồn nhịp" khác:
  - Câu kể trung bình 12 tới 17 chữ, dài ngắn xen nhau; câu tối đa 4 chữ dưới 10%, chỉ dành cho đỉnh điểm. Đo bằng `van.py tan-kiem do`.
  - Câu nào cũng rõ ai làm gì, câu sau nối câu trước bằng từ nối tự nhiên. Đoạn 3 tới 6 câu, không để chuỗi đoạn một câu.
  - Đầu mỗi cảnh một hai câu dẫn: ở đâu, lúc nào, có ai, nối với cảnh trước ra sao. Chuyện hồi trước thì nhắc lại khéo, người đọc dễ quên.
  - Thoại lúc nào cũng biết ai nói, xen động tác, nét mặt. Ám chỉ, mẹo, mưu kế thì thêm nửa câu cho sáng; riêng manh mối bí mật vẫn để ngỏ.
- **Mạch truyện liền, không mâu thuẫn, bí mật lộ dần (người dùng, 01/01/2027).** Mỗi hồi trả ít nhất một câu hỏi cũ và mở một câu mới; chi tiết nào đã đăng thì hồi sau phải theo.
- **Cuốn hút, có cao trào, bi tráng, bất ngờ (người dùng, 01/01/2027).** Cách làm cho mỗi hồi:
  - Một đỉnh rõ ràng: dồn từ giữa hồi, có lúc tưởng thua hẳn, nhân vật tự quyết chứ không nhờ may. Sau đỉnh là một quãng lặng ngắn.
  - Một mất mát thật, không lấy lại được trong hồi đó. Bi tráng nằm ở việc người ta biết giá mà vẫn chọn, không nằm ở lời than.
  - Một cú lật: người đọc ngỡ ra, nhưng đọc lại thấy đã có dấu từ trước (gieo ít nhất một hồi, mỗi dấu một câu, không tô đậm).
  - Cứ ba hồi có một hồi lớn. Hồi yên vẫn phải có nguy hiểm treo trên đầu.
  - Chỗ yếu của Hồi 1 tới 4, tránh lặp: phe ác nói hay hơn là đáng sợ; ai cũng đáp khô và hóm như nhau; nhiều phe ra mắt dồn dập mà không nhắc lại; câu 7 tới 8 chữ đều đều (xen câu dài); "hồi lâu, mãi sau, im lặng" quá 5 lần một hồi; nữ chính hỏi và chờ nhiều hơn tự quyết.
- **Võ công (người dùng hỏi, 01/01/2027)**, tiêu chí cho mỗi trận:
  - Có luật và có giá: chiêu mạnh phải mất một thứ thật, dùng không được tuỳ tiện. Không tự nhiên mạnh lên.
  - Đòn nói lên người: mỗi người một lối đánh riêng, che tên vẫn nhận ra.
  - Thắng bằng lẽ: nhìn ra thói quen, địa thế, món đồ trong tay. Không thắng vì "công lực cao hơn".
  - Cao thấp rõ: người đọc biết ai hơn ai, hơn ở điểm nào, để lo đúng lúc.
  - Nhìn thấy được: ai đứng đâu, đòn từ đâu tới, trúng vào đâu. Ít tên chiêu, tên nào cũng đáng nhớ.
  - Trận nào cũng khác: khác chỗ, khác mục đích, khác cách thắng. Đánh xong cục diện phải đổi.
  - Khinh công, nội công có giới hạn: bị thương thì bước nặng, mệt thì chậm. Không bay lượn vô cớ.
  - Cứ hai hồi có ít nhất một trận đáng nhớ; trận lớn dài từ 600 chữ.

## Luật quan trọng nhất
- `*/mat/` là dàn ý bí mật của từng truyện. **Không kể, không gợi ý, không trích cho người dùng**, kể cả trong lời nhắn, tên commit, tên việc, mô tả lệnh, chú thích ảnh. Kho công khai nên dàn ý được mã hoá cho khỏi đọc nhầm: không lưu bản chữ thường vào kho, không ghi cốt truyện vào tệp này.
  - Mở: `base64 -d truyen/tan-kiem/mat/dan-y.b64 | gunzip > /tmp/dan-y.md`
  - Cất: `gzip -9n < /tmp/dan-y.md | base64 > truyen/tan-kiem/mat/dan-y.b64`
  - `kich-ban.b64` mở và cất y như vậy. Sửa xong chạy `python3 truyen/cong-cu/kiem-kich-ban.py tan-kiem`: bắt ngày lùi, người chết rồi còn có mặt, bí mật lộ khi chưa gieo đủ ba lần, số đếm nhảy. Phải hết lỗi mới đẩy lên.
- Nhân vật mới có tên và hồ sơ: gửi người dùng duyệt ảnh và hồ sơ trước, không kèm cốt truyện.

## Ra một hồi mới
1. **Viết** `tan-kiem/nguon/hoi-N.txt`: 4.500 tới 6.500 chữ, 2 tới 5 tranh, cuối hồi có móc câu và dòng `@het`. Mỗi hồi có một nước cờ quyền lực, một cái giá, một chi tiết đọc lại mới hiểu. Gắn tiếng ngay khi viết (cách viết ở dưới).
   ChatGPT đã chê Hồi 1: giải thích thừa sau hình ảnh; lạm dụng "như"; đoạn giới thiệu nghề nặng thuyết minh; cảnh đấu trí chưa đủ sâu. Tránh sẵn các lỗi này.
2. **Đưa qua ChatGPT**: viết `nguon/ghi-chu-N.txt` (người đọc đã biết gì từ hồi trước, không ghi bí mật), rồi `python3 truyen/cong-cu/van.py tan-kiem lien N > /tmp/de.txt` (viết lại cả hồi cho liền mạch; lệnh `de` cũ chỉ sửa từng đoạn, dễ làm văn cụt). Nối Codex theo skill `gpt-soat-chu` (`gpt.py kiem`, `gpt.py noi`) rồi `gpt.py hoi /tmp/de.txt --ra /tmp/tra.txt`. Không dùng lệnh `soat`, lệnh đó cho chữ giao diện.
   Ghép: `van.py tan-kiem ghep N /tmp/tra.txt` (tự kiểm đủ tiếng, tranh, con số, rồi đo nhịp câu) (bản trước nằm ở `hoi-N.truoc.txt`, không lên kho). Rồi so từng đoạn: lấy lại chữ cũ ở chỗ mất manh mối, sai luật truyện, hoặc dở hơn. Lần trước phải giữ lại 13 đoạn. Lỗi hay gặp khi viết lại: nối nhầm hai đêm khác nhau, cho nhân vật biết điều họ chưa biết, đổi cách xưng hô (Vô Ngân gọi thằng Nhặt trống không hoặc "ngươi"), thêm "ạ, cô ạ" vào lời Vô Ngân vốn khô gọn, nói toạc điều cảnh phút cuối chỉ cho thấy.
   Không nối được Codex ⇒ gửi người dùng tệp đề bài để họ đính vào ChatGPT, dán câu trả lời về. Trong lúc chờ vẫn vẽ tranh, chế tiếng. Người dùng không tiện thì đăng trước bằng chữ của Claude và nói rõ hồi này chưa qua ChatGPT.
3. **Tranh**: `cong-cu/ve-gpt.py` (ChatGPT vẽ, kèm tranh cũ làm mẫu), cách tả ở `tan-kiem/nguon/tranh-loi-ta.md` (lời tả và seed từng nhân vật, chép nguyên để mặt giống các hồi trước). Ảnh gốc để `/tmp/tranh/<tên>.png`, rồi `python3 truyen/cong-cu/tranh.py tan-kiem <tên>`. Tên tranh trong truyện không bắt đầu bằng `nv-`, `bia`, `mo-`. Soi từng ảnh ở cỡ lớn trước khi dùng.
4. **Giọng** (sau khi người dùng đồng ý): `cong-cu/thu-giong/HUONG-DAN.md`. Chưa được đồng ý thì bỏ các `[[g-…]]`, vẫn đăng.
5. **Dựng và thử**: `python3 truyen/cong-cu/dung.py`, rồi `thu/app.py`, `thu/tieng.py`. Đọc lại cả hồi trên khổ 390 px.
6. **Ghi sổ**: bảng BẮT ĐẦU TỪ ĐÂY ở trên; mục 8 của dàn ý (việc đã xảy ra, trạng thái lúc kết hồi, ai biết gì, chi tiết mới, chỗ đổi so với kịch bản); sửa các hồi sau trong kịch bản cho khớp; `du-lieu.py` nếu truyện đã lộ điều hồ sơ còn giấu.
7. **Đăng**: `git pull --rebase origin main && git add truyen && git commit -m "Canh Ba: Tàn Kiếm hồi N" && git push origin HEAD:main` ⇒ GitHub tự đăng trang, khoảng 2 tới 5 phút. Mở trang thật xem một lần. Nút "Đọc Hồi N" tự hiện ở cuối hồi trước và trang chủ, không phải sửa app.
8. **Báo người dùng**: hồi mấy đã lên, tên hồi, đã qua ChatGPT chưa, credit đã dùng. Không tóm tắt nội dung.

Máy mới cần: `python3` với numpy, scipy, Pillow, opencv; `ffmpeg`. Khi làm tranh: `realesrgan-ncnn-py` chưa có bản cho Python 3.13, dùng 3.12: `python3.12 -m venv /tmp/v312 && /tmp/v312/bin/pip install numpy pillow opencv-python-headless realesrgan-ncnn-py`, thêm `apt-get update && apt-get install -y libomp5-18 libvulkan1`, rồi chạy `/tmp/v312/bin/python truyen/cong-cu/tranh.py …`. Khi thử: `pip install playwright==<số bản của gói node playwright có sẵn>` để dùng trình duyệt đã cài.
Thử tiếng của một hồi: `thu/tieng.py trang 55 <đoạn bắt đầu> <số hồi>`. ChatGPT có hạn mức theo giờ: dồn đủ chữ của hồi rồi mới gửi.

## Thêm truyện mới (chữ hoặc tranh)
Tạo `truyen/<ten-khong-dau>/` gồm `nguon/du-lieu.py`, `nguon/hoi-1.txt`, `nguon/boi-canh.txt`, `anh/`, `am/`, `mat/`. Chép mẫu từ `tan-kiem`. Bắt buộc trong `TRUYEN`: `ten`, `loi`, `bia`, `cuoi`; tuỳ chọn: `bia_alt`, `mo` (đúng 3 ảnh ngang 1000x620 cho màn mở), `nhac`, `the_cuc`, cùng `NV`, `TC`, `TC0`. Có từ 2 truyện trở lên thì trang chủ tự hiện kệ vuốt ngang và mục Kho truyện. Thứ tự: `truyen/thu-tu.json`, vd `["tan-kiem","truyen-moi"]`.
Truyện tranh: thêm `@kieu tranh` ở đầu hồi, rồi mỗi trang một dòng `@anh ten | mô tả`; ảnh nối liền nhau, xen chữ và tiếng vẫn được.

## Cách viết tệp hồi
- `@so 1`, `@ten Câu trên | Câu dưới`, `@bia ten-anh`, `@anh ten | mô tả`, `@fx lua|la|long|mua|suong|trang|-` (hiệu ứng rơi), `***` chuyển cảnh, `*…*` in nghiêng, `@het …`. Mỗi đoạn cách nhau một dòng trống.
- `@nen mua.6+cang.3`: lớp nền từ đoạn kế tiếp (`am/n-*.mp3`, số sau dấu chấm là độ to 0 tới 1).
- `[[ram|*Rầm!*]]`: tiếng động gắn vào chữ (`am/t-*.mp3`, dùng chung mọi truyện). `[[g-tro|"Câu thoại."]]`: giọng đọc (`<truyện>/am/g-*.mp3`), chữ phải khớp câu đã thu, app tô đỏ từng chữ. `[[n:mua.1|chữ]]`: đổi nền giữa đoạn.
- Có sẵn: nền `bien buon cang chim de gio la lua mua muu nuoc suong`; tiếng động xem `ls truyen/am`. Độ to từng tiếng: bảng `CA` trong `cong-cu/dung.py`.

## Giọng, tranh, tiếng
- Giọng: mã giọng từng người ở `tan-kiem/nguon/loi-nhan-vat.json` và dàn ý. Tốn credit công ty ⇒ **hỏi người dùng trước mỗi lần thu**, xong báo số credit đã dùng. Người chưa có giọng thì chọn giọng tiếng Việt mới, giữ cố định từ đó.
- Tranh: nét hoạt hình cổ trang Trung Quốc, viền mực đậm, nhiều chi tiết. Nhân vật mới cần `nv-<id>.webp` (chân dung) và `mat-<id>.webp` (`mat.py <truyện> <id>,x,y,r`: tâm và bán kính khuôn mặt), thêm vào `NV` trong `du-lieu.py`, thêm dòng vào `tranh-loi-ta.md`.
- `cong-cu/`: `tranh.py` phóng nét, tạo mép cọ; `mat.py` cắt mặt; `sach.py` dọn viền, triện giả; `giong.py` xử lý giọng thô; `tieng-theo-chu.py`, `nhac.py`, `tron.py` chế tiếng và nhạc. Nơi để nguyên liệu: biến `GOC` (ảnh, mặc định `/tmp/tranh`), `AMTHAT` (kho tiếng, mặc định `/tmp/am-that`).

## App
- `index.html`, `app.js`, `app.css`, `mo-man.js` (màn mở), `sw.js` (đệm, đọc được khi mất mạng), `manifest.webmanifest`, `icons/`. Chạy `dung.py` sau mỗi lần sửa js, css, ảnh, tiếng: nó đổi số `?v=`, thiếu bước này máy người đọc vẫn dùng bản cũ.
- Chỗ đọc dở, cỡ chữ lưu trên máy: `localStorage["canhba.v1"]`, khoá hồi `<truyện>:<số hồi>`. Đổi cấu trúc thì phải chuyển dữ liệu cũ.
- Nút Quay lại của điện thoại: mỗi lớp mở ra gọi `vaoLop(hàm đóng)`, đóng bằng `raLop()`.
- Cài đặt: app nằm trong phạm vi của MMH Podcast, nên Android đã cài MMH Podcast sẽ không hiện hộp cài Canh Ba (giới hạn của Chrome). Cách xử lý ghi sẵn trong hộp Cài. Không đổi `scope` của MMH Daily vì việc này.
- Thử: `cong-cu/thu/app.py` (cài, đọc, quay lại, mất mạng), `thu/tieng.py trang 90 62` (tiếng kêu đúng chữ), `thu/mo.py` (quay màn mở). Không được để thanh cuộn ngang ở 340, 390, 1280 px.
