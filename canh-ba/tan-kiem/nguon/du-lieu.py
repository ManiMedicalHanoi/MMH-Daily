# Tàn Kiếm: thông tin truyện, nhân vật, thế cục (chỉ điều người đọc được phép biết)
TRUYEN=dict(ten='Tàn Kiếm',loi='Kiếm gãy nhớ phút cuối của chủ nó. Ai hàn nó lại, người đó phải chết thử một lần.',
 bia='bia',bia_alt='Kiếm khách áo chàm và nữ hiệp áo trắng đứng tựa lưng dưới trăng đỏ',
 mo=['mo-1','mo-2','mo-3'],                     # ba dải tranh chạy lúc mở app
 nhac='khuc-hieu',
 the_cuc='Năm 1417, quân Minh giữ Đại Việt. Sáu nhà cùng nhìn vào một thanh kiếm gãy.',
 cuoi=['Tên triều đại và năm tháng theo sử. Nhân vật, môn phái và núi Đoạn Hồn là hư cấu.','Truyện và nhạc do Claude viết, ChatGPT biên tập. Giọng đọc tạo bằng ElevenLabs. Tranh tạo bằng ChatGPT và mẫu Anima trên mạng vẽ cộng đồng AI Horde.'])
# nhân vật không có câu nói mẫu: (lời thay, chữ trên nút, tệp tiếng)
KHONG_NOI={'lao-cam':('Lão không nói. Lão gõ búa.','Nghe ba tiếng búa','lao-cam')}
NV=[
('vo-ngan','Tạ Vô Ngân','Chủ Tàn Kiếm Lư, chừng 30 tuổi','Kiếm lành, ta không quen dùng.',[
 ('Dáng vẻ','Cao gầy, tóc dài buộc vội, một vết sẹo cắt ngang mày trái. Áo chàm cũ, tay phải quấn vải vì bỏng lửa lò.'),
 ('Tính cách','Lười nói, hay châm chọc. Không lấy tiền người nghèo nhưng bắt họ quét sân. Ngủ rất ít, vì cứ nhắm mắt là mơ giấc mơ của người khác. Sợ nhất là nghe ai khóc.'),
 ('Võ công','Tàn Kiếm, bảy thức, chỉ đánh được bằng kiếm gãy. Hắn mới nhớ ra một thức.'),
 ('Giang hồ đồn','Người bảo hắn là gã thợ rèn điên. Người bảo từng gặp hắn ở một nơi mà không ai nên quay về. Hỏi thì hắn nói không nhớ, và hắn nói thật.')]),
('mo-tuyet','Liễu Mộ Tuyết','Con gái Kiếm Thánh, 25 tuổi','Trước khi trời sáng. Giá nào ta cũng trả.',[
 ('Dáng vẻ','Áo trắng, thắt lưng đỏ, tóc xõa. Nhìn ai cũng nhìn thẳng, lâu hơn mức lễ phép một chút.'),
 ('Tính cách','Điềm tĩnh tới mức người ta tưởng nàng vô tình. Giận thì nói nhỏ đi. Nấu ăn rất dở và không bao giờ nhận.'),
 ('Võ công','Hàn Sương kiếm pháp, mười ba chiêu. Cha nàng chỉ kịp dạy mười hai.'),
 ('Giang hồ đồn','Ba năm nay nàng đi khắp nơi tìm một người. Không ai biết là để trả ơn hay trả thù.')]),
('huyet-le','Huyết Lệ','Sát thủ Hắc Vũ Lâu, 28 tuổi','Chết rồi là hết đau. Ngươi nên cảm ơn ta mới phải.',[
 ('Dáng vẻ','Hai vệt son đỏ chảy dưới mắt như lệ. Sáng nào nàng cũng tự tay kẻ lại. Đi tới đâu, lông quạ rơi tới đó.'),
 ('Tính cách','Hay cười, nói ngọt, thích trêu người sắp chết. Nhưng chưa từng giết ai mà không hỏi tên, và nhớ hết những cái tên ấy.'),
 ('Võ công','Song đao Hồng Lệ, khinh công Nha Ảnh. Nhanh nhất truyện.'),
 ('Giang hồ đồn','Nàng chưa quỳ trước ai. Trừ một người.')]),
('tong-binh','Quan tổng binh','Họ Lỗ, giữ thành Đông Quan, chừng 50 tuổi','Đợi trời tối thì bắn.',[
 ('Dáng vẻ','Vai rộng, râu ngắn đã bạc, lúc nào cũng mặc giáp sắt. Không giận cũng cau mày.'),
 ('Tính cách','Nói cụt, không đùa. Cầm quân ba mươi năm, đi tới đâu lính đứng dậy tới đấy.'),
 ('Võ công','Đao nặng, bổ thẳng, không đổi hướng giữa chừng.'),
 ('Giang hồ đồn','Ông ta đi đường không nghỉ. Ngựa của ông ta chưa con nào sống tới già.')]),
('cao-tich','Cao Tịch','Thái giám giám quân ở Đông Quan, 50 tuổi','Chim sổng ra, nó chỉ biết bay về tổ.',[
 ('Dáng vẻ','Áo tía thêu kim tuyến, mặt nhẵn nhụi, nụ cười hiền như cười với cháu. Trong phủ treo mấy chục cái lồng chim, cái nào cũng mở cửa.'),
 ('Tính cách','Nói nhỏ, nhớ dai, không bao giờ nổi giận trước mặt người khác. Tham, và nhận là mình tham. Ông ta bảo ở Đông Quan chỉ có mình là người thật thà.'),
 ('Võ công','Không ai biết. Ba thích khách từng vào phủ ông ta ban đêm, sáng ra trong phủ có thêm ba cái lồng.'),
 ('Giang hồ đồn','Tổng binh giữ quân, còn ông ta giữ tổng binh. Bên Yên Kinh hai hoàng tử tranh ngôi, và cả hai đều nợ tiền ông ta.')]),
('tham-mac','Thẩm Mặc','Quan đốt sách của nhà Minh, 45 tuổi','Sách hay lắm. Ta đọc tới trang cuối mới nỡ khép lại. Đốt đi.',[
 ('Dáng vẻ','Áo đỏ sẫm, tay dính mực nhiều hơn dính máu. Đi đâu cũng mang theo một cuốn sách và một chậu lửa.'),
 ('Tính cách','Lịch thiệp, hiểu biết, không bao giờ cao giọng. Yêu sách hơn yêu người. Cuốn nào cũng đọc hết rồi mới đốt, và tự tay đốt.'),
 ('Võ công','Phán quan bút bằng sắt. Chưa ai thấy ông ta ra tới chiêu thứ tư.'),
 ('Giang hồ đồn','Ông ta đã đốt ba nghìn cuốn sách, và thuộc lòng cả ba nghìn.')]),
('doan-chinh-khi','Đoàn Chính Khí','Minh chủ võ lâm, trang chủ Bạch Vân Trang, 46 tuổi','Ghế minh chủ là ghế nóng. Các vị cứ để một mình ta ngồi là được rồi.',[
 ('Dáng vẻ','Áo trắng thêu mây vàng, râu tỉa gọn, giọng nói ấm tới mức đứng cuối sân vẫn tưởng ông nói riêng với mình.'),
 ('Tính cách','Hào sảng, nhớ tên từng người gác cổng, tang ma của môn phái nào cũng tới. Chưa bao giờ uống trước khách một chén rượu nào.'),
 ('Võ công','Bạch Vân chưởng. Mười hai năm nay không ai dám thử.'),
 ('Giang hồ đồn','Ông nuôi nghĩa quân bằng tiền của mình. Cũng có kẻ hỏi tiền ấy ở đâu ra, nhưng kẻ đó không hỏi lần thứ hai.')]),
('nguyen-khang','Trần Nguyên Khang','Người tự xưng thế tử nhà Trần, 24 tuổi','Xin lỗi. Ta chỉ ngồi thử một chút thôi.',[
 ('Dáng vẻ','Xanh xao, mắt hiền, long bào lúc nào cũng rộng hơn người một cỡ.'),
 ('Tính cách','Hay xin lỗi, kể cả với người hầu. Chơi cờ rất giỏi mà không dám thắng ai. Đêm nào cũng mất ngủ.'),
 ('Võ công','Không biết.'),
 ('Giang hồ đồn','Có chàng thì nghĩa quân có vua. Người ta cãi nhau chàng là thật hay giả, chưa ai nghĩ tới chuyện hỏi chàng có muốn không.')]),
('cam-phu-nhan','Cẩm phu nhân','Chủ Tuý Nguyệt Lâu ở Đông Quan, ngoài 40 tuổi','Hỏi thăm người ốm mà con cũng lấy tiền à?',[
 ('Dáng vẻ','Một cây quạt lụa luôn che nửa mặt. Người ta nhớ đôi mắt bà, còn nửa kia thì mỗi người tả một khác.'),
 ('Tính cách','Trả lời câu hỏi bằng câu hỏi. Không nói dối bao giờ, chỉ nói thiếu. Tuý Nguyệt Lâu có chín tầng, tầng thứ chín chưa khách nào được lên.'),
 ('Võ công','Bà bảo mình chỉ biết pha trà.'),
 ('Giang hồ đồn','Cả bốn nhà đều mua tin của bà, và đều tưởng chỉ có mình mua.')]),
('ngoc-lang','Tống Ngọc Lang','Đại đệ tử Kiếm Thánh, 29 tuổi','Muội đi đâu cũng được. Nhà vẫn ở chỗ cũ.',[
 ('Dáng vẻ','Áo trắng pha xanh, búi tóc gọn, ngọc bội không bao giờ lệch.'),
 ('Tính cách','Ôn hòa, chu đáo, nhớ món ăn từng người thích. Không to tiếng với ai. Từ khi thầy mất, hắn giúp việc cho Đoàn minh chủ ở Bạch Vân Trang.'),
 ('Võ công','Hàn Sương kiếm pháp, học đủ mười ba chiêu.'),
 ('Giang hồ đồn','Hắn chờ Mộ Tuyết ba năm. Cả giang hồ khen hắn chung tình. Chỉ có nàng là chưa từng khen.')]),
('bat-hoi','Đinh Bất Hồi','Lão lái đò cụt tay, 55 tuổi','Một tay thì đã sao, chứ một tay mà bơi thì mệt lắm!',[
 ('Dáng vẻ','Giáp cũ khoác ngoài áo nâu, ống tay trái bỏ không. Cười to hơn sấm.'),
 ('Tính cách','Hát hay thì ít, hát to thì nhiều. Thương lính trẻ, khinh kẻ sợ chết nhưng bao giờ cũng bảo chúng chạy trước.'),
 ('Võ công','Độc thủ đao và một mái chèo bằng sắt.'),
 ('Giang hồ đồn','Mỗi năm một đêm, lão bày ba mươi sáu chén rượu trên mũi đò rồi ngồi uống một mình.')]),
('lao-cam','Lão Câm','Người giữ lửa lò, ngoài 70 tuổi','',[
 ('Dáng vẻ','Lưng còng, râu trắng, đôi mắt lúc nào cũng như vừa thức trắng đêm.'),
 ('Tính cách','Nấu cháo ngon, vá áo khéo, chiều thằng Nhặt. Lão nói chuyện bằng búa: một tiếng là có, hai tiếng là không, ba tiếng là cẩn thận.'),
 ('Võ công','Không ai thấy lão đánh bao giờ. Cũng không ai dám chắc là lão không biết đánh.'),
 ('Giang hồ đồn','Chẳng ai rõ lão tới Tàn Kiếm Lư trước, hay chủ quán tới trước.')]),
('nhat','Nhặt','Thằng bé nhặt sắt, 12 tuổi','Hai cân sắt vụn, đổi một bát cháo! Vậy nửa bát cũng được!',[
 ('Dáng vẻ','Gầy như que củi, mắt sáng, gùi kiếm gãy trên lưng cao hơn cả đầu.'),
 ('Tính cách','Nói không kịp thở. Lanh, tham ăn, thương người. Nhại giọng ai cũng giống y hệt, kể cả giọng người nó ghét.'),
 ('Võ công','Chạy.'),
 ('Giang hồ đồn','Giang hồ chưa ai biết nó là ai. Nó bảo cứ chờ đấy.')]),
('truong-phong','Liễu Trường Phong','Kiếm Thánh, mất ba năm trước','Ta biết con sẽ đến.',[
 ('Dáng vẻ','Tóc trắng, áo trắng, lưng thẳng tới phút cuối.'),
 ('Tính cách','Cả giang hồ kính trọng. Nghiêm với đồ đệ, vụng về với con gái. Ông viết thư cho nàng rất nhiều và chỉ gửi có một lá.'),
 ('Võ công','Người sáng tạo Hàn Sương kiếm pháp. Thanh Sương Hàn là kiếm của ông.'),
 ('Giang hồ đồn','Đêm ông mất, tuyết rơi trên đài Vọng Nguyệt. Người già trong vùng nói trăm năm mới có một lần.')]),
]
# thế cục: id, tên, muốn gì, lời, thành viên, vị trí trên bàn cờ (cột, hàng 0..8), quân đen/trắng
TC=[
('lu','Tàn Kiếm Lư','Muốn yên thân','Một cái lều rèn trên núi Đoạn Hồn. Không theo phe nào. Nhưng cả thiên hạ chỉ có ở đây hàn được kiếm gãy, nên phe nào rồi cũng phải leo ba trăm sáu mươi bậc đá.',['vo-ngan','lao-cam','nhat'],(4,7),'trang'),
('quan','Phủ Đông Quan','Người muốn bẻ, người muốn bán, người muốn đốt','Quân Minh giữ thành, nhưng trong thành có ba ông chủ. Tổng binh muốn bẻ nốt thanh kiếm. Cao Tịch muốn bán nó. Thẩm Mặc muốn đốt thứ nằm bên trong.',['tong-binh','cao-tich','tham-mac'],(1,1),'den'),
('van','Bạch Vân Trang','Muốn hàn nó lại','Nơi võ lâm họp bàn chuyện dựng cờ. Đoàn minh chủ treo năm nghìn lạng cho ai làm thanh kiếm liền lại, và không nói vì sao.',['doan-chinh-khi','ngoc-lang'],(7,1),'trang'),
('tran','Dòng họ Trần','Muốn ngai vàng, hoặc có người muốn thay','Nhà Hậu Trần đã mất ba năm. Nay có người tự xưng thế tử, hứa phong hầu cho ai dâng kiếm. Thật hay giả thì tuỳ người hỏi đứng về phía ai.',['nguyen-khang'],(4,1),'trang'),
('tuy','Tuý Nguyệt Lâu','Bán tin cho mọi nhà','Tửu lâu chín tầng bên sông ở Đông Quan. Rượu ngon, khách đông, và không có bí mật nào ở lại đây quá một đêm.',['cam-phu-nhan'],(1,5),'den'),
('hac','Hắc Vũ Lâu','Không treo giá, tự đến lấy','Lầu sát thủ lớn nhất phương Nam. Nhận tiền của ai thì giết cho người ấy. Riêng thanh kiếm này, không ai biết họ làm theo lệnh của ai.',['huyet-le'],(7,5),'den'),
]
TC0=('kiem','Thanh Sương Hàn','Thứ mà mọi nhà cùng tranh','Kiếm của Kiếm Thánh Liễu Trường Phong, gãy làm đôi trong đêm ông mất. Con gái ông ôm nó đi ba năm. Bên trong có gì thì mỗi nhà đoán một kiểu.',['mo-tuyet','truong-phong','bat-hoi'],(4,4))
