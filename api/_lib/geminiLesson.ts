import { GoogleGenAI, Type } from "@google/genai";

export const PRIMARY_MODEL = "gemini-4-hydrogen";
export const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const VALID_GRADES = new Set([6, 7, 8, 9]);
const VALID_INTEGRATION_MODES = new Set(["full", "nls", "atm", "ai"]);
const MAX_INDICATORS_PER_GROUP = 25;
const MAX_ORIGINAL_CONTENT_CHARS = 45000;

export interface IndicatorInput {
  code: string;
  title: string;
  descriptor: string;
  strandName?: string;
  category?: string;
}

export interface GeneratePayload {
  textbook: string;
  grade: number;
  topic: string;
  lessonTitle: string;
  periods: number;
  ppct?: string;
  schoolName?: string;
  departmentName?: string;
  teacherName?: string;
  teachingDate?: string;
  nlsIndicators: IndicatorInput[];
  atmIndicators: IndicatorInput[];
  aiIndicators?: IndicatorInput[];
  atmRequirement?: string;
  includeWorksheet: boolean;
  includeRubric: boolean;
  includeAtmScenario: boolean;
  highlightTags: boolean;
  classroomContext?: string;
}

export interface IntegratePayload {
  originalContent: string;
  grade: number;
  textbook: string;
  lessonTitle?: string;
  integrationMode: "full" | "nls" | "atm" | "ai";
  nlsIndicators: IndicatorInput[];
  atmIndicators: IndicatorInput[];
  aiIndicators?: IndicatorInput[];
  highlightTags: boolean;
  preserveStructure: boolean;
  extraNotes?: string;
}

export interface SuggestPayload {
  grade?: number;
  lessonTitle?: string;
  textbook?: string;
  availableNlsCodes?: string[];
  availableAtmCodes?: string[];
  availableAiCodes?: string[];
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeIndicators(input: unknown): IndicatorInput[] {
  if (!Array.isArray(input)) return [];
  const out: IndicatorInput[] = [];
  for (const item of input) {
    if (out.length >= MAX_INDICATORS_PER_GROUP) break;
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const code = cleanString(rec.code, 40);
    const title = cleanString(rec.title, 200);
    const descriptor = cleanString(rec.descriptor, 600);
    if (!code) continue;
    out.push({
      code,
      title: title || code,
      descriptor,
      strandName: cleanString(rec.strandName, 160) || undefined,
      category: cleanString(rec.category, 40) || undefined,
    });
  }
  return out;
}

function sanitizeCodeList(input: unknown, maxItems = 120): string[] {
  if (!Array.isArray(input)) return [];
  const out: string[] = [];
  for (const item of input) {
    if (out.length >= maxItems) break;
    const cleaned = cleanString(item, 40);
    if (cleaned) out.push(cleaned);
  }
  return out;
}

export function validateGeneratePayload(
  raw: unknown
): ValidationResult<GeneratePayload> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Dữ liệu yêu cầu không hợp lệ." };
  }
  const body = raw as Record<string, unknown>;
  const textbook = cleanString(body.textbook, 120);
  const lessonTitle = cleanString(body.lessonTitle, 300);
  const grade = Number(body.grade);

  if (!textbook || !lessonTitle || !Number.isInteger(grade)) {
    return {
      ok: false,
      error: "Vui lòng chọn đầy đủ bộ sách, khối lớp và tên bài học.",
    };
  }
  if (!VALID_GRADES.has(grade)) {
    return {
      ok: false,
      error: "Khối lớp không hợp lệ. Hệ thống hỗ trợ môn Tin học THCS từ lớp 6 đến lớp 9.",
    };
  }

  const rawPeriods = Number(body.periods);
  const periods = Number.isFinite(rawPeriods)
    ? Math.min(5, Math.max(1, Math.round(rawPeriods)))
    : 1;

  return {
    ok: true,
    data: {
      textbook,
      grade,
      topic: cleanString(body.topic, 240),
      lessonTitle,
      periods,
      ppct: cleanString(body.ppct, 40) || undefined,
      schoolName: cleanString(body.schoolName, 160) || undefined,
      departmentName: cleanString(body.departmentName, 120) || undefined,
      teacherName: cleanString(body.teacherName, 120) || undefined,
      teachingDate: cleanString(body.teachingDate, 80) || undefined,
      nlsIndicators: sanitizeIndicators(body.nlsIndicators),
      atmIndicators: sanitizeIndicators(body.atmIndicators),
      aiIndicators: sanitizeIndicators(body.aiIndicators),
      atmRequirement: cleanString(body.atmRequirement, 800) || undefined,
      includeWorksheet: Boolean(body.includeWorksheet),
      includeRubric: Boolean(body.includeRubric),
      includeAtmScenario: Boolean(body.includeAtmScenario),
      highlightTags: Boolean(body.highlightTags),
      classroomContext: cleanString(body.classroomContext, 1000) || undefined,
    },
  };
}

