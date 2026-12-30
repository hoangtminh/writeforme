import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_QUESTIONS = [
  {
    authorName: "Minh Thư",
    content:
      "Năm mới bạn có dự định hay mục tiêu nào lớn nhất muốn hoàn thành không?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Năm nay mình mong giữ được nhịp sống bình an hơn, hoàn thành tốt những dự án ấp ủ và dành thêm thời gian về thăm gia đình nhiều hơn mỗi dịp lễ Tết.",
    answeredAt: new Date("2026-12-28T09:15:00+07:00"),
    createdAt: new Date("2026-12-27T14:20:00+07:00"),
  },
  {
    authorName: "Hoàng Nam",
    content:
      "Khi gặp áp lực hoặc mất phương hướng trong công việc, bạn thường làm gì để lấy lại tinh thần?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer:
      "Mình thường tạm rời màn hình, pha một ấm trà nóng và đi bộ chậm một vòng công viên hoặc ghé ngôi chùa yên tĩnh gần nhà. Viết mọi thứ ra giấy cũng giúp đầu óc sáng rõ lên rất nhiều.",
    answeredAt: new Date("2026-12-28T11:30:00+07:00"),
    createdAt: new Date("2026-12-27T16:45:00+07:00"),
  },
  {
    authorName: "Ẩn danh",
    content:
      "Cuốn sách nào đã thay đổi góc nhìn của bạn nhiều nhất trong năm vừa qua?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer:
      "Chắc là 'Hiểu về trái tim' của thầy Minh Niệm — đọc chậm mỗi tối vài trang thấy lòng nhẹ nhõm và biết lắng nghe bản thân hơn.",
    answeredAt: new Date("2026-12-28T15:10:00+07:00"),
    createdAt: new Date("2026-12-28T08:05:00+07:00"),
  },
  {
    authorName: "Gia Hân",
    content:
      "Món ăn ngày Tết nào khiến bạn chỉ cần ngửi mùi là thấy không khí xuân ùa về ngay?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer:
      "Mùi lá dong luộc bánh chưng hòa cùng mùi hương trầm chiều 30 Tết! Chỉ cần ngửi thấy thôi là bao nhiêu mệt mỏi cả năm tan biến hết.",
    answeredAt: new Date("2026-12-28T18:00:00+07:00"),
    createdAt: new Date("2026-12-28T10:30:00+07:00"),
  },
  {
    authorName: "Quốc Bảo",
    content:
      "Nếu được gửi một lời nhắn cho bản thân cách đây 5 năm, bạn sẽ nói điều gì?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Cứ kiên nhẫn đi từng bước nhỏ, đừng quá sốt ruột khi thấy người khác chạy nhanh hơn. Mọi trải nghiệm khó khăn rồi cũng sẽ trở thành hành trang quý giá.",
    answeredAt: new Date("2026-12-29T08:20:00+07:00"),
    createdAt: new Date("2026-12-28T13:15:00+07:00"),
  },
  {
    authorName: "Ngọc Ánh",
    content:
      "Bạn có hay đi lễ chùa đầu năm không? Thường bạn cầu điều gì đầu tiên?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer:
      "Năm nào mình cũng đi vào sáng mùng Một. Điều đầu tiên luôn là cầu sức khỏe, bình an cho ba mẹ và những người thương yêu xung quanh.",
    answeredAt: new Date("2026-12-29T09:40:00+07:00"),
    createdAt: new Date("2026-12-28T17:50:00+07:00"),
  },
  {
    authorName: "Tùng Lâm",
    content:
      "Làm thế nào để duy trì thói quen học cái mới mỗi ngày mà không bị bỏ cuộc giữa chừng?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T10:15:00+07:00"),
  },
  {
    authorName: "Lan Phương",
    content:
      "Kỷ niệm Tết nào từ thuở nhỏ đến giờ bạn vẫn nhớ như in?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer:
      "Nhớ nhất những đêm giao thừa thức canh nồi bánh chưng với ông bà, nướng khoai trong than hồng và mong sáng hôm sau được mặc áo mới đi chúc Tết.",
    answeredAt: new Date("2026-12-29T14:05:00+07:00"),
    createdAt: new Date("2026-12-29T11:00:00+07:00"),
  },
  {
    authorName: "Ẩn danh",
    content:
      "Gần đây bạn có bài nhạc không lời hay bản nhạc Tết nào nghe hoài không chán không, gợi ý cho mình với!",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T15:30:00+07:00"),
  },
  {
    authorName: "Khánh Duy",
    content:
      "Theo bạn, điều gì làm nên một cuộc trò chuyện thực sự ý nghĩa giữa hai người bạn lâu ngày gặp lại?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer:
      "Là sự chân thành và không cần phải tỏ ra hoàn hảo — có thể kể cho nhau nghe cả chuyện vui lẫn những lúc yếu lòng mà vẫn thấy an yên.",
    answeredAt: new Date("2026-12-29T19:10:00+07:00"),
    createdAt: new Date("2026-12-29T16:45:00+07:00"),
  },
  {
    authorName: "Hải Yến",
    content:
      "Nếu năm nay được đi du lịch một thành phố yên bình có nhiều đèn lồng và hoa nở, bạn sẽ chọn nơi nào?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer:
      "Hội An vào những tối đầu xuân hoặc Đà Lạt mùa mai anh đào nở rộ! Không khí se lạnh đi dạo dưới ánh đèn vàng thật sự rất đáng nhớ.",
    answeredAt: new Date("2026-12-29T19:45:00+07:00"),
    createdAt: new Date("2026-12-29T17:20:00+07:00"),
  },
  {
    authorName: "Đức Anh",
    content:
      "Bạn có mẹo nhỏ nào giúp buổi sáng đầu năm tràn đầy năng lượng tích cực không?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer:
      "Dậy sớm hơn thường lệ một chút, mở cửa sổ đón nắng sớm, nghe một bản nhạc vui và mỉm cười chúc người thân một ngày tốt lành!",
    answeredAt: new Date("2026-12-29T20:00:00+07:00"),
    createdAt: new Date("2026-12-29T18:05:00+07:00"),
  },
  {
    authorName: "Thảo Nhi",
    content:
      "Màu sắc nào mang lại cảm giác may mắn nhất cho bạn trong dịp Tết năm nay?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer:
      "Sắc vàng rực rỡ của hoa mai hòa cùng ánh cam đèn lồng ấm áp — nhìn thấy thôi là đã thấy trọn vẹn không khí xuân rồi.",
    answeredAt: new Date("2026-12-29T20:10:00+07:00"),
    createdAt: new Date("2026-12-29T18:20:00+07:00"),
  },
  {
    authorName: "Bảo Ngọc",
    content:
      "Điều bình dị nào trong ngày khiến bạn thấy biết ơn nhất suốt thời gian qua?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Bữa cơm nóng buổi tối có đủ mọi người quây quần và kể cho nhau nghe vài chuyện nhỏ trong ngày.",
    answeredAt: new Date("2026-12-29T20:20:00+07:00"),
    createdAt: new Date("2026-12-29T18:35:00+07:00"),
  },
  {
    authorName: "Tuấn Kiệt",
    content:
      "Nếu phải chọn một thói quen tốt để giữ suốt 365 ngày tới, bạn chọn gì?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T18:50:00+07:00"),
  },
  {
    authorName: "Quỳnh Anh",
    content:
      "Bạn thích không khí sáng mùng Một yên ả hay đêm giao thừa rộn ràng tiếng pháo hoa hơn?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer:
      "Sáng mùng Một se lạnh ra đường đón nắng sớm và nghe tiếng chuông chùa ngân vang nhẹ nhàng — yên bình khó tả.",
    answeredAt: new Date("2026-12-29T20:30:00+07:00"),
    createdAt: new Date("2026-12-29T19:00:00+07:00"),
  },
  {
    authorName: "Văn Hùng",
    content:
      "Có nơi nào gần đây có hoa đào hoặc mai nở đẹp để đi dạo chụp ảnh đầu năm không?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T19:15:00+07:00"),
  },
  {
    authorName: "Hà My",
    content:
      "Một lời chúc ngắn bạn muốn gửi tới tất cả mọi người đang ghé qua bảng thiệp này?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer:
      "Chúc mọi người một năm mới chân cứng đá mềm, lòng luôn bình an, công việc hanh thông và gặp thật nhiều điều tử tế!",
    answeredAt: new Date("2026-12-29T20:40:00+07:00"),
    createdAt: new Date("2026-12-29T19:30:00+07:00"),
  },
  {
    authorName: "Trung Hiếu",
    content:
      "Khi học một kỹ năng hoàn toàn mới, bạn thường mất bao lâu để vượt qua giai đoạn nản nhất?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Khoảng hai tuần đầu tiên. Chỉ cần chia nhỏ mục tiêu mỗi ngày 20 phút là mọi thứ bắt đầu vào guồng rất tự nhiên.",
    answeredAt: new Date("2026-12-29T20:50:00+07:00"),
    createdAt: new Date("2026-12-29T19:45:00+07:00"),
  },
  {
    authorName: "Bích Trâm",
    content:
      "Bạn thường chọn trà sen, trà đào hay cà phê sữa đá cho buổi sáng đầu tuần?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer: "Một ấm trà sen nóng vào buổi sáng se lạnh đầu xuân là tuyệt nhất!",
    answeredAt: new Date("2026-12-29T21:05:00+07:00"),
    createdAt: new Date("2026-12-29T19:55:00+07:00"),
  },
  {
    authorName: "Minh Quân",
    content:
      "Cảnh phim hoặc câu thoại anime nào làm bạn nhớ mãi về mùa lễ hội đèn lồng?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T20:05:00+07:00"),
  },
  {
    authorName: "Diệu Linh",
    content:
      "Bạn có hay viết nhật ký hoặc tổng kết những điều đáng nhớ vào cuối mỗi năm không?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer:
      "Có chứ, năm nào mình cũng viết lại 10 khoảnh khắc biết ơn nhất để nhìn lại thấy bản thân đã trưởng thành thế nào.",
    answeredAt: new Date("2026-12-29T21:15:00+07:00"),
    createdAt: new Date("2026-12-29T20:10:00+07:00"),
  },
  {
    authorName: "Anh Khoa",
    content:
      "Nếu có một ngày nghỉ trọn vẹn không điện thoại và mạng xã hội, bạn sẽ làm gì?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Đi dạo dưới hàng cây, đọc nốt chương sách còn dang dở và nấu một bữa cơm thật ngon cho cả nhà.",
    answeredAt: new Date("2026-12-29T21:20:00+07:00"),
    createdAt: new Date("2026-12-29T20:12:00+07:00"),
  },
  {
    authorName: "Thanh Thảo",
    content:
      "Khoảnh khắc pháo hoa rực sáng trên bầu trời đêm hội khiến bạn nhớ tới điều gì nhất?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer:
      "Nhớ cảm giác đứng giữa dòng người ấm áp cùng ngước lên bầu trời đêm, tạm gác lại hết những bộn bề của năm cũ.",
    answeredAt: new Date("2026-12-29T21:25:00+07:00"),
    createdAt: new Date("2026-12-29T20:14:00+07:00"),
  },
  {
    authorName: "Nhật Minh",
    content:
      "Bạn thích uống món gì nóng vào buổi tối se lạnh khi đi dạo lễ hội đêm?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: "Một ly trà gừng mật ong nóng hoặc matcha latte ấm là chuẩn bài!",
    answeredAt: new Date("2026-12-29T21:28:00+07:00"),
    createdAt: new Date("2026-12-29T20:16:00+07:00"),
  },
  {
    authorName: "Khả Hân",
    content:
      "Món đồ ăn vặt đường phố nào ở hội chợ mà bạn thấy ngon nhất?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T20:18:00+07:00"),
  },
  {
    authorName: "Hữu Phước",
    content:
      "Làm sao để luôn giữ được sự bình tĩnh khi mọi kế hoạch bất ngờ thay đổi phút chót?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Hít thở sâu 3 nhịp, tách bạch việc kiểm soát được với việc ngoài tầm tay rồi xử lý từng bước nhỏ nhất.",
    answeredAt: new Date("2026-12-29T21:30:00+07:00"),
    createdAt: new Date("2026-12-29T20:20:00+07:00"),
  },
  {
    authorName: "Ngọc Trâm",
    content:
      "Bạn có hay cầu một điều ước nhỏ mỗi khi treo thẻ gỗ ở đền chùa không?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer: "Có chứ, điều ước quen thuộc nhất luôn là bình an cho gia đình.",
    answeredAt: new Date("2026-12-29T21:32:00+07:00"),
    createdAt: new Date("2026-12-29T20:22:00+07:00"),
  },
  {
    authorName: "Gia Bảo",
    content:
      "Nếu được chọn một bộ phim anime xem lại vào dịp nghỉ lễ, bạn sẽ chọn phim nào?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: "Your Name hoặc Spirited Away — lúc nào xem lại cũng thấy đầy cảm xúc.",
    answeredAt: new Date("2026-12-29T21:35:00+07:00"),
    createdAt: new Date("2026-12-29T20:24:00+07:00"),
  },
  {
    authorName: "Phương Uyên",
    content:
      "Điều nhỏ bé nào hôm nay khiến bạn mỉm cười?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T20:26:00+07:00"),
  },
  {
    authorName: "Quang Huy",
    content:
      "Bạn thường nạp lại năng lượng bằng cách đi dạo một mình hay tụ tập bạn bè?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer:
      "Tùy hôm — những ngày mệt đầu óc thì thích đi bộ một mình, cuối tuần vui thì hẹn bạn bè ăn tối.",
    answeredAt: new Date("2026-12-29T21:40:00+07:00"),
    createdAt: new Date("2026-12-29T20:28:00+07:00"),
  },
  {
    authorName: "Tường Vy",
    content:
      "Một kỹ năng mới bạn đang muốn thử sức trong thời gian tới là gì?",
    visibility: "PUBLIC",
    cardTheme: "crimson",
    answer: "Mình đang tập vẽ minh họa phong cảnh và học thêm một chút nhiếp ảnh đêm.",
    answeredAt: new Date("2026-12-29T21:42:00+07:00"),
    createdAt: new Date("2026-12-29T20:29:00+07:00"),
  },
  {
    authorName: "Bảo Long",
    content:
      "Nếu có thể gửi một câu nhắn tới những người bạn ở phương xa, bạn sẽ viết gì?",
    visibility: "PUBLIC",
    cardTheme: "mai",
    answer: "Giữ gìn sức khỏe, nhớ ăn uống đầy đủ và sớm có dịp ngồi cà phê cùng nhau nhé!",
    answeredAt: new Date("2026-12-29T21:44:00+07:00"),
    createdAt: new Date("2026-12-29T20:31:00+07:00"),
  },
  {
    authorName: "Châu Anh",
    content:
      "Âm thanh nào ở lễ hội đêm khiến bạn thấy thư giãn nhất?",
    visibility: "PUBLIC",
    cardTheme: "dao",
    answer: "Tiếng chuông gió khẽ rung cùng tiếng cười nói râm ran từ xa vọng lại.",
    answeredAt: new Date("2026-12-29T21:46:00+07:00"),
    createdAt: new Date("2026-12-29T20:32:00+07:00"),
  },
  {
    authorName: "Tiến Đạt",
    content:
      "Bí quyết nào giúp bạn hoàn thành công việc đúng hạn mà không bị kiệt sức?",
    visibility: "PUBLIC",
    cardTheme: "wood",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T20:34:00+07:00"),
  },
  {
    authorName: "Người bạn cũ",
    content:
      "[Câu hỏi riêng tư] Năm mới chúc bạn vạn sự như ý! Cuối tuần sau nhóm mình định họp lớp đầu xuân, bạn có rảnh tối thứ Bảy không?",
    visibility: "PRIVATE",
    cardTheme: "crimson",
    answer: null,
    answeredAt: null,
    createdAt: new Date("2026-12-29T20:15:00+07:00"),
  },
  {
    authorName: "Ẩn danh",
    content:
      "[Câu hỏi riêng tư] Mình muốn nhờ bạn góp ý riêng về dự án cá nhân sắp ra mắt, không biết liên hệ qua đâu tiện nhất?",
    visibility: "PRIVATE",
    cardTheme: "wood",
    answer: "Rất vui lòng! Bạn cứ gửi thông tin qua email cá nhân của mình nhé.",
    answeredAt: new Date("2026-12-29T21:00:00+07:00"),
    createdAt: new Date("2026-12-29T20:30:00+07:00"),
  },
];

async function main() {
  const existing = await prisma.question.count();
  if (existing > 0) {
    console.log(`Database already has ${existing} questions. Skipping seed.`);
    return;
  }

  for (const item of SEED_QUESTIONS) {
    await prisma.question.create({ data: item });
  }
  console.log(`Seeded ${SEED_QUESTIONS.length} temple Q&A plaques.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
