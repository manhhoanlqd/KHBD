import { AtmIndicator, NlsIndicator } from "../types/lesson";

export const NLS_DOMAINS = [
  { id: 1, name: "Khai thác dữ liệu và thông tin" },
  { id: 2, name: "Giao tiếp và hợp tác trong môi trường số" },
  { id: 3, name: "Sáng tạo nội dung số" },
  { id: 4, name: "An toàn số" },
  { id: 5, name: "Giải quyết vấn đề" },
  { id: 6, name: "Ứng dụng Trí tuệ nhân tạo (AI)" },
];

/**
 * Khung Năng lực số cho học sinh THCS theo Thông tư 02/2025/TT-BGDĐT & Công văn 3456/BGDĐT-GDPT
 * - TC1 (Trung cấp 1): Lớp 6 và Lớp 7
 * - TC2 (Trung cấp 2): Lớp 8 và Lớp 9
 */
export const NLS_INDICATORS: NlsIndicator[] = [
  // ================= MIỀN 1: KHAI THÁC DỮ LIỆU VÀ THÔNG TIN =================
  {
    code: "1.1.TC1a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.1",
    componentTitle: "Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số",
    level: "TC1",
    descriptor:
      "Giải thích được nhu cầu thông tin; thực hiện tìm kiếm dữ liệu, thông tin và nội dung số bằng từ khóa rõ ràng trên máy tìm kiếm.",
  },
  {
    code: "1.1.TC1b",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.1",
    componentTitle: "Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số",
    level: "TC1",
    descriptor:
      "Lựa chọn và truy cập được các nguồn dữ liệu, thông tin phù hợp trong môi trường số và điều hướng giữa các trang web học tập.",
  },
  {
    code: "1.2.TC1a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.2",
    componentTitle: "Đánh giá dữ liệu, thông tin và nội dung số",
    level: "TC1",
    descriptor:
      "Phân tích, so sánh và đánh giá sơ bộ được độ tin cậy, tính chính xác của nguồn thông tin và nội dung số cơ bản.",
  },
  {
    code: "1.3.TC1a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.3",
    componentTitle: "Quản lý dữ liệu, thông tin và nội dung số",
    level: "TC1",
    descriptor:
      "Tổ chức, phân loại và lưu trữ dữ liệu, tệp tin, thư mục theo cấu trúc cây khoa học trên thiết bị và không gian lưu trữ số.",
  },
  {
    code: "1.1.TC2a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.1",
    componentTitle: "Duyệt, tìm kiếm và lọc dữ liệu, thông tin và nội dung số",
    level: "TC2",
    descriptor:
      "Xác định rõ nhu cầu thông tin phức hợp, sử dụng toán tử tìm kiếm và bộ lọc nâng cao để tìm kiếm dữ liệu chính xác.",
  },
  {
    code: "1.2.TC2a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.2",
    componentTitle: "Đánh giá dữ liệu, thông tin và nội dung số",
    level: "TC2",
    descriptor:
      "Đánh giá phản biện độ tin cậy, tính thời sự, tính đầy đủ và tính sử dụng được của thông tin trong giải quyết vấn đề.",
  },
  {
    code: "1.3.TC2a",
    domainId: 1,
    domainName: "Khai thác dữ liệu và thông tin",
    componentCode: "1.3",
    componentTitle: "Quản lý dữ liệu, thông tin và nội dung số",
    level: "TC2",
    descriptor:
      "Sắp xếp, lọc, truy xuất và xử lý dữ liệu có cấu trúc (bảng tính, cơ sở dữ liệu nhỏ, lưu trữ đám mây) phục vụ học tập.",
  },

  // ================= MIỀN 2: GIAO TIẾP VÀ HỢP TÁC =================
  {
    code: "2.1.TC1a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.1",
    componentTitle: "Tương tác thông qua công nghệ số",
    level: "TC1",
    descriptor:
      "Lựa chọn và sử dụng được phương tiện giao tiếp số phù hợp (thư điện tử, lớp học trực tuyến, nhóm học tập) cho mục đích trao đổi.",
  },
  {
    code: "2.2.TC1a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.2",
    componentTitle: "Chia sẻ thông tin và nội dung thông qua công nghệ số",
    level: "TC1",
    descriptor:
      "Chia sẻ dữ liệu, tệp học tập phù hợp qua thư điện tử hoặc nền tảng trực tuyến, biết trích dẫn nguồn thông tin đã tham khảo.",
  },
  {
    code: "2.4.TC1a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.4",
    componentTitle: "Hợp tác thông qua công nghệ số",
    level: "TC1",
    descriptor:
      "Phối hợp với bạn học trên công cụ số chia sẻ (sơ đồ tư duy, văn bản, bảng tính) để hoàn thành sản phẩm học tập nhóm.",
  },
  {
    code: "2.5.TC1a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.5",
    componentTitle: "Thực hiện quy tắc ứng xử trên mạng",
    level: "TC1",
    descriptor:
      "Áp dụng được quy tắc ứng xử lịch sự, tôn trọng người khác và phù hợp với độ tuổi khi giao tiếp trên môi trường mạng.",
  },
  {
    code: "2.2.TC2a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.2",
    componentTitle: "Chia sẻ thông tin và nội dung thông qua công nghệ số",
    level: "TC2",
    descriptor:
      "Chủ động chia sẻ học liệu số có kiểm soát quyền truy cập, tuân thủ đầy đủ quy tắc trích dẫn và trách nhiệm người chia sẻ.",
  },
  {
    code: "2.4.TC2a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.4",
    componentTitle: "Hợp tác thông qua công nghệ số",
    level: "TC2",
    descriptor:
      "Tổ chức, phân công và đồng sáng tạo sản phẩm số phức hợp (bài trình chiếu đa phương tiện, video, trang web, dự án bảng tính) trực tuyến.",
  },
  {
    code: "2.5.TC2a",
    domainId: 2,
    domainName: "Giao tiếp và hợp tác trong môi trường số",
    componentCode: "2.5",
    componentTitle: "Thực hiện quy tắc ứng xử trên mạng",
    level: "TC2",
    descriptor:
      "Thảo luận, phản biện văn minh trên không gian mạng; nhận biết và phòng tránh các hành vi vi phạm đạo đức, pháp luật số.",
  },

  // ================= MIỀN 3: SÁNG TẠO NỘI DUNG SỐ =================
  {
    code: "3.1.TC1a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.1",
    componentTitle: "Phát triển nội dung số",
    level: "TC1",
    descriptor:
      "Tạo và định dạng được văn bản, sơ đồ tư duy, trang chiếu hoặc bảng tính điện tử đơn giản trình bày rõ ràng, thẩm mỹ.",
  },
  {
    code: "3.2.TC1a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.2",
    componentTitle: "Tích hợp và tạo lập lại nội dung số",
    level: "TC1",
    descriptor:
      "Biết chèn, chỉnh sửa và kết hợp hình ảnh, bảng biểu, đồ thị vào sản phẩm số để làm rõ nội dung trình bày.",
  },
  {
    code: "3.3.TC1a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.3",
    componentTitle: "Thực thi bản quyền và giấy phép",
    level: "TC1",
    descriptor:
      "Nhận biết được quy định cơ bản về bản quyền tác giả khi sử dụng văn bản, hình ảnh, phần mềm trong học tập.",
  },
  {
    code: "3.4.TC1a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.4",
    componentTitle: "Lập trình",
    level: "TC1",
    descriptor:
      "Mô tả được thuật toán bằng sơ đồ khối/liệt kê và viết được chương trình trực quan (Scratch) sử dụng cấu trúc tuần tự, rẽ nhánh, lặp.",
  },
  {
    code: "3.1.TC2a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.1",
    componentTitle: "Phát triển nội dung số",
    level: "TC2",
    descriptor:
      "Thiết kế và xuất bản được sản phẩm số đa phương tiện hoàn chỉnh (bài trình chiếu có đính kèm tư liệu, video ngắn, bản tin, bảng tính tự động hóa).",
  },
  {
    code: "3.3.TC2a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.3",
    componentTitle: "Thực thi bản quyền và giấy phép",
    level: "TC2",
    descriptor:
      "Áp dụng đúng quy định về bản quyền, giấy phép Creative Commons và sở hữu trí tuệ khi khai thác và chia sẻ sản phẩm số.",
  },
  {
    code: "3.4.TC2a",
    domainId: 3,
    domainName: "Sáng tạo nội dung số",
    componentCode: "3.4",
    componentTitle: "Lập trình",
    level: "TC2",
    descriptor:
      "Thiết kế thuật toán và lập trình giải quyết bài toán thực tiễn (Scratch nâng cao / Python) với biến, biểu thức, cấu trúc điều khiển và kiểm thử lỗi.",
  },

  // ================= MIỀN 4: AN TOÀN SỐ =================
  {
    code: "4.1.TC1a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.1",
    componentTitle: "Bảo vệ thiết bị",
    level: "TC1",
    descriptor:
      "Nhận diện được nguy cơ từ phần mềm độc hại, liên kết lạ và thực hiện thao tác cơ bản để bảo vệ máy tính, thiết bị cá nhân.",
  },
  {
    code: "4.2.TC1a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.2",
    componentTitle: "Bảo vệ dữ liệu cá nhân và quyền riêng tư",
    level: "TC1",
    descriptor:
      "Giải thích được tầm quan trọng của mật khẩu mạnh và thực hành bảo vệ thông tin cá nhân khi sử dụng Internet, thư điện tử.",
  },
  {
    code: "4.3.TC1a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.3",
    componentTitle: "Bảo vệ sức khỏe và an sinh số",
    level: "TC1",
    descriptor:
      "Nhận biết được tác hại của việc nghiện Internet, bắt nạt qua mạng và thực hiện tư thế, thời lượng sử dụng thiết bị lành mạnh.",
  },
  {
    code: "4.1.TC2a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.1",
    componentTitle: "Bảo vệ thiết bị",
    level: "TC2",
    descriptor:
      "Phân tích được các lỗ hổng bảo mật thường gặp, thiết lập xác thực đa yếu tố và chủ động sao lưu dữ liệu an toàn.",
  },
  {
    code: "4.2.TC2a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.2",
    componentTitle: "Bảo vệ dữ liệu cá nhân và quyền riêng tư",
    level: "TC2",
    descriptor:
      "Kiểm soát thiết lập quyền riêng tư trên tài khoản trực tuyến, nhận diện và phòng tránh chiêu trò thu thập dữ liệu, lừa đảo trực tuyến.",
  },
  {
    code: "4.3.TC2a",
    domainId: 4,
    domainName: "An toàn số",
    componentCode: "4.3",
    componentTitle: "Bảo vệ sức khỏe và an sinh số",
    level: "TC2",
    descriptor:
      "Ứng phó an toàn trước rủi ro tâm lý, bạo lực mạng và đề xuất biện pháp sử dụng công nghệ số cân bằng, tích cực cho cộng đồng.",
  },

  // ================= MIỀN 5: GIẢI QUYẾT VẤN ĐỀ =================
  {
    code: "5.1.TC1a",
    domainId: 5,
    domainName: "Giải quyết vấn đề",
    componentCode: "5.1",
    componentTitle: "Giải quyết các vấn đề kỹ thuật",
    level: "TC1",
    descriptor:
      "Xác định và khắc phục được các sự cố kỹ thuật cơ bản khi thao tác với thiết bị ngoại vi, kết nối mạng hoặc phần mềm học tập.",
  },
  {
    code: "5.2.TC1a",
    domainId: 5,
    domainName: "Giải quyết vấn đề",
    componentCode: "5.2",
    componentTitle: "Xác định nhu cầu và giải pháp công nghệ",
    level: "TC1",
    descriptor:
      "Lựa chọn được phần mềm/công cụ số phù hợp (soạn thảo, bảng tính, sơ đồ tư duy, trình chiếu) để giải quyết nhiệm vụ học tập cụ thể.",
  },
  {
    code: "5.2.TC2a",
    domainId: 5,
    domainName: "Giải quyết vấn đề",
    componentCode: "5.2",
    componentTitle: "Xác định nhu cầu và giải pháp công nghệ",
    level: "TC2",
    descriptor:
      "So sánh, lựa chọn và kết hợp linh hoạt các công cụ số (bảng tính nâng cao, phần mềm mô phỏng, ngôn ngữ lập trình) giải quyết bài toán thực tế.",
  },
  {
    code: "5.3.TC2a",
    domainId: 5,
    domainName: "Giải quyết vấn đề",
    componentCode: "5.3",
    componentTitle: "Sử dụng sáng tạo công nghệ số",
    level: "TC2",
    descriptor:
      "Vận dụng phần mềm mô phỏng hoặc giải pháp số hóa để khám phá tri thức liên môn và sáng tạo sản phẩm định hướng nghề nghiệp.",
  },

  // ================= MIỀN 6: ỨNG DỤNG TRÍ TUỆ NHÂN TẠO (AI) =================
  {
    code: "6.1.TC1a",
    domainId: 6,
    domainName: "Ứng dụng Trí tuệ nhân tạo (AI)",
    componentCode: "6.1",
    componentTitle: "Hiểu biết về Trí tuệ nhân tạo",
    level: "TC1",
    descriptor:
      "Nhận diện được các ứng dụng AI quen thuộc trong đời sống và học tập (tìm kiếm thông minh, dịch thuật, gợi ý nội dung).",
  },
  {
    code: "6.2.TC1a",
    domainId: 6,
    domainName: "Ứng dụng Trí tuệ nhân tạo (AI)",
    componentCode: "6.2",
    componentTitle: "Sử dụng AI có trách nhiệm và đạo đức",
    level: "TC1",
    descriptor:
      "Đặt câu lệnh (prompt) ngắn gọn phục vụ gợi ý học tập, biết kiểm tra lại thông tin do AI tạo ra và không sao chép thụ động.",
  },
  {
    code: "6.1.TC2a",
    domainId: 6,
    domainName: "Ứng dụng Trí tuệ nhân tạo (AI)",
    componentCode: "6.1",
    componentTitle: "Hiểu biết về Trí tuệ nhân tạo",
    level: "TC2",
    descriptor:
      "Giải thích được vai trò, giới hạn và rủi ro tiềm ẩn của AI (ảo giác thông tin, deepfake, thiên lệch dữ liệu) trong môi trường số.",
  },
  {
    code: "6.2.TC2a",
    domainId: 6,
    domainName: "Ứng dụng Trí tuệ nhân tạo (AI)",
    componentCode: "6.2",
    componentTitle: "Sử dụng AI có trách nhiệm và đạo đức",
    level: "TC2",
    descriptor:
      "Khai thác công cụ AI hỗ trợ phân tích bài toán, gỡ lỗi hoặc lên ý tưởng một cách minh bạch, tôn trọng liêm chính học thuật và quyền riêng tư.",
  },
];