export function validateIntegratePayload(
  raw: unknown
): ValidationResult<IntegratePayload> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Dữ liệu yêu cầu không hợp lệ." };
  }
  const body = raw as Record<string, unknown>;
  const originalContent =
    typeof body.originalContent === "string"
      ? body.originalContent.trim().slice(0, MAX_ORIGINAL_CONTENT_CHARS)
      : "";

  if (originalContent.length < 40) {
    return {
      ok: false,
      error:
        "Nội dung giáo án gốc quá ngắn. Vui lòng dán nội dung giáo án hoặc tải lên file .docx / .txt.",
    };
  }

  const rawGrade = Number(body.grade);
  const grade = VALID_GRADES.has(rawGrade) ? rawGrade : 6;
  const rawMode = typeof body.integrationMode === "string" ? body.integrationMode : "full";
  const integrationMode = (
    VALID_INTEGRATION_MODES.has(rawMode) ? rawMode : "full"
  ) as IntegratePayload["integrationMode"];

  return {
    ok: true,
    data: {
      originalContent,
      grade,
      textbook: cleanString(body.textbook, 120) || "GDPT 2018",
      lessonTitle: cleanString(body.lessonTitle, 300) || undefined,
      integrationMode,
      nlsIndicators: sanitizeIndicators(body.nlsIndicators),
      atmIndicators: sanitizeIndicators(body.atmIndicators),
      aiIndicators: sanitizeIndicators(body.aiIndicators),
      highlightTags: Boolean(body.highlightTags),
      preserveStructure: Boolean(body.preserveStructure),
      extraNotes: cleanString(body.extraNotes, 1000) || undefined,
    },
  };
}

export function validateSuggestPayload(
  raw: unknown
): ValidationResult<SuggestPayload> {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Dữ liệu yêu cầu không hợp lệ." };
  }
  const body = raw as Record<string, unknown>;
  const lessonTitle = cleanString(body.lessonTitle, 300);
  if (!lessonTitle) {
    return {
      ok: false,
      error: "Vui lòng nhập tên bài học để nhận gợi ý chỉ báo.",
    };
  }

  const rawGrade = Number(body.grade);
  const grade = VALID_GRADES.has(rawGrade) ? rawGrade : 6;

  return {
    ok: true,
    data: {
      grade,
      lessonTitle,
      textbook: cleanString(body.textbook, 120) || "GDPT 2018",
      availableNlsCodes: sanitizeCodeList(body.availableNlsCodes),
      availableAtmCodes: sanitizeCodeList(body.availableAtmCodes),
      availableAiCodes: sanitizeCodeList(body.availableAiCodes),
    },
  };
}

