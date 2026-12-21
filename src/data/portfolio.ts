import { withBasePath } from "@/lib/assetPath";
import { type SeasonId } from "./seasons";

export interface JournalEntry {
  id: string;
  stampCode: string;
  seasonId: SeasonId;
  topic: string;
  heading: string;
  body: string;
  coordinates: string;
  temperature: string;
}

export interface OwnerProfile {
  fullName: string;
  studentId: string;
  className: string;
  major: string;
  university: string;
  universityShort: string;
  quote: string;
  avatarImage: string;
  favoriteSeason: SeasonId;
  journalEntries: JournalEntry[];
}

export interface ProjectEntry {
  order: number;
  code: string;
  slug: string;
  seasonId: SeasonId;
  /** Unique artwork dedicated exclusively to /projects & /projects/[slug] (never reused from / hero!) */
  projectImage: string;
  title: string;
  shortSubtitle: string;
  summary: string;
  extendedNotes: string;
  keywords: string[];
  metrics: { label: string; value: string }[];
  lesson: string;
  embedUrl: string;
  externalUrl: string;
  externalLabel: string;
  deliverableType: string;
}

export interface ReflectionContent {
  summaryJourney: string;
  coreInsight: string;
  futureDirection: string;
  closingQuote: string;
  driveFolderUrl: string;
  seasonRecaps: {
    seasonId: SeasonId;
    seasonName: string;
    temp: string;
    highlight: string;
  }[];
}

export const OWNER_PROFILE: OwnerProfile = {
  fullName: "Nguyễn Thị Ngọc Như",
  studentId: "25032198",
  className: "QH-2025-X-QTB",
  major: "Quốc tế học",
  university: "Trường Đại học Khoa học Xã hội và Nhân văn – ĐHQGHN",
  universityShort: "VNU-USSH · Quốc tế học",
  quote:
    "“Đi qua bốn mùa tri thức, mở rộng góc nhìn ra thế giới và giữ trọn bản sắc riêng mình.”",
  avatarImage: withBasePath("/images/avatar.jpg"),
  favoriteSeason: "spring-rain",
  journalEntries: [
    {
      id: "muc-1",
      stampCode: "NHẬT KÝ 01 · XUÂN",
      seasonId: "spring-rain",
      topic: "Giới thiệu & Mục tiêu học tập",
      heading: "Trau dồi Quốc tế học & làm chủ công nghệ số",
      body: "Trong quá trình học tập tại ngành Quốc tế học (QH-2025-X-QTB, VNU-USSH), mình mong muốn không ngừng trau dồi kiến thức về quan hệ quốc tế, chính trị, ngoại giao và hợp tác giữa các quốc gia. Mình đặt mục tiêu phát triển kỹ năng ngoại ngữ, tư duy phản biện, nghiên cứu phân tích và ứng dụng linh hoạt công nghệ số cùng trí tuệ nhân tạo để nâng cao hiệu quả học tập.",
      coordinates: "21°01'N · 105°48'E",
      temperature: "18°C · Mưa Xuân",
    },
    {
      id: "muc-2",
      stampCode: "NHẬT KÝ 02 · HẠ",
      seasonId: "summer-clouds",
      topic: "Định hướng phát triển cá nhân",
      heading: "Tự tin, chủ động & sẵn sàng cho môi trường quốc tế",
      body: "Mình hướng đến việc trở thành một người tự tin, chủ động, có trách nhiệm và luôn sẵn sàng học hỏi. Trong tương lai, mình mong muốn tiếp tục hoàn thiện năng lực ngoại ngữ, mở rộng kiến thức về các nền văn hóa, tích lũy kinh nghiệm thực tế và có cơ hội làm việc trong môi trường quốc tế năng động để đóng góp những giá trị tích cực.",
      coordinates: "21°01'N · 105°48'E",
      temperature: "31°C · Nắng Hạ",
    },
    {
      id: "muc-3",
      stampCode: "NHẬT KÝ 03 · THU",
      seasonId: "autumn-gold",
      topic: "Sở thích & Dấu ấn cá nhân",
      heading: "Ngôn ngữ, văn hóa thế giới & những chuyến đi mở rộng góc nhìn",
      body: "Mình yêu thích khám phá và trải nghiệm những điều mới mẻ — đặc biệt hứng thú với việc học các ngôn ngữ mới, tìm hiểu văn hóa, con người và phong tục của các quốc gia trên thế giới. Bên cạnh đó, mình thích đi du lịch, nghe nhạc, đọc sách và cập nhật tình hình xã hội – quốc tế để luôn giữ một góc nhìn đa chiều.",
      coordinates: "21°01'N · 105°48'E",
      temperature: "19°C · Thu Vàng",
    },
    {
      id: "muc-4",
      stampCode: "NHẬT KÝ 04 · ĐÔNG",
      seasonId: "winter-snow",
      topic: "Mục tiêu Portfolio",
      heading: "Lưu giữ hành trình học tập & dấu ấn sáng tạo số",
      body: "Portfolio này được xây dựng nhằm tổng hợp, lưu trữ và giới thiệu 07 bài tập, báo cáo và sản phẩm thực hành trong học phần Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo — thể hiện năng lực khai thác AI có trách nhiệm, theo dõi sự tiến bộ và ghi dấu những sản phẩm giàu ý nghĩa trên chặng đường phát triển bản thân.",
      coordinates: "21°01'N · 105°48'E",
      temperature: "-2°C · Tuyết Đông",
    },
  ],
};