/**
 * Khung tích hợp An toàn mạng (ATM) dành cho học sinh THCS
 * Gắn với Quyết định 830/QĐ-TTg, Luật An ninh mạng và Bộ quy tắc ứng xử trên không gian mạng
 */
export const ATM_INDICATORS: AtmIndicator[] = [
  {
    code: "ATM.1",
    groupName: "Kiểm chứng & Phòng chống tin giả",
    title: "Nhận diện tin giả, tin sai lệch và kiểm chứng nguồn tin",
    descriptor:
      "Áp dụng quy trình kiểm chứng 3 bước (kiểm tra nguồn/tên miền, đối chiếu ít nhất 2 nguồn chính thống, kiểm tra ngày đăng và bối cảnh) trước khi tin hoặc chia sẻ.",
    sampleScenario:
      "Nhận được bài đăng giật gân trên mạng xã hội về lịch nghỉ học đột xuất hoặc mẹo học tập không rõ nguồn gốc.",
    legalBasis: "QĐ 830/QĐ-TTg · Luật An ninh mạng",
  },
  {
    code: "ATM.2",
    groupName: "Phòng chống lừa đảo & Mã độc",
    title: "Nhận diện lừa đảo trực tuyến (Phishing), liên kết độc hại và mã độc",
    descriptor:
      "Phát hiện dấu hiệu email/tin nhắn giả mạo trúng thưởng, yêu cầu chuyển tiền, mã OTP hoặc đường link lạ chứa phần mềm độc hại; biết chặn và báo cáo.",
    sampleScenario:
      "Nhận tin nhắn từ tài khoản giả danh bạn thân nhờ bình chọn cuộc thi qua đường link lạ yêu cầu đăng nhập mật khẩu.",
    legalBasis: "QĐ 830/QĐ-TTg · Cẩm nang nhận diện lừa đảo trực tuyến (Bộ TT&TT)",
  },
  {
    code: "ATM.3",
    groupName: "Bảo vệ tài khoản & Dữ liệu cá nhân",
    title: "Bảo mật tài khoản số, mật khẩu mạnh và quyền riêng tư cá nhân",
    descriptor:
      "Tạo mật khẩu mạnh, bật xác thực 2 bước (2FA), không công khai thông tin nhạy cảm (địa chỉ nhà, CCCD, lịch trình, ảnh riêng tư) và biết đăng xuất trên máy công cộng.",
    sampleScenario:
      "Thực hành ở phòng máy trường học xong quên đăng xuất tài khoản email/đám mây hoặc đặt mật khẩu là ngày sinh.",
    legalBasis: "Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân",
  },
  {
    code: "ATM.4",
    groupName: "Văn hóa ứng xử & Chống bắt nạt mạng",
    title: "Giao tiếp văn minh và ứng phó với bạo lực mạng (Cyberbullying)",
    descriptor:
      "Tôn trọng danh dự, nhân phẩm người khác trên mạng xã hội; biết lưu bằng chứng, chặn đối tượng và tìm kiếm sự trợ giúp từ thầy cô, cha mẹ hoặc Tổng đài 111 khi bị bắt nạt.",
    sampleScenario:
      "Một nhóm chat lớp xuất hiện ảnh chế trêu chọc, bình luận công kích một bạn học sinh.",
    legalBasis: "QĐ 874/QĐ-BTTTT Bộ Quy tắc ứng xử trên MXH · Tổng đài 111",
  },
  {
    code: "ATM.5",
    groupName: "Bản quyền số & An toàn khi dùng AI",
    title: "Tôn trọng bản quyền phần mềm/học liệu và phòng tránh rủi ro Deepfake/AI",
    descriptor:
      "Không sử dụng phần mềm bẻ khóa (crack) chứa mã độc; trích dẫn nguồn tài liệu; nhận diện rủi ro giả mạo giọng nói/hình ảnh bằng AI (Deepfake) và không nhập dữ liệu riêng tư vào AI.",
    sampleScenario:
      "Tìm thấy phần mềm chỉnh sửa ảnh/video miễn phí từ trang web không chính thống kèm file cài đặt lạ, hoặc cuộc gọi video giả mạo khuôn mặt người thân.",
    legalBasis: "Luật Sở hữu trí tuệ · Thông tư 02/2025/TT-BGDĐT (Miền 3 & 6)",
  },
  {
    code: "ATM.6",
    groupName: "Sức khỏe số & Cân bằng trực tuyến",
    title: "Phòng tránh nghiện Internet/game và bảo vệ sức khỏe thể chất, tinh thần",
    descriptor:
      "Xây dựng thời gian biểu dùng thiết bị hợp lý, áp dụng quy tắc bảo vệ mắt 20-20-20, giữ tư thế ngồi máy tính đúng và chủ động từ chối nội dung độc hại.",
    sampleScenario:
      "Học sinh thức khuya xem video ngắn hoặc chơi game trực tuyến dẫn đến mệt mỏi, giảm tập trung trong giờ học.",
    legalBasis: "QĐ 830/QĐ-TTg · Miền 4.3 Khung Năng lực số",
  },
];

export { AI_STRANDS, AI_COMPETENCY_INDICATORS } from "./aiFramework2422";