export const SYSTEM_INSTRUCTION_CV5512 = `Bạn là chuyên gia sư phạm môn Tin học cấp Trung học cơ sở (THCS) tại Việt Nam, đồng thời là cố vấn chuyên môn cho "Trợ lý giáo án Tin học THCS — tích hợp Năng lực số (NLS), An toàn mạng (ATM) và Năng lực Trí tuệ nhân tạo (NL AI) toàn diện".

NGUYÊN TẮC BẮT BUỘC KHI SOẠN KẾ HOẠCH BÀI DẠY:
1. Tuân thủ nghiêm ngặt cấu trúc Phụ lục IV – Công văn số 5512/BGDĐT-GDTrH ngày 18/12/2020 của Bộ GD&ĐT.
2. Tuân thủ chuẩn Chương trình GDPT 2018 môn Tin học (lớp 6, 7, 8, 9) và 3 bộ sách hiện hành (Kết nối tri thức với cuộc sống, Chân trời sáng tạo, Cánh diều).
3. Tích hợp Năng lực số (NLS) chính xác theo Thông tư số 02/2025/TT-BGDĐT (Khung năng lực số cho người học) và Công văn 3456/BGDĐT-GDPT:
   - Khối lớp 6 và lớp 7 sử dụng mã bậc TC1 (Trung cấp 1), ví dụ: 1.1.TC1a, 2.5.TC1b, 4.2.TC1a.
   - Khối lớp 8 và lớp 9 sử dụng mã bậc TC2 (Trung cấp 2), ví dụ: 1.2.TC2a, 4.2.TC2b, 6.1.TC2a.
4. Tích hợp An toàn mạng (ATM) thực chất, tự nhiên, không khiên cưỡng theo Quyết định 830/QĐ-TTg và giáo dục công dân số THCS: nhận diện tin giả, kiểm chứng nguồn tin, phòng chống lừa đảo trực tuyến, bảo vệ tài khoản & dữ liệu cá nhân, ứng xử văn minh/chống bắt nạt mạng, bản quyền & sử dụng AI có đạo đức, sức khỏe số.
5. Tích hợp Năng lực Trí tuệ nhân tạo (NL AI) theo Khung nội dung giáo dục AI cho học sinh phổ thông (Quyết định 3439/QĐ-BGDĐT & Quyết định 2422/QĐ-BGDĐT) gồm 4 mạch kiến thức: (1) Tư duy lấy con người làm trung tâm, (2) Đạo đức AI, (3) Các kỹ thuật và ứng dụng AI, (4) Thiết kế hệ thống AI.
6. Trình bày bằng tiếng Việt chuẩn mực hành chính - sư phạm, định dạng Markdown sạch sẽ (dùng #, ##, ###, bảng Markdown chuẩn cho phần Tổ chức thực hiện hoặc Bảng ma trận tích hợp). KHÔNG viết lời mở đầu hay kết luận kiểu chatbot (không viết "Dưới đây là giáo án...", "Chúc thầy cô..."). Bắt đầu ngay bằng phần quốc hiệu/tiêu đề Kế hoạch bài dạy.`;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Thiếu biến môi trường GEMINI_API_KEY trên máy chủ. Trên Vercel, hãy vào Project Settings > Environment Variables để thêm GEMINI_API_KEY rồi Redeploy (hoặc cấu hình trong Settings > Secrets)."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export function isTransientOverload(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes("503") ||
    raw.includes("UNAVAILABLE") ||
    raw.includes("high demand") ||
    raw.includes("overloaded") ||
    raw.includes("429") ||
    raw.includes("RESOURCE_EXHAUSTED") ||
    raw.includes("500") ||
    raw.includes("INTERNAL") ||
    raw.includes("ECONNRESET") ||
    raw.includes("ETIMEDOUT")
  );
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
  }
  if (
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID") ||
    raw.includes("403")
  ) {
    return {
      status: 403,
      message:
        "Khóa Gemini API không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY trong phần cấu hình biến môi trường.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message:
        "Hệ thống AI đang vượt hạn mức yêu cầu tạm thời. Thầy/cô vui lòng chờ vài giây rồi nhấn Thử lại.",
    };
  }
  if (isTransientOverload(err)) {
    return {
      status: 503,
      message:
        "Máy chủ AI đang quá tải tạm thời do lượng truy cập cao. Hệ thống đã tự động thử lại và chuyển dự phòng nhưng chưa kết nối được — thầy/cô vui lòng nhấn 'Thử lại ngay' sau vài giây.",
    };
  }
  return {
    status: 500,
    message: `Không thể kết nối trợ lý AI: ${raw}`,
  };
}