export const PROJECTS: ProjectEntry[] = [
  {
    order: 1,
    code: "WS-01",
    slug: "du-an-1",
    seasonId: "spring-rain",
    projectImage: withBasePath("/images/projects/proj-1-spring.jpg"),
    title: "Quản trị Hệ thống Tệp tin & Thư mục Số",
    shortSubtitle: "Mưa Xuân · 18°C · Nền tảng chuẩn hóa",
    summary:
      "Thực hành trọn bộ 18 bước thao tác tổ chức, tạo lập, phân cấp, sao chép, di chuyển và kiểm soát tệp tin số kèm 18 ảnh chụp minh chứng trực tiếp.",
    extendedNotes:
      "Hệ thống hóa 18 ảnh minh chứng thực hành liên tục trên máy tính cá nhân — thiết lập nền nếp quản trị tài liệu khoa học, đặt tên chuẩn và lưu trữ mạch lạc cho toàn bộ hành trình đại học.",
    keywords: ["18 Minh chứng", "Quản trị tệp tin", "Cây thư mục", "Thực hành số"],
    metrics: [
      { label: "Minh chứng", value: "18 ảnh chụp thực tế" },
      { label: "Trọng tâm", value: "Tổ chức & chuẩn hóa" },
    ],
    lesson:
      "Một hệ thống lưu trữ gọn gàng ngay từ bước đầu tiên giúp mọi nghiên cứu và dự án học thuật phía sau vận hành trơn tru, không thất lạc dữ liệu.",
    embedUrl: withBasePath("/docs/du-an-1.html"),
    externalUrl: withBasePath("/docs/du-an-1.html"),
    externalLabel: "Mở toàn bộ 18 ảnh minh chứng ↗",
    deliverableType: "Hồ sơ thực hành 18 ảnh chụp quản trị tệp tin (B1)",
  },
  {
    order: 2,
    code: "WS-02",
    slug: "du-an-2",
    seasonId: "summer-clouds",
    projectImage: withBasePath("/images/projects/proj-2-summer.jpg"),
    title: "Khảo cứu Học thuật: Ngoại giao Cây tre Việt Nam",
    shortSubtitle: "Nắng Hạ & Mây · 31°C · Quốc tế học (2016–2025)",
    summary:
      "Tìm kiếm, đánh giá theo 5 tiêu chí độ tin cậy (thang điểm 1–5) và tổng hợp hệ thống nguồn học thuật quốc tế (SAGE, DOI) về đường lối Ngoại giao cây tre Việt Nam giai đoạn 2016–2025.",
    extendedNotes:
      "Kết hợp chiến lược từ khóa song ngữ Anh – Việt (“Vietnam bamboo diplomacy”, “strategic autonomy”, “hedging”), đối chiếu bài báo khoa học quốc tế từ Chapman (2017) đến các nghiên cứu mới để xây dựng bảng xếp hạng độ tin cậy sắc nét đúng chuyên ngành Quốc tế học.",
    keywords: ["Quốc tế học", "Ngoại giao cây tre", "5 Tiêu chí đánh giá", "DOI quốc tế"],
    metrics: [
      { label: "Giai đoạn", value: "2016–2025" },
      { label: "Thang chấm", value: "5 tiêu chí học thuật" },
    ],
    lesson:
      "Đặt từ khóa song ngữ chuẩn xác và chấm điểm nguồn tin theo 5 tiêu chí khách quan giúp phân biệt rõ công trình khoa học hàn lâm với bình luận đại chúng.",
    embedUrl: withBasePath("/docs/du-an-2.html"),
    externalUrl: withBasePath("/downloads/du-an-2.docx"),
    externalLabel: "Tải báo cáo gốc B2 (.docx) ↓",
    deliverableType: "Báo cáo tìm kiếm & đánh giá nguồn tin học thuật (B2)",
  },
  {
    order: 3,
    code: "WS-03",
    slug: "du-an-3",
    seasonId: "summer-storm",
    projectImage: withBasePath("/images/seasons/summer-storm.jpg"),
    title: "Phát triển Kỹ năng Viết Prompt Hiệu quả cho LLM",
    shortSubtitle: "Giông Chiều Hạ · 25°C · Thực nghiệm 3 cấp độ",
    summary:
      "Thử nghiệm 3 cấp độ Prompt (Cơ bản → Cải tiến → Nâng cao) trên 3 nhiệm vụ học tập: tóm tắt truyện ngắn “Chiếc Khung Hình Cũ”, giải thích thuật toán học máy và tạo câu hỏi ôn tập.",
    extendedNotes:
      "Báo cáo PDF 6 trang phân tích sâu cách thiết lập vai trò, cấu trúc đầu ra, ràng buộc chống suy diễn ngoài văn bản và đối chiếu độ chính xác của mô hình ngôn ngữ lớn trong từng tác vụ.",
    keywords: ["Prompt 3 cấp độ", "ChatGPT", "Học máy", "Báo cáo 6 trang PDF"],
    metrics: [
      { label: "Thực nghiệm", value: "3 nhiệm vụ × 3 cấp độ" },
      { label: "Định dạng", value: "Báo cáo gốc 6 trang PDF" },
    ],
    lesson:
      "Độ rõ ràng của mục tiêu, vai trò và ranh giới nguồn dữ liệu quyết định trực tiếp chất lượng phản hồi của AI — nhưng người học vẫn phải kiểm chứng đối chiếu với tài liệu gốc.",
    embedUrl: withBasePath("/docs/du-an-3.html"),
    externalUrl: withBasePath("/downloads/du-an-3.pdf"),
    externalLabel: "Tải báo cáo gốc B3 (.pdf) ↓",
    deliverableType: "Báo cáo kỹ năng viết Prompt 6 trang (B3.pdf)",
  },
  {
    order: 4,
    code: "WS-04",
    slug: "du-an-4",
    seasonId: "autumn-gold",
    projectImage: withBasePath("/images/projects/proj-4-autumn.jpg"),
    title: "Hợp tác Trực tuyến Nhóm 16: Ngân hàng đề Lịch sử Đảng",
    shortSubtitle: "Thu Vàng · 19°C · Điều phối hệ sinh thái số",
    summary:
      "Đánh giá thực tiễn quá trình phối hợp nhóm QHXH – Nhóm 16 ứng dụng Google Sheets, Google Drive, Google Docs cùng ChatGPT & Gemini xây dựng ngân hàng đề ôn tập môn Lịch sử Đảng.",
    extendedNotes:
      "Phân tích rõ vai trò của từng công cụ hợp tác trực tuyến trong phân công nhiệm vụ, kiểm soát tiến độ, lưu trữ học liệu tập trung, đồng biên tập trực tiếp và đúc kết giải pháp nâng cao kỷ luật làm việc nhóm.",
    keywords: ["Nhóm 16", "Google Workspace", "Lịch sử Đảng", "Hợp tác số"],
    metrics: [
      { label: "Nhóm thực hiện", value: "QHXH – Nhóm 16" },
      { label: "Hệ sinh thái", value: "Sheets · Drive · Docs · AI" },
    ],
    lesson:
      "Công cụ cộng tác đám mây xóa bỏ khoảng cách thời gian, nhưng sự minh bạch trong phân công và tinh thần chủ động của từng thành viên mới quyết định chất lượng sản phẩm chung.",
    embedUrl: withBasePath("/docs/du-an-4.html"),
    externalUrl: withBasePath("/downloads/du-an-4.docx"),
    externalLabel: "Tải báo cáo gốc B4 (.docx) ↓",
    deliverableType: "Báo cáo đánh giá hợp tác trực tuyến Nhóm 16 (B4)",
  },
  {
    order: 5,
    code: "WS-05",
    slug: "du-an-5",
    seasonId: "autumn-mist",
    projectImage: withBasePath("/images/projects/proj-5-mist.jpg"),
    title: "AI Tạo sinh Thiết kế Slide: Cá nhân hóa Marketing",
    shortSubtitle: "Sương Mù · 13°C · Sáng tạo đa phương tiện",
    summary:
      "Phối hợp ChatGPT, Google Gemini và công cụ tạo hình ảnh – thiết kế để xây dựng bài thuyết trình 7 slides “Ứng dụng AI trong Marketing: Cá nhân hóa trải nghiệm khách hàng”.",
    extendedNotes:
      "Ghi lại chi tiết quá trình tinh chỉnh Prompt từ dàn ý chung chung sang bảng Markdown 3 cột chuẩn quản trị (Giới thiệu, Vấn đề, Giải pháp AI, 2 Ứng dụng thực tiễn, Lợi ích, Kết luận) kèm 12 ảnh minh chứng trực tiếp.",
    keywords: ["AI Marketing", "7 Slides", "ChatGPT & Gemini", "12 Minh chứng"],
    metrics: [
      { label: "Cấu trúc", value: "7 Slides chuyên sâu" },
      { label: "Minh chứng", value: "12 hình ảnh quy trình" },
    ],
    lesson:
      "Từ bản nháp sơ khai của AI đến một bài thuyết trình giàu sức thuyết phục luôn đòi hỏi tư duy tinh chỉnh câu lệnh, biên tập lại câu chữ và gu thẩm mỹ của người sáng tạo.",
    embedUrl: withBasePath("/docs/du-an-5.html"),
    externalUrl: withBasePath("/downloads/du-an-5.docx"),
    externalLabel: "Tải báo cáo gốc B5 (.docx) ↓",
    deliverableType: "Báo cáo sáng tạo nội dung Marketing với AI (B5)",
  },
  {
    order: 6,
    code: "WS-06",
    slug: "du-an-6",
    seasonId: "winter-snow",
    projectImage: withBasePath("/images/projects/proj-6-winter.jpg"),
    title: "Đạo đức AI Học thuật & Chiến lược PESTLE VinFast tại Mỹ",
    shortSubtitle: "Tuyết Đông · -2°C · Liêm chính & 5 Nguyên tắc",
    summary:
      "Nghiên cứu Quyết định 4233/QĐ-ĐHKT của UEH về liêm chính học thuật, thực hành chuỗi 3 Prompt (Khởi tạo – Phát triển – Phản biện) phân tích PESTLE VinFast tại Mỹ và đề xuất 5 nguyên tắc dùng AI.",
    extendedNotes:
      "Trình bày 13 hình ảnh minh chứng quy trình tương tác minh bạch với Google Gemini về yếu tố Legal & Economic (2024–2025), phân tích ranh giới giữa hỗ trợ hợp lý với gian lận học thuật và cam kết trích dẫn công khai.",
    keywords: ["Quyết định UEH", "PESTLE VinFast", "5 Nguyên tắc AI", "13 Minh chứng"],
    metrics: [
      { label: "Tình huống", value: "VinFast thị trường Mỹ" },
      { label: "Cam kết", value: "5 nguyên tắc liêm chính" },
    ],
    lesson:
      "Khai báo minh bạch việc sử dụng AI và luôn chủ động đặt câu hỏi phản biện giúp người học giữ vững tư duy độc lập, tránh hoàn toàn rủi ro đạo văn và ảo giác dữ liệu.",
    embedUrl: withBasePath("/docs/du-an-6.html"),
    externalUrl: withBasePath("/downloads/du-an-6.docx"),
    externalLabel: "Tải báo cáo gốc B6 (.docx) ↓",
    deliverableType: "Báo cáo sử dụng AI có trách nhiệm & PESTLE VinFast (B6)",
  },
  {
    order: 7,
    code: "WS-07",
    slug: "du-an-7",
    seasonId: "aurora-night",
    projectImage: withBasePath("/images/seasons/aurora-night.jpg"),
    title: "Phân tích Diễn ngôn & Sắc thái Báo chí bằng AI",
    shortSubtitle: "Đêm Cực Quang · -12°C · Đối chiếu đa nguồn tin",
    summary:
      "Ứng dụng AI đóng vai nhà phân tích diễn ngôn để so sánh sắc thái tình cảm, hệ từ khóa và cách định hình nhận thức giữa VnExpress và Baomoi/SGGP về vụ nổ khí gas phố Nguyễn Văn Tuyết (24/11/2026).",
    extendedNotes:
      "Chỉ rõ sự dịch chuyển khung diễn ngôn từ tường thuật hiện trường giàu chi tiết cảm giác (VnExpress lúc 09:13) sang giọng văn hành chính – y tế và công tác khắc phục hậu quả cho 125 hộ dân (Baomoi/SGGP lúc 22:26).",
    keywords: ["Phân tích diễn ngôn", "VnExpress vs SGGP", "Định hình nhận thức", "Phản biện truyền thông"],
    metrics: [
      { label: "Đối chiếu", value: "2 nguồn tin cùng sự kiện" },
      { label: "Trọng tâm", value: "Sắc thái & từ khóa" },
    ],
    lesson:
      "Cùng một sự kiện thời sự nhưng thời điểm đưa tin và lựa chọn từ khóa của mỗi tòa soạn tạo ra hai lăng kính nhận thức rất khác nhau — đọc đa nguồn giúp ta tỉnh táo và khách quan hơn.",
    embedUrl: withBasePath("/docs/du-an-7.html"),
    externalUrl: withBasePath("/downloads/du-an-7.docx"),
    externalLabel: "Tải báo cáo gốc B7 (.docx) ↓",
    deliverableType: "Báo cáo phân tích diễn ngôn & sắc thái báo chí (B7)",
  },
];

