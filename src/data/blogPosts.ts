export interface BlogPostSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  keyword: string;
  category: string;
  publishedAt: string;
  readingTime: string;
  intro: string;
  sections: BlogPostSection[];
  ctaLabel: string;
  ctaHref: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'thiep-cuoi-online-la-gi-kinh-nghiem-chon-va-gui-moi-chuan-chinh',
    title: 'Thiệp Cưới Online Là Gì? Kinh Nghiệm Chọn Và Gửi Mời Chuẩn Chỉnh Cho Cặp Đôi',
    description:
      'Tìm hiểu chi tiết về thiệp cưới online, cách cá nhân hóa tên từng khách mời, gắn bản đồ Google Maps, xác nhận tham dự RSVP và lưu ý khi gửi qua Zalo/Messenger.',
    keyword: 'thiệp cưới online',
    category: 'Cẩm Nang Thiệp Cưới',
    publishedAt: '2026-11-10',
    readingTime: '6 phút đọc',
    intro:
      'Trong những năm gần đây, thiệp cưới online đã trở thành lựa chọn quen thuộc song hành cùng thiệp giấy truyền thống. Không chỉ giúp gửi mời nhanh chóng tới bạn bè ở xa hoặc đồng nghiệp công ty, một tấm thiệp điện tử được chuẩn bị chỉn chu còn giải quyết nhiều bài toán thực tế như chỉ đường đến đúng sảnh tiệc, thống kê số người tham dự và nhận lời chúc mừng lưu giữ lâu dài.',
    sections: [
      {
        heading: '1. Thiệp cưới online giải quyết những khó khăn gì khi tổ chức lễ cưới?',
        paragraphs: [
          'Với thiệp giấy truyền thống, cặp đôi thường phải in dư số lượng để phòng sai sót, mất nhiều thời gian hẹn gặp trực tiếp hoặc gửi chuyển phát cho bạn bè ở tỉnh xa. Khi có sự thay đổi nhỏ về giờ đón khách hay tên sảnh tiệc, việc chỉnh sửa trên bản in gần như không thể thực hiện nếu không in lại toàn bộ.',
          'Ngược lại, thiệp cưới online hoạt động như một trang web thu nhỏ được tối ưu riêng cho màn hình điện thoại. Chỉ cần một đường dẫn duy nhất, bạn có thể gửi qua Zalo, Messenger hoặc mã QR, cập nhật lại nội dung bất kỳ lúc nào và đính kèm đầy đủ tiện ích tương tác mà thiệp giấy không thể có.',
        ],
        bullets: [
          'Tích hợp bản đồ Google Maps bấm một chạm để khách mở ứng dụng dẫn đường trực tiếp tới nhà hàng hoặc tư gia.',
          'Đồng hồ đếm ngược thời gian tới giờ cử hành hôn lễ giúp khách mời dễ ghi nhớ lịch trình.',
          'Form xác nhận tham dự (RSVP) thống kê chính xác số lượng khách đi cùng để hai bên gia đình đặt mâm cỗ hợp lý, tránh dư thừa hoặc thiếu chỗ.',
          'Sổ lưu bút trực tuyến giữ lại trọn vẹn lời chúc của người thân và bạn bè sau ngày trọng đại.',
        ],
      },
      {
        heading: '2. Những tiêu chí quan trọng để chọn nền tảng làm thiệp cưới online',
        paragraphs: [
          'Không phải mẫu thiệp điện tử nào cũng mang lại trải nghiệm tốt cho người nhận. Khi khách mời mở link từ Zalo hoặc Messenger trên điện thoại, tốc độ tải trang và bố cục hiển thị rõ ràng là hai yếu tố quyết định cảm xúc đầu tiên.',
          'Ngoài ra, bạn nên ưu tiên các nền tảng cho phép dùng thử và xem trước trực tiếp trên thiết bị thật trước khi thanh toán. Hãy kiểm tra kỹ xem gói dịch vụ có giới hạn lượt xem công khai hay không, thời gian lưu trữ bao lâu và có tùy chọn bỏ logo quảng cáo khi nâng cấp hay không.',
        ],
        bullets: [
          'Hiển thị mượt mà trong trình duyệt tích hợp của Zalo và Facebook Messenger trên cả iOS lẫn Android.',
          'Hỗ trợ cá nhân hóa tên và xưng hô của từng khách mời ngay trên đường dẫn riêng (ví dụ: Kính mời Anh Tuấn — Bạn Chú Rể).',
          'Cho phép tự điều chỉnh phông chữ, màu nền, ảnh cưới và nhạc nền theo đúng phong cách bộ ảnh Pre-wedding của bạn.',
          'Chính sách giá và thời hạn lưu trữ minh bạch, có bản sao lưu dự phòng khi hết hạn gói miễn phí.',
        ],
      },
      {
        heading: '3. Cách gửi thiệp cưới online vừa lịch sự vừa tạo thiện cảm',
        paragraphs: [
          'Nhiều cặp đôi băn khoăn rằng gửi thiệp qua tin nhắn liệu có bị thiếu trang trọng với người lớn tuổi hay họ hàng thân thiết. Cách dung hòa hiệu quả nhất là sử dụng thiệp giấy cho bậc phụ huynh, họ hàng lớn tuổi và khách mời trang trọng tại địa phương, đồng thời dùng thiệp cưới online cho bạn bè, đồng nghiệp, khách mời ở xa hoặc gửi nhắc lịch trước ngày cưới 2–3 ngày.',
          'Khi gửi thiệp online, tuyệt đối tránh chỉ dán một đường link trống trơn vào nhóm chat chung. Hãy tạo đường dẫn cá nhân hóa có tên riêng của từng người, đi kèm một đoạn tin nhắn ngắn gọn, chân thành và xưng hô đúng vai vế.',
        ],
        bullets: [
          'Gửi thiệp trước ngày tổ chức từ 10 đến 14 ngày để khách sắp xếp công việc và xác nhận RSVP.',
          'Soạn sẵn lời chào riêng theo từng nhóm: bạn đại học, đồng nghiệp, anh chị em họ hàng.',
          'Kiểm tra lại link xem trước trên điện thoại trước khi bấm gửi hàng loạt, đặc biệt là ngày âm lịch/dương lịch và số tài khoản ngân hàng.',
        ],
      },
      {
        heading: '4. Quy trình tạo thiệp cưới online nhanh trên LoveStory',
        paragraphs: [
          'Tại LoveStory, bạn có thể chọn một mẫu có sẵn trong kho giao diện, mở trình thiết kế Studio để thay ảnh cưới, chỉnh thông tin hai họ, gắn vị trí Google Maps và xuất bản dùng thử miễn phí tới 300 lượt xem trong 30 ngày.',
          'Khi đã hài lòng với giao diện và số lượng khách truy cập thực tế bắt đầu tăng, bạn có thể nâng cấp gói Thiệp Xinh (399.000đ), Trọn Vẹn (899.000đ) hoặc Trọn Gói (1.990.000đ) để mở không giới hạn lượt xem và ẩn dòng quảng bá nền tảng.',
        ],
      },
    ],
    ctaLabel: 'Khám Phá Kho Mẫu Thiệp Cưới',
    ctaHref: '/templates',
  },
  {
    slug: 'mau-thiep-cuoi-dep-2026-chon-phong-cach-nao-hop-bo-anh-pre-wedding',
    title: 'Mẫu Thiệp Cưới Đẹp 2026: Chọn Phong Cách Nào Hợp Với Bộ Ảnh Pre-Wedding Của Bạn?',
    description:
      'Gợi ý cách chọn mẫu thiệp cưới đẹp hài hòa với tone màu bộ ảnh cưới: từ phong cách Đỏ Rượu Vang truyền thống, Tối Giản Hàn Quốc đến Bìa Thư Sáp và Tạp Chí Editorial.',
    keyword: 'mẫu thiệp cưới đẹp',
    category: 'Xu Hướng Thiết Kế',
    publishedAt: '2026-11-16',
    readingTime: '6 phút đọc',
    intro:
      'Một mẫu thiệp cưới đẹp không nhất thiết phải quá cầu kỳ nhiều chi tiết, mà quan trọng nhất là sự đồng điệu giữa màu sắc, phông chữ và cảm xúc của bộ ảnh cưới. Khi tổng thể thiệp và ảnh hòa làm một, khách mời sẽ cảm nhận rõ câu chuyện riêng của hai bạn ngay từ giây đầu tiên mở thiệp.',
    sections: [
      {
        heading: '1. Phong cách Đỏ Rượu Vang (Burgundy) & Họa tiết truyền thống Việt Nam',
        paragraphs: [
          'Nếu bộ ảnh của bạn có áo dài ăn hỏi, lễ gia tiên hoặc tổ chức tiệc tại nhà hàng trang trọng có sự tham dự của đông đảo người thân hai họ, các mẫu mang tông đỏ đô, vàng đồng hoặc kem ấm luôn là lựa chọn an toàn và dễ lấy thiện cảm.',
          'Điểm cần lưu ý ở phong cách truyền thống là giữ độ tương phản cao giữa chữ và nền. Chữ tiêu đề có thể dùng kiểu serif cổ điển hoặc chữ viết tay thanh mảnh, trong khi phần ngày giờ, địa điểm và tên phụ huynh hai bên nên dùng chữ dễ đọc để người lớn tuổi xem thoải mái trên màn hình nhỏ.',
        ],
      },
      {
        heading: '2. Phong cách Tối Giản Hàn Quốc (Korean Minimalist)',
        paragraphs: [
          'Những bộ ảnh chụp studio phông trơn, váy cưới dáng suông thanh lịch hoặc chụp ngoại cảnh ánh sáng tự nhiên rất hợp với phong cách tối giản. Nền trắng kem, xanh sage dịu hoặc be nhạt kết hợp với nhiều khoảng trống giúp bức ảnh cưới trở thành tâm điểm tuyệt đối.',
          'Với bố cục tối giản, bạn không nên nhồi nhét quá nhiều đoạn văn dài. Hãy cô đọng thông tin thành từng khối rõ ràng: tên cặp đôi, lời mời ngắn, mốc thời gian chính, bản đồ và album ảnh.',
        ],
      },
      {
        heading: '3. Phong cách Phong Bì Mở Thiệp 3D (Envelope Reveal)',
        paragraphs: [
          'Hiệu ứng chạm mở nắp phong bì kèm con dấu sáp tạo nên khoảnh khắc bất ngờ thú vị trước khi toàn bộ nội dung thiệp hiện ra. Phong cách này đặc biệt phù hợp khi bạn gửi link cá nhân hóa có in sẵn tên người nhận ở mặt ngoài phong bì.',
          'Trên Studio của LoveStory, bạn có thể chọn nhiều kiểu nắp phong bì và màu dấu sáp khác nhau tùy theo chủ đề tiệc: tiệc sân vườn xanh rêu, tiệc tối sang trọng hay phong bì trắng ngọc trai.',
        ],
      },
      {
        heading: '4. Phong cách Tạp Chí Nghệ Thuật (Editorial Magazine)',
        paragraphs: [
          'Nếu hai bạn đầu tư chụp một bộ ảnh Pre-wedding đậm chất điện ảnh hoặc thời trang đường phố, bố cục dạng bìa tạp chí với tiêu đề lớn đặt khéo léo trên ảnh toàn màn hình sẽ tôn lên thần thái của cả hai.',
          'Để phong cách Editorial giữ được nét sang trọng, hãy ưu tiên những bức ảnh có bố cục thoáng ở vùng trên hoặc vùng dưới để đặt chữ, tránh che vào khuôn mặt nhân vật. Trong Studio, bạn có thể tinh chỉnh vị trí, độ mờ nền hoặc lớp phủ tối nhẹ để chữ luôn sắc nét.',
        ],
      },
      {
        heading: '5. Mẹo nhỏ giúp mọi mẫu thiệp trông chuyên nghiệp hơn',
        paragraphs: [
          'Dù chọn phong cách nào, ba yếu tố kỹ thuật nhỏ nhưng tác động rất lớn đến thẩm mỹ là: đồng bộ tối đa 2–3 phông chữ trên toàn thiệp, cắt ảnh theo tỷ lệ nhất quán trong album và chọn nhạc nền nhẹ nhàng vừa âm lượng.',
        ],
        bullets: [
          'Không dùng quá 3 kiểu phông chữ khác nhau trên cùng một tấm thiệp.',
          'Ưu tiên ảnh gốc sáng rõ, hạn chế ảnh chụp màn hình bị vỡ nét.',
          'Xem thử giao diện trên cả màn hình điện thoại nhỏ (390px) trước khi gửi hàng loạt.',
        ],
      },
    ],
    ctaLabel: 'Xem Tất Cả Mẫu Thiệp Đẹp',
    ctaHref: '/templates',
  },
  {
    slug: 'cach-viet-loi-moi-dam-cuoi-hay-lich-su-gui-ban-be-va-dong-nghiep',
    title: 'Cách Viết Lời Mời Đám Cưới Hay, Lịch Sự Gửi Bạn Bè, Đồng Nghiệp Và Người Thân',
    description:
      'Tổng hợp các mẫu lời mời đám cưới tinh tế trên thiệp và tin nhắn Zalo/Messenger phù hợp từng đối tượng: bạn thân, đồng nghiệp, sếp, họ hàng và khách mời ở xa.',
    keyword: 'cách viết lời mời đám cưới',
    category: 'Lời Mời & Nghi Thức',
    publishedAt: '2026-11-22',
    readingTime: '7 phút đọc',
    intro:
      'Một tấm thiệp đẹp sẽ trọn vẹn hơn rất nhiều khi đi kèm lời mời chân thành, đúng mực và hợp vai vế. Khác với văn phong trang trọng in sẵn trên thiệp, tin nhắn gửi kèm đường dẫn thiệp cưới online là nơi bạn thể hiện sự trân trọng cá nhân đối với từng vị khách.',
    sections: [
      {
        heading: '1. Nguyên tắc vàng khi soạn lời mời đám cưới',
        paragraphs: [
          'Dù gửi cho bạn thân hay đối tác công việc, một lời mời đám cưới chuẩn mực luôn cần đủ 4 thông tin cốt lõi: lời chào xưng hô rõ ràng, thông báo ngắn gọn về hôn lễ, thời gian và địa điểm cụ thể, cuối cùng là lời cảm ơn trân trọng.',
          'Với thiệp online, hãy nhắn thêm một câu gợi ý khách bấm xác nhận tham dự (RSVP) để việc chuẩn bị bàn tiệc được chu đáo hơn, tránh cảm giác gượng gạo hay thúc ép.',
        ],
        bullets: [
          'Luôn gọi đúng tên và danh xưng của người nhận (Anh/Chị/Cô/Chú/Bạn).',
          'Không gửi một tin nhắn mẫu có chữ chung chung kiểu "Mọi người ơi" cho từng cá nhân.',
          'Tránh nhắc trực tiếp đến chuyện mừng cưới hay tiền bạc trong lời mời.',
        ],
      },
      {
        heading: '2. Mẫu lời mời gửi sếp và đồng nghiệp tại công ty',
        paragraphs: [
          'Với cấp trên hoặc đồng nghiệp lâu năm, giọng văn nên lịch sự, ấm áp và gọn gàng. Bạn có thể gửi trước thiệp giấy tại văn phòng hoặc gửi kèm link thiệp online để mọi người tiện lưu lịch và xem bản đồ địa điểm.',
          'Gợi ý mẫu tin nhắn: "Em chào anh/chị [Tên]. Tháng này gia đình em tổ chức lễ thành hôn vào lúc [Giờ] ngày [Ngày] tại [Địa điểm]. Em trân trọng gửi anh/chị tấm thiệp mời online kèm thông tin chi tiết và bản đồ chỉ đường bên dưới. Rất mong được đón anh/chị đến chung vui cùng vợ chồng em trong ngày vui này!"',
        ],
      },
      {
        heading: '3. Mẫu lời mời gửi bạn thân, bạn đại học',
        paragraphs: [
          'Với hội bạn thân, lời mời có thể tự nhiên, vui vẻ và gần gũi hơn mà vẫn giữ trọn sự trân trọng. Nếu nhóm bạn ở xa, hãy nói rõ bạn rất trân trọng tình cảm dù bạn có sắp xếp về dự trực tiếp được hay không.',
          'Gợi ý mẫu tin nhắn: "[Tên] ơi, tụi mình chính thức về chung một nhà vào ngày [Ngày] tới rồi đây! Mình gửi trước thiệp mời riêng kèm địa điểm nhà hàng để [Tên] tiện sắp xếp lịch nhé. Nhớ bấm xác nhận tham dự trên thiệp giúp mình để tụi mình xếp bàn thật chu đáo nha!"',
        ],
      },
      {
        heading: '4. Mẫu lời mời trang trọng in trên nội dung thiệp cưới',
        paragraphs: [
          'Bên trong nội dung thiệp (dành cho cả hai họ xem), văn phong truyền thống thường dùng cấu trúc: Trân trọng kính mời [Tên khách mời] tới dự bữa tiệc thân mật chung vui cùng gia đình chúng tôi tại [Địa điểm], vào hồi [Giờ], ngày [Dương lịch] (tức ngày [Âm lịch]). Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi.',
          'Nếu tổ chức lễ Vu Quy (nhà gái) và lễ Thành Hôn (nhà trai) ở hai ngày hoặc hai địa điểm khác nhau, hãy trình bày tách rõ hai phần lịch trình trên thiệp để khách mời bên nào nhìn vào cũng nắm đúng thông tin của bên đó.',
        ],
      },
    ],
    ctaLabel: 'Tạo Thiệp Cá Nhân Hóa Tên Khách',
    ctaHref: '/templates',
  },
  {
    slug: 'checklist-chuan-bi-dam-cuoi-chi-tiet-tu-a-den-z-cho-cap-doi-ban-ron',
    title: 'Checklist Chuẩn Bị Đám Cưới Chi Tiết Từ A Đến Z Cho Cặp Đôi Bận Rộn',
    description:
      'Lộ trình chuẩn bị đám cưới theo từng mốc thời gian: trước 3 tháng, trước 1 tháng, trước 2 tuần và tuần lễ cưới giúp cặp đôi kiểm soát ngân sách và không bỏ sót đầu việc.',
    keyword: 'checklist chuẩn bị đám cưới',
    category: 'Kế Hoạch Cưới',
    publishedAt: '2026-11-28',
    readingTime: '8 phút đọc',
    intro:
      'Chuẩn bị cho ngày cưới thường kéo dài nhiều tháng với hàng chục đầu việc chồng chéo giữa hai bên gia đình. Khi không có bảng theo dõi rõ ràng, các cặp đôi rất dễ bị căng thẳng vào sát ngày tổ chức. Checklist dưới đây chia nhỏ toàn bộ công việc theo từng giai đoạn để hai bạn dễ dàng phân công và kiểm soát.',
    sections: [
      {
        heading: '1. Trước ngày cưới 3–6 tháng: Chốt khung lớn và ngân sách',
        paragraphs: [
          'Đây là giai đoạn đặt nền móng quan trọng nhất. Sau khi hai bên gia đình gặp mặt thống nhất ngày đẹp tổ chức lễ ăn hỏi và lễ cưới, việc đầu tiên bạn nên làm là xác định tổng ngân sách dự kiến và danh sách khách mời sơ bộ.',
          'Số lượng khách ước tính quyết định trực tiếp đến việc chọn sảnh nhà hàng, thực đơn và chi phí trang trí. Đặt sảnh tiệc sớm từ 3–6 tháng cũng giúp bạn giữ được khung giờ đẹp vào mùa cao điểm cuối năm.',
        ],
        bullets: [
          'Thống nhất ngày giờ lễ gia tiên, lễ Vu Quy, lễ Thành Hôn với hai bên gia đình.',
          'Lập bảng dự trù ngân sách cho từng hạng mục: tiệc cưới, trang phục, nhẫn, chụp ảnh, tráp lễ.',
          'Khảo sát và đặt cọc địa điểm tổ chức tiệc cưới.',
          'Chọn studio chụp ảnh Pre-wedding và đặt lịch chụp sớm để có ảnh kịp làm thiệp.',
        ],
      },
      {
        heading: '2. Trước ngày cưới 1–2 tháng: Hoàn thiện trang phục, nhẫn cưới và thiệp mời',
        paragraphs: [
          'Khi đã nhận bộ ảnh cưới chỉnh sửa hoàn chỉnh, bạn có thể bắt tay vào chọn váy cưới, vest chú rể, áo dài cho lễ ăn hỏi và thử nhẫn cưới.',
          'Song song đó, hãy chốt danh sách khách mời chi tiết theo từng nhóm (gia đình nội ngoại, bạn bè cô dâu, bạn bè chú rể, đồng nghiệp) rồi thiết kế thiệp giấy và thiệp cưới online để sẵn sàng gửi đúng hẹn.',
        ],
        bullets: [
          'Thử và đặt may/thuê trang phục lễ gia tiên và tiệc cưới chính.',
          'Chọn dịch vụ trang điểm, quay phim chụp ảnh ngày cưới và MC/ban nhạc.',
          'Hoàn thiện thiết kế thiệp cưới online: nhập lịch trình, gắn Google Maps, bật RSVP và hộp mừng cưới VietQR.',
        ],
      },
      {
        heading: '3. Trước ngày cưới 2 tuần: Gửi thiệp mời và theo dõi RSVP',
        paragraphs: [
          'Khoảng 10 đến 14 ngày trước tiệc cưới là thời điểm lý tưởng để gửi thiệp mời hàng loạt. Với những khách đã nhận thiệp, bạn theo dõi danh sách xác nhận tham dự (RSVP) để biết ước lượng số bàn cần đặt chính thức với nhà hàng.',
          'Hãy nhờ một người thân tin cậy làm đầu mối phụ trách đón tiếp khách ở sảnh, quản lý thùng tiền mừng và điều phối đội ngũ bê tráp trong ngày lễ.',
        ],
        bullets: [
          'Gửi thiệp giấy và gửi link thiệp cưới online cá nhân hóa tên từng khách mời.',
          'Tổng hợp phản hồi RSVP để chốt số lượng mâm cỗ chính thức với nhà hàng trước 3–5 ngày.',
          'Xác nhận lại giờ có mặt với ekip trang điểm, nhiếp ảnh, xe hoa và nhà hàng.',
        ],
      },
      {
        heading: '4. Tuần lễ cưới: Kiểm tra lần cuối và giữ sức khỏe',
        paragraphs: [
          'Hai đến ba ngày trước hôn lễ, bạn nên hạn chế phát sinh thêm việc mới. Dành thời gian kiểm tra lại nhẫn cưới, lễ vật, trang phục, gửi tin nhắn nhắc lịch kèm bản đồ Google Maps tới các nhóm bạn ở xa, và ưu tiên ngủ đủ giấc để giữ tinh thần thoải mái nhất trong ngày trọng đại.',
        ],
      },
    ],
    ctaLabel: 'Bắt Đầu Thiết Kế Thiệp Cưới Ngay',
    ctaHref: '/editor/studio',
  },
  {
    slug: 'thiep-cuoi-co-ma-qr-mung-cuoi-luu-y-vietqr-de-tinh-te-va-an-toan',
    title: 'Thiệp Cưới Có Mã QR Mừng Cưới: Cách Đặt VietQR Tinh Tế, Đúng Mực Và An Toàn',
    description:
      'Hướng dẫn sử dụng tính năng hộp mừng cưới VietQR trên thiệp cưới online sao cho lịch sự, bảo mật thông tin tài khoản và thuận tiện cho bạn bè ở xa không thể đến dự.',
    keyword: 'thiệp cưới có mã QR mừng cưới',
    category: 'Tiện Ích Thông Minh',
    publishedAt: '2026-12-01',
    readingTime: '5 phút đọc',
    intro:
      'Khi có bạn bè hoặc đối tác ở xa không thể sắp xếp đến dự tiệc trực tiếp, việc hỏi xin số tài khoản để gửi quà mừng qua tin nhắn đôi khi khá bất tiện cho cả hai phía. Đó là lý do nhiều mẫu thiệp cưới online hiện đại tích hợp sẵn hộp mừng cưới VietQR ở cuối thiệp.',
    sections: [
      {
        heading: '1. Vì sao nên đặt mã VietQR trong hộp mừng cưới thay vì hiện tràn lan?',
        paragraphs: [
          'Sự tinh tế nằm ở cách hiển thị. Thay vì để mã QR to chiếm hết màn hình ngay đầu thiệp — điều dễ khiến khách mời cảm thấy thiếu tự nhiên — các mẫu thiệp thiết kế chuẩn sẽ đặt mục "Hộp Mừng Cưới" gọn gàng ở phần cuối trang hoặc ẩn sau một nút bấm trang nhã.',
          'Khách mời khi đọc hết câu chuyện tình yêu và thông tin buổi lễ mới nhìn thấy tùy chọn gửi quà mừng. Ai có nhu cầu gửi mừng từ xa chỉ cần bấm mở, quét mã VietQR bằng app ngân hàng bất kỳ là thông tin tên chủ tài khoản, số tài khoản và lời nhắn chúc mừng được điền sẵn chính xác.',
        ],
      },
      {
        heading: '2. Cách cấu hình VietQR Napas247 chuẩn trên LoveStory',
        paragraphs: [
          'Trong phần Hồ sơ đám cưới tại Studio LoveStory, bạn có thể nhập riêng thông tin ngân hàng cho Chú rể và Cô dâu (chọn đúng mã ngân hàng, số tài khoản, tên chủ tài khoản viết hoa không dấu). Hệ thống tự động tạo mã VietQR theo chuẩn Napas247.',
          'Nếu gia đình không muốn dùng hộp mừng cưới trực tuyến trên thiệp, bạn hoàn toàn có thể tắt widget Hộp Mừng Cưới chỉ với một cú nhấp chuột trong trình chỉnh sửa.',
        ],
        bullets: [
          'Kiểm tra kỹ số tài khoản và tên ngân hàng bằng cách quét thử trên chính app ngân hàng của bạn trước khi xuất bản.',
          'Nên điền tên chủ tài khoản rõ ràng khớp với tên hiển thị tại ngân hàng để khách đối chiếu yên tâm khi chuyển khoản.',
          'Có thể tách riêng 2 tab QR Chú rể và QR Cô dâu để khách mời mỗi bên dễ chọn.',
        ],
      },
      {
        heading: '3. Lưu ý về an toàn thông tin khi gắn QR lên thiệp công khai',
        paragraphs: [
          'Mã VietQR chỉ chứa thông tin nhận chuyển khoản thụ động (mã ngân hàng, số tài khoản, tên chủ tài khoản), không chứa mật khẩu hay quyền truy cập tài khoản. Tuy nhiên, để tăng sự riêng tư, thiệp cưới cá nhân của người dùng trên LoveStory được gắn thẻ không lập chỉ mục tìm kiếm (noindex) và có thể chia sẻ riêng trong danh sách khách mời thay vì đăng công khai rộng rãi.',
        ],
      },
    ],
    ctaLabel: 'Trải Nghiệm Thử Thiệp Có VietQR',
    ctaHref: '/chu-re-va-co-dau',
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