export function buildGeneratePrompt(body: GeneratePayload): string {
  const grade = body.grade;
  const levelLabel =
    grade <= 7 ? "TC1 (Trung cấp 1 — Lớp 6, 7)" : "TC2 (Trung cấp 2 — Lớp 8, 9)";
  const nlsList = body.nlsIndicators
    .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
    .join("\n");
  const atmList = body.atmIndicators
    .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
    .join("\n");
  const aiList = (body.aiIndicators || [])
    .map(
      (i) =>
        `- **${i.code}**${i.category ? ` [${i.category}]` : ""}${
          i.strandName ? ` (${i.strandName})` : ""
        } — ${i.title}: ${i.descriptor}`
    )
    .join("\n");

  return `Hãy soạn một **KẾ HOẠCH BÀI DẠY (GIÁO ÁN) HOÀN CHỈNH CHUẨN CÔNG VĂN 5512** cho môn Tin học THCS với thông tin sau:

- **Trường:** ${body.schoolName || "Trường THCS ..........................."}
- **Tổ chuyên môn:** ${body.departmentName || "Tổ Toán - Tin"}
- **Họ và tên giáo viên:** ${body.teacherName || "......................................."}
- **Ngày soạn / Ngày dạy:** ${body.teachingDate || "Ngày ... tháng ... năm 202..."}
- **Bộ sách giáo khoa:** ${body.textbook}
- **Môn học / Khối lớp:** Tin học ${grade} (Bậc Năng lực số: ${levelLabel})
- **Chủ đề:** ${body.topic || "Theo chương trình Tin học GDPT 2018"}
- **Tên bài dạy:** ${body.lessonTitle}
- **Thời lượng:** ${body.periods} tiết (${body.periods * 45} phút)${
    body.ppct ? ` · Tiết PPCT: ${body.ppct}` : ""
  }

**CHỈ BÁO NĂNG LỰC SỐ (NLS) CẦN TÍCH HỢP (Thông tư 02/2025/TT-BGDĐT):**
${
  nlsList ||
  "- Tự động lựa chọn 2–3 mã chỉ báo NLS bậc " +
    (grade <= 7 ? "TC1" : "TC2") +
    " phù hợp nhất với bài học."
}

**NỘI DUNG AN TOÀN MẠNG (ATM) CẦN TÍCH HỢP:**
${
  atmList ||
  "- Tự động lựa chọn 1–2 nội dung ATM thiết thực, sát lứa tuổi học sinh lớp " + grade + "."
}${
    body.atmRequirement
      ? `\n\n**[Yêu cầu An toàn mạng toàn diện - Bảng 7.1 cho bài học này]:**\n${body.atmRequirement}`
      : ""
  }

**CHỈ BÁO NĂNG LỰC TRÍ TUỆ NHÂN TẠO (NL AI — Quyết định 2422/QĐ-BGDĐT):**
${
  aiList ||
  "- Nếu bài học không gắn mã NL AI bắt buộc theo Phụ lục 6, không tích hợp gượng ép; chỉ giữ trọng tâm chuyên môn, NLS và ATM."
}

**TÙY CHỌN BỔ SUNG:**
- Đánh dấu nổi bật nhãn **[NLS - mã]**, **[ATM - mã]** và **[NL AI - mã]** tại đúng vị trí tích hợp trong Mục tiêu và Tiến trình: ${
    body.highlightTags ? "CÓ" : "KHÔNG (lồng ghép tự nhiên không cần ngoặc vuông)"
  }.
- Kèm tình huống thực tế về An toàn mạng cho học sinh THCS: ${
    body.includeAtmScenario
      ? "CÓ (xây dựng tình huống cụ thể, câu hỏi thảo luận và hướng xử lý chuẩn)"
      : "Tích hợp ngắn gọn"
  }.
- Kèm Phiếu học tập cho học sinh: ${
    body.includeWorksheet
      ? "CÓ (thiết kế Phiếu học tập số 1, số 2 rõ ràng trong phần Phụ lục)"
      : "KHÔNG"
  }.
- Kèm Câu hỏi luyện tập / Bảng tiêu chí đánh giá (Rubric): ${
    body.includeRubric
      ? "CÓ (kèm Rubric đánh giá sản phẩm & mức độ đạt NLS/ATM/NL AI)"
      : "KHÔNG"
  }.
${
  body.classroomContext
    ? `- **Điều kiện lớp học / Yêu cầu riêng của giáo viên:** ${body.classroomContext}`
    : ""
}

**YÊU CẦU CẤU TRÚC ĐẦU RA (BẮT BUỘC ĐẦY ĐỦ):**
1. Phần đầu hành chính (Bảng 2 cột không rườm rà: Bên trái Trường & Tổ chuyên môn, Bên phải Họ tên giáo viên & Ngày dạy), sau đó tiêu đề **KẾ HOẠCH BÀI DẠY**, Tên bài, Môn học/Lớp, Thời gian thực hiện.
2. **I. MỤC TIÊU**
   - 1. Về kiến thức (cụ thể, bám sát YCCĐ chương trình GDPT 2018)
   - 2. Về năng lực:
     + Năng lực chung (Tự chủ và tự học, Giao tiếp và hợp tác, Giải quyết vấn đề và sáng tạo)
     + Năng lực Tin học (NLa, NLb, NLc, NLd, NLe phù hợp)
     + Năng lực số (NLS), An toàn mạng (ATM) & Năng lực AI (NL AI): liệt kê chính xác từng mã chỉ báo đã chọn và biểu hiện hành vi cụ thể học sinh đạt được trong bài.
   - 3. Về phẩm chất (Nhân ái, Trung thực, Trách nhiệm, Chăm chỉ)
3. **II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU** (1. Giáo viên; 2. Học sinh — nêu rõ học liệu số, phòng máy/phiếu học tập, ngữ liệu tình huống ATM/AI).
4. **III. TIẾN TRÌNH DẠY HỌC**
   Gồm đầy đủ 4 hoạt động chuẩn CV 5512 (phân bổ thời gian hợp lý theo tổng số ${
     body.periods * 45
   } phút):
   - **Hoạt động 1: Mở đầu / Khởi động**
   - **Hoạt động 2: Hình thành kiến thức mới** (chia rõ các nội dung/tiểu mục 2.1, 2.2... tương ứng với kiến thức trọng tâm của bài)
   - **Hoạt động 3: Luyện tập**
   - **Hoạt động 4: Vận dụng**
   *Mỗi hoạt động PHẢI có đầy đủ 4 mục:*
   - **a) Mục tiêu:** (ghi rõ địa chỉ tích hợp NLS/ATM/NL AI nếu có)
   - **b) Nội dung:** (nêu rõ nhiệm vụ học tập)
   - **c) Sản phẩm:** (câu trả lời, kết quả thực hành, sản phẩm số dự kiến)
   - **d) Tổ chức thực hiện:** Trình bày bằng **bảng 2 cột** (\`| Hoạt động của GV và HS | Sản phẩm dự kiến |\`) thể hiện rõ 4 bước: **Bước 1: Chuyển giao nhiệm vụ**, **Bước 2: Thực hiện nhiệm vụ**, **Bước 3: Báo cáo, thảo luận**, **Bước 4: Kết luận, nhận định**.
5. **IV. TỔNG HỢP ĐỊA CHỈ TÍCH HỢP NLS, ATM & NL AI** (Bảng Markdown gồm các cột: Hoạt động | Mã NLS / ATM / NL AI | Nội dung tích hợp cụ thể | Công cụ / Minh chứng đánh giá).
6. **V. PHỤ LỤC** (Phiếu học tập, Tình huống ATM và Rubric đánh giá nếu được chọn) + Phần **Ký duyệt của Tổ trưởng chuyên môn & Giáo viên soạn**.`;
}