export const REFLECTION_CONTENT: ReflectionContent = {
  summaryJourney:
    "Đi qua 07 khung cửa sổ thời tiết của học phần Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo, mình đã hoàn thiện một vòng tròn kỹ năng toàn diện: từ 18 bước quản trị tệp tin cơ bản trong cơn mưa xuân đầu mùa, khảo cứu học thuật chuyên ngành Quốc tế học về Ngoại giao cây tre Việt Nam giữa nắng hạ rực rỡ, rèn luyện kỹ năng viết Prompt 3 cấp độ qua chiều giông hạ, điều phối Nhóm 16 và sáng tạo bài thuyết trình Marketing giữa sắc thu, đến thiết lập 5 nguyên tắc đạo đức học thuật trong tuyết đông và phản biện diễn ngôn báo chí dưới đêm cực quang.",
  coreInsight:
    "Điều giá trị nhất mình rút ra sau toàn bộ học phần gói gọn trong tâm niệm: “Đi qua bốn mùa tri thức, mở rộng góc nhìn ra thế giới và giữ trọn bản sắc riêng mình.” Khi hiểu rõ bản chất mô hình ngôn ngữ, biết đặt câu hỏi có cấu trúc, kiểm chứng đa nguồn và khai báo minh bạch, công nghệ số không làm mờ đi cá tính mà trái lại giúp nâng tầm tư duy phản biện và khả năng diễn đạt của người học.",
  futureDirection:
    "Đón ánh bình minh sau bão cho những học kỳ phía trước tại Khoa Quốc tế học (VNU-USSH), mình sẽ tiếp tục kết hợp nền tảng công nghệ số, năng lực ngoại ngữ và tư duy phân tích đa chiều để đào sâu nghiên cứu quan hệ quốc tế, giao lưu văn hóa và tự tin bước vào môi trường làm việc toàn cầu.",
  closingQuote:
    "“Đi qua bốn mùa tri thức, lắng nghe thế giới bằng tư duy mở và viết tiếp hành trình bằng bản sắc riêng của chính mình.”",
  driveFolderUrl:
    "https://drive.google.com/drive/folders/1GuTmkbr1tJi1cJ_8YmMJKlYEFPGAFoCB",
  seasonRecaps: [
    {
      seasonId: "spring-rain",
      seasonName: "Mùa Xuân · 18°C",
      temp: "B1",
      highlight: "Chuẩn hóa 18 bước quản trị tệp tin & đặt nền nếp làm việc số khoa học.",
    },
    {
      seasonId: "summer-clouds",
      seasonName: "Mùa Hạ · 31°C → 25°C",
      temp: "B2 · B3",
      highlight: "Khảo cứu Ngoại giao cây tre (2016–2025) & làm chủ kỹ thuật Prompt 3 cấp độ.",
    },
    {
      seasonId: "autumn-gold",
      seasonName: "Mùa Thu · 19°C → 13°C",
      temp: "B4 · B5",
      highlight: "Hợp tác trực tuyến Nhóm 16 & sáng tạo 7 Slides AI Marketing cá nhân hóa.",
    },
    {
      seasonId: "aurora-night",
      seasonName: "Mùa Đông · -2°C → -12°C",
      temp: "B6 · B7",
      highlight: "5 nguyên tắc đạo đức AI (UEH · VinFast PESTLE) & phân tích diễn ngôn báo chí.",
    },
  ],
};

export function getProjectBySlug(slug: string): ProjectEntry | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectEntry | null;
  next: ProjectEntry | null;
} {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length],
    next: PROJECTS[(idx + 1) % PROJECTS.length],
  };
}