export function buildIntegratePrompt(body: IntegratePayload): string {
  const grade = body.grade;
  const levelCode = grade <= 7 ? "TC1" : "TC2";
  const modeMap: Record<IntegratePayload["integrationMode"], string> = {
    full: "Tích hợp toàn diện cả Năng lực số (NLS theo TT 02/2025), An toàn mạng (ATM theo QĐ 830/QĐ-TTg) và Năng lực AI (NL AI theo QĐ 3439 & QĐ 2422/QĐ-BGDĐT)",
    nls: "Chuyên sâu tích hợp Khung Năng lực số (NLS theo TT 02/2025 & CV 3456)",
    atm: "Chuyên sâu tích hợp Giáo dục An toàn mạng (ATM theo QĐ 830/QĐ-TTg)",
    ai: "Chuyên sâu tích hợp Khung Năng lực Trí tuệ nhân tạo (NL AI theo QĐ 3439 & QĐ 2422/QĐ-BGDĐT)",
  };

  const nlsList = body.nlsIndicators
    .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
    .join("\n");
  const atmList = body.atmIndicators
    .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
    .join("\n");
  const aiList = (body.aiIndicators || [])
    .map(
      (i) =>
        `- **${i.code}**${i.category ? ` [${i.category}]` : ""}${
          i.strandName ? ` (${i.strandName})` : ""
        } — ${i.title}: ${i.descriptor}`
    )
    .join("\n");

  return `Tôi có một Kế hoạch bài dạy (giáo án) môn Tin học lớp ${grade} (Bộ sách: ${
    body.textbook
  }, Bậc NLS: ${levelCode}). Hãy **RÀ SOÁT, NÂNG CẤP VÀ TÍCH HỢP NLS, ATM & NL AI** vào giáo án này theo chuẩn Công văn 5512.

- **Chế độ tích hợp:** ${modeMap[body.integrationMode]}
- **Giữ nguyên cấu trúc và nội dung cốt lõi của giáo án gốc:** ${
    body.preserveStructure
      ? "CÓ (tôn trọng tối đa ý tưởng, bài tập gốc của giáo viên, chỉ bổ sung và chuẩn hóa mượt mà theo CV 5512)"
      : "Cho phép chuẩn hóa lại hoàn toàn bố cục CV 5512"
  }
- **Đánh dấu rõ phần mới tích hợp bằng nhãn \`[NLS - mã]\`, \`[ATM - mã]\` và \`[NL AI - mã]\`:** ${
    body.highlightTags ? "CÓ" : "KHÔNG"
  }
${body.extraNotes ? `- **Ghi chú thêm của giáo viên:** ${body.extraNotes}` : ""}

**CHỈ BÁO NLS ƯU TIÊN TÍCH HỢP:**
${nlsList || `- Tự động phân tích nội dung giáo án gốc để chọn 2–4 mã NLS bậc ${levelCode} sát nhất.`}

**CHỈ BÁO ATM ƯU TIÊN TÍCH HỢP:**
${atmList || `- Tự động phân tích nội dung giáo án gốc để tích hợp 1–2 nội dung ATM thực tiễn, không gượng ép.`}

**CHỈ BÁO NL AI ƯU TIÊN TÍCH HỢP (QĐ 3439 & QĐ 2422/QĐ-BGDĐT):**
${
  aiList ||
  `- Tự động lựa chọn 1–2 mã NL AI phù hợp nếu chế độ tích hợp bao gồm NL AI, đảm bảo tự nhiên và phù hợp lứa tuổi lớp ${grade}.`
}

**YÊU CẦU ĐẦU RA GỒM 2 PHẦN RÕ RÀNG:**
1. **PHẦN A — BÁO CÁO PHÂN TÍCH & ĐỊA CHỈ TÍCH HỢP NLS / ATM / NL AI**
   - Nhận xét nhanh 3 điểm mạnh / điểm cần bổ sung của giáo án gốc về mặt CV 5512, NLS, ATM và NL AI.
   - Bảng Markdown: \`| Vị trí trong giáo án | Mã NLS / ATM / NL AI | Nội dung được tích hợp bổ sung | Cách đánh giá / Sản phẩm HS |\`.
2. **PHẦN B — KẾ HOẠCH BÀI DẠY HOÀN CHỈNH SAU TÍCH HỢP (CHUẨN CV 5512)**
   - Trình bày đầy đủ toàn bộ giáo án đã nâng cấp (I. Mục tiêu, II. Thiết bị & Học liệu, III. Tiến trình 4 hoạt động với bảng 2 cột Hoạt động GV-HS / Sản phẩm dự kiến, IV. Phụ lục/Phiếu học tập bổ sung) để giáo viên tải thẳng về file Word giảng dạy ngay.

---
**NỘI DUNG GIÁO ÁN GỐC CỦA GIÁO VIÊN:**
${body.originalContent}`;
}

export async function streamLessonToWriter(
  prompt: string,
  writeEvent: (payload: Record<string, unknown>) => void,
  isClosed: () => boolean
): Promise<void> {
  const ai = getGeminiClient();

  const attempts: Array<{ model: string; waitBeforeMs: number; notice?: string }> = [
    { model: PRIMARY_MODEL, waitBeforeMs: 0 },
    {
      model: PRIMARY_MODEL,
      waitBeforeMs: 1200,
      notice: "Máy chủ AI đang có lượng truy cập cao, đang tự động thử lại...",
    },
    {
      model: FALLBACK_MODEL,
      waitBeforeMs: 500,
      notice: "Đang chuyển sang máy chủ AI dự phòng để hoàn tất giáo án...",
    },
    {
      model: FALLBACK_MODEL,
      waitBeforeMs: 1500,
      notice: "Đang kết nối lại máy chủ AI dự phòng...",
    },
  ];

  let lastError: unknown = null;

  for (const step of attempts) {
    if (isClosed()) return;
    if (step.notice) {
      writeEvent({ status: step.notice });
    }
    if (step.waitBeforeMs > 0) {
      await delay(step.waitBeforeMs);
    }
    if (isClosed()) return;

    let emittedAnyChunk = false;
    try {
      const stream = await ai.models.generateContentStream({
        model: step.model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_CV5512,
        },
      });

      for await (const chunk of stream) {
        if (isClosed()) return;
        if (chunk.text) {
          emittedAnyChunk = true;
          writeEvent({ text: chunk.text });
        }
      }

      if (emittedAnyChunk) {
        writeEvent({ done: true });
        return;
      }
    } catch (err) {
      lastError = err;
      if (isClosed()) return;
      if (emittedAnyChunk || !isTransientOverload(err)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error("UNAVAILABLE");
}

export function createLessonSseResponse(
  prompt: string,
  signal?: AbortSignal
): Response {
  const encoder = new TextEncoder();
  let closed = Boolean(signal?.aborted);

  if (signal) {
    signal.addEventListener(
      "abort",
      () => {
        closed = true;
      },
      { once: true }
    );
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const writeEvent = (payload: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          closed = true;
        }
      };

      try {
        await streamLessonToWriter(prompt, writeEvent, () => closed);
      } catch (err) {
        if (!closed) {
          const formatted = formatGeminiError(err);
          writeEvent({ error: formatted.message });
        }
      } finally {
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed
          }
        }
      }
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

export async function runSuggestIndicators(body: SuggestPayload) {
  const gradeNum = body.grade ?? 6;
  const levelCode = gradeNum <= 7 ? "TC1" : "TC2";
  const ai = getGeminiClient();
  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let responseText: string | undefined;
  let lastErr: unknown = null;

  for (let idx = 0; idx < modelsToTry.length; idx++) {
    try {
      if (idx > 0) await delay(800);
      const response = await ai.models.generateContent({
        model: modelsToTry[idx],
        contents: `Với bài học môn Tin học lớp ${gradeNum} (Bộ sách ${
          body.textbook || "GDPT 2018"
        }): "${(body.lessonTitle || "").trim()}".
Hãy chọn ra:
- 2–3 mã chỉ báo Năng lực số (NLS bậc ${levelCode}) từ danh sách: ${(
          body.availableNlsCodes || []
        ).join(", ")}
- 1–2 mã An toàn mạng (ATM) từ danh sách: ${(body.availableAtmCodes || []).join(", ")}
- 1–2 mã Năng lực Trí tuệ nhân tạo (NL AI) từ danh sách: ${(
          body.availableAiCodes || []
        ).join(", ")}
Đồng thời đưa ra 1 đoạn gợi ý ngắn gọn (2–3 câu) về tình huống sư phạm thực tế để tích hợp tự nhiên NLS, ATM và NL AI vào tiết dạy.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nlsCodes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Danh sách 2 đến 3 mã chỉ báo NLS phù hợp nhất từ danh sách cung cấp",
              },
              atmCodes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Danh sách 1 đến 2 mã chỉ báo ATM phù hợp nhất từ danh sách cung cấp",
              },
              aiCodes: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  "Danh sách 1 đến 2 mã chỉ báo NL AI phù hợp nhất từ danh sách cung cấp",
              },
              pedagogicalTip: {
                type: Type.STRING,
                description:
                  "Gợi ý ngắn gọn cách lồng ghép tình huống thực tế NLS, ATM & NL AI vào bài học",
              },
            },
            required: ["nlsCodes", "atmCodes", "aiCodes", "pedagogicalTip"],
          },
        },
      });
      responseText = response.text;
      break;
    } catch (err) {
      lastErr = err;
      if (!isTransientOverload(err)) throw err;
    }
  }

  if (!responseText && lastErr) throw lastErr;
  const cleaned = (responseText ?? "{}")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      nlsCodes: [],
      atmCodes: [],
      aiCodes: [],
      pedagogicalTip: "",
    };
  }
}
