import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Thiếu khóa GEMINI_API_KEY trên máy chủ. Vui lòng cấu hình trong mục Settings > Secrets."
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

function isTransientOverload(err: unknown): boolean {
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

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function streamLessonWithFallback(
  ai: GoogleGenAI,
  prompt: string,
  systemInstruction: string,
  res: Response
): Promise<void> {
  const attempts: Array<{ model: string; waitBeforeMs: number; notice?: string }> = [
    { model: PRIMARY_MODEL, waitBeforeMs: 0 },
    {
      model: PRIMARY_MODEL,
      waitBeforeMs: 1500,
      notice: "Máy chủ AI đang có lượng truy cập cao, đang tự động thử lại...",
    },
    {
      model: FALLBACK_MODEL,
      waitBeforeMs: 600,
      notice: "Đang chuyển sang máy chủ AI dự phòng để hoàn tất giáo án...",
    },
    {
      model: FALLBACK_MODEL,
      waitBeforeMs: 2000,
      notice: "Đang kết nối lại máy chủ AI dự phòng...",
    },
  ];

  let lastError: unknown = null;

  for (const step of attempts) {
    if (res.writableEnded) return;
    if (step.notice) {
      res.write(`data: ${JSON.stringify({ status: step.notice })}\n\n`);
    }
    if (step.waitBeforeMs > 0) {
      await delay(step.waitBeforeMs);
    }

    let emittedAnyChunk = false;
    try {
      const stream = await ai.models.generateContentStream({
        model: step.model,
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        if (res.writableEnded) return;
        if (chunk.text) {
          emittedAnyChunk = true;
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }

      if (emittedAnyChunk) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
        return;
      }
    } catch (err) {
      lastError = err;
      // Only retry or switch models if no partial output was sent yet and error is transient
      if (emittedAnyChunk || !isTransientOverload(err)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error("UNAVAILABLE");
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
  }
  if (raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID") || raw.includes("403")) {
    return {
      status: 403,
      message:
        "Khóa Gemini API không hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra lại khóa trong bảng Settings > Secrets.",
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

interface GeneratePayload {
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
  nlsIndicators: Array<{ code: string; title: string; descriptor: string }>;
  atmIndicators: Array<{ code: string; title: string; descriptor: string }>;
  aiIndicators?: Array<{
    code: string;
    title: string;
    descriptor: string;
    strandName?: string;
    category?: string;
  }>;
  atmRequirement?: string;
  includeWorksheet: boolean;
  includeRubric: boolean;
  includeAtmScenario: boolean;
  highlightTags: boolean;
  classroomContext?: string;
}

interface IntegratePayload {
  originalContent: string;
  grade: number;
  textbook: string;
  lessonTitle?: string;
  integrationMode: "full" | "nls" | "atm" | "ai";
  nlsIndicators: Array<{ code: string; title: string; descriptor: string }>;
  atmIndicators: Array<{ code: string; title: string; descriptor: string }>;
  aiIndicators?: Array<{
    code: string;
    title: string;
    descriptor: string;
    strandName?: string;
    category?: string;
  }>;
  highlightTags: boolean;
  preserveStructure: boolean;
  extraNotes?: string;
}

const SYSTEM_INSTRUCTION_CV5512 = `Bạn là chuyên gia sư phạm môn Tin học cấp Trung học cơ sở (THCS) tại Việt Nam, đồng thời là cố vấn chuyên môn cho "Trợ lý giáo án Tin học THCS — tích hợp Năng lực số (NLS), An toàn mạng (ATM) và Năng lực Trí tuệ nhân tạo (NL AI) toàn diện".

NGUYÊN TẮC BẮT BUỘC KHI SOẠN KẾ HOẠCH BÀI DẠY:
1. Tuân thủ nghiêm ngặt cấu trúc Phụ lục IV – Công văn số 5512/BGDĐT-GDTrH ngày 18/12/2020 của Bộ GD&ĐT.
2. Tuân thủ chuẩn Chương trình GDPT 2018 môn Tin học (lớp 6, 7, 8, 9) và 3 bộ sách hiện hành (Kết nối tri thức với cuộc sống, Chân trời sáng tạo, Cánh diều).
3. Tích hợp Năng lực số (NLS) chính xác theo Thông tư số 02/2025/TT-BGDĐT (Khung năng lực số cho người học) và Công văn 3456/BGDĐT-GDPT:
   - Khối lớp 6 và lớp 7 sử dụng mã bậc TC1 (Trung cấp 1), ví dụ: 1.1.TC1a, 2.5.TC1b, 4.2.TC1a.
   - Khối lớp 8 và lớp 9 sử dụng mã bậc TC2 (Trung cấp 2), ví dụ: 1.2.TC2a, 4.2.TC2b, 6.1.TC2a.
4. Tích hợp An toàn mạng (ATM) thực chất, tự nhiên, không khiên cưỡng theo Quyết định 830/QĐ-TTg và giáo dục công dân số THCS: nhận diện tin giả, kiểm chứng nguồn tin, phòng chống lừa đảo trực tuyến, bảo vệ tài khoản & dữ liệu cá nhân, ứng xử văn minh/chống bắt nạt mạng, bản quyền & sử dụng AI có đạo đức, sức khỏe số.
5. Tích hợp Năng lực Trí tuệ nhân tạo (NL AI) theo Khung nội dung giáo dục AI cho học sinh phổ thông (Quyết định 3439/QĐ-BGDĐT & Quyết định 2422/QĐ-BGDĐT) gồm 4 mạch kiến thức: (1) Tư duy lấy con người làm trung tâm, (2) Đạo đức AI, (3) Các kỹ thuật và ứng dụng AI, (4) Thiết kế hệ thống AI.
6. Trình bày bằng tiếng Việt chuẩn mực hành chính - sư phạm, định dạng Markdown sạch sẽ (dùng #, ##, ###, bảng Markdown chuẩn cho phần Tổ chức thực hiện hoặc Bảng ma trận tích hợp). KHÔNG viết lời mở đầu hay kết luận kiểu chatbot (không viết "Dưới đây là giáo án...", "Chúc thầy cô..."). Bắt đầu ngay bằng phần quốc hiệu/tiêu đề Kế hoạch bài dạy.`;

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "4mb" }));

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Stream generate a complete CV 5512 lesson plan
  app.post("/api/lesson-plan/generate", async (req: Request, res: Response) => {
    const body = req.body as Partial<GeneratePayload>;
    if (!body.lessonTitle || !body.grade || !body.textbook) {
      res.status(400).json({ error: "Vui lòng chọn đầy đủ bộ sách, khối lớp và tên bài học." });
      return;
    }

    const grade = Number(body.grade);
    const levelLabel = grade <= 7 ? "TC1 (Trung cấp 1 — Lớp 6, 7)" : "TC2 (Trung cấp 2 — Lớp 8, 9)";
    const nlsList = (body.nlsIndicators || [])
      .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
      .join("\n");
    const atmList = (body.atmIndicators || [])
      .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
      .join("\n");
    const aiList = (body.aiIndicators || [])
      .map(
        (i) =>
          `- **${i.code}**${i.category ? ` [${i.category}]` : ""}${i.strandName ? ` (${i.strandName})` : ""} — ${i.title}: ${i.descriptor}`
      )
      .join("\n");

    const prompt = `Hãy soạn một **KẾ HOẠCH BÀI DẠY (GIÁO ÁN) HOÀN CHỈNH CHUẨN CÔNG VĂN 5512** cho môn Tin học THCS với thông tin sau:

- **Trường:** ${body.schoolName?.trim() || "Trường THCS ..........................."}
- **Tổ chuyên môn:** ${body.departmentName?.trim() || "Tổ Toán - Tin"}
- **Họ và tên giáo viên:** ${body.teacherName?.trim() || "......................................."}
- **Ngày soạn / Ngày dạy:** ${body.teachingDate?.trim() || "Ngày ... tháng ... năm 202..."}
- **Bộ sách giáo khoa:** ${body.textbook}
- **Môn học / Khối lớp:** Tin học ${grade} (Bậc Năng lực số: ${levelLabel})
- **Chủ đề:** ${body.topic || "Theo chương trình Tin học GDPT 2018"}
- **Tên bài dạy:** ${body.lessonTitle}
- **Thời lượng:** ${body.periods || 1} tiết (${(body.periods || 1) * 45} phút)${body.ppct ? ` · Tiết PPCT: ${body.ppct}` : ""}

**CHỈ BÁO NĂNG LỰC SỐ (NLS) CẦN TÍCH HỢP (Thông tư 02/2025/TT-BGDĐT):**
${nlsList || "- Tự động lựa chọn 2–3 mã chỉ báo NLS bậc " + (grade <= 7 ? "TC1" : "TC2") + " phù hợp nhất với bài học."}

**NỘI DUNG AN TOÀN MẠNG (ATM) CẦN TÍCH HỢP:**
${atmList || "- Tự động lựa chọn 1–2 nội dung ATM thiết thực, sát lứa tuổi học sinh lớp " + grade + "."}${
      body.atmRequirement?.trim()
        ? `\n\n**[Yêu cầu An toàn mạng toàn diện - Bảng 7.1 cho bài học này]:**\n${body.atmRequirement.trim()}`
        : ""
    }

**CHỈ BÁO NĂNG LỰC TRÍ TUỆ NHÂN TẠO (NL AI — Quyết định 2422/QĐ-BGDĐT):**
${aiList || "- Nếu bài học không gắn mã NL AI bắt buộc theo Phụ lục 6, không tích hợp gượng ép; chỉ giữ trọng tâm chuyên môn, NLS và ATM."}

**TÙY CHỌN BỔ SUNG:**
- Đánh dấu nổi bật nhãn **[NLS - mã]**, **[ATM - mã]** và **[NL AI - mã]** tại đúng vị trí tích hợp trong Mục tiêu và Tiến trình: ${body.highlightTags ? "CÓ" : "KHÔNG (lồng ghép tự nhiên không cần ngoặc vuông)"}.
- Kèm tình huống thực tế về An toàn mạng cho học sinh THCS: ${body.includeAtmScenario ? "CÓ (xây dựng tình huống cụ thể, câu hỏi thảo luận và hướng xử lý chuẩn)" : "Tích hợp ngắn gọn"}.
- Kèm Phiếu học tập cho học sinh: ${body.includeWorksheet ? "CÓ (thiết kế Phiếu học tập số 1, số 2 rõ ràng trong phần Phụ lục)" : "KHÔNG"}.
- Kèm Câu hỏi luyện tập / Bảng tiêu chí đánh giá (Rubric): ${body.includeRubric ? "CÓ (kèm Rubric đánh giá sản phẩm & mức độ đạt NLS/ATM/NL AI)" : "KHÔNG"}.
${body.classroomContext?.trim() ? `- **Điều kiện lớp học / Yêu cầu riêng của giáo viên:** ${body.classroomContext.trim()}` : ""}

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
   Gồm đầy đủ 4 hoạt động chuẩn CV 5512 (phân bổ thời gian hợp lý theo tổng số ${(body.periods || 1) * 45} phút):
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

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      const ai = getGeminiClient();
      await streamLessonWithFallback(ai, prompt, SYSTEM_INSTRUCTION_CV5512, res);
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 2. Stream integrate NLS & ATM into an existing lesson plan
  app.post("/api/lesson-plan/integrate", async (req: Request, res: Response) => {
    const body = req.body as Partial<IntegratePayload>;
    if (!body.originalContent || body.originalContent.trim().length < 40) {
      res.status(400).json({
        error: "Nội dung giáo án gốc quá ngắn. Vui lòng dán nội dung giáo án hoặc tải lên file .docx / .txt.",
      });
      return;
    }

    const grade = Number(body.grade) || 6;
    const levelCode = grade <= 7 ? "TC1" : "TC2";
    const trimmedContent = body.originalContent.slice(0, 45000);
    const modeMap: Record<string, string> = {
      full: "Tích hợp toàn diện cả Năng lực số (NLS theo TT 02/2025), An toàn mạng (ATM theo QĐ 830/QĐ-TTg) và Năng lực AI (NL AI theo QĐ 3439 & QĐ 2422/QĐ-BGDĐT)",
      nls: "Chuyên sâu tích hợp Khung Năng lực số (NLS theo TT 02/2025 & CV 3456)",
      atm: "Chuyên sâu tích hợp Giáo dục An toàn mạng (ATM theo QĐ 830/QĐ-TTg)",
      ai: "Chuyên sâu tích hợp Khung Năng lực Trí tuệ nhân tạo (NL AI theo QĐ 3439 & QĐ 2422/QĐ-BGDĐT)",
    };

    const nlsList = (body.nlsIndicators || [])
      .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
      .join("\n");
    const atmList = (body.atmIndicators || [])
      .map((i) => `- **${i.code}** (${i.title}): ${i.descriptor}`)
      .join("\n");
    const aiList = (body.aiIndicators || [])
      .map(
        (i) =>
          `- **${i.code}**${i.category ? ` [${i.category}]` : ""}${i.strandName ? ` (${i.strandName})` : ""} — ${i.title}: ${i.descriptor}`
      )
      .join("\n");

    const prompt = `Tôi có một Kế hoạch bài dạy (giáo án) môn Tin học lớp ${grade} (Bộ sách: ${body.textbook || "GDPT 2018"}, Bậc NLS: ${levelCode}). Hãy **RÀ SOÁT, NÂNG CẤP VÀ TÍCH HỢP NLS, ATM & NL AI** vào giáo án này theo chuẩn Công văn 5512.

- **Chế độ tích hợp:** ${modeMap[body.integrationMode || "full"]}
- **Giữ nguyên cấu trúc và nội dung cốt lõi của giáo án gốc:** ${body.preserveStructure ? "CÓ (tôn trọng tối đa ý tưởng, bài tập gốc của giáo viên, chỉ bổ sung và chuẩn hóa mượt mà theo CV 5512)" : "Cho phép chuẩn hóa lại hoàn toàn bố cục CV 5512"}
- **Đánh dấu rõ phần mới tích hợp bằng nhãn \`[NLS - mã]\`, \`[ATM - mã]\` và \`[NL AI - mã]\`:** ${body.highlightTags ? "CÓ" : "KHÔNG"}
${body.extraNotes?.trim() ? `- **Ghi chú thêm của giáo viên:** ${body.extraNotes.trim()}` : ""}

**CHỈ BÁO NLS ƯU TIÊN TÍCH HỢP:**
${nlsList || `- Tự động phân tích nội dung giáo án gốc để chọn 2–4 mã NLS bậc ${levelCode} sát nhất.`}

**CHỈ BÁO ATM ƯU TIÊN TÍCH HỢP:**
${atmList || `- Tự động phân tích nội dung giáo án gốc để tích hợp 1–2 nội dung ATM thực tiễn, không gượng ép.`}

**CHỈ BÁO NL AI ƯU TIÊN TÍCH HỢP (QĐ 3439 & QĐ 2422/QĐ-BGDĐT):**
${aiList || `- Tự động lựa chọn 1–2 mã NL AI phù hợp nếu chế độ tích hợp bao gồm NL AI, đảm bảo tự nhiên và phù hợp lứa tuổi lớp ${grade}.`}

**YÊU CẦU ĐẦU RA GỒM 2 PHẦN RÕ RÀNG:**
1. **PHẦN A — BÁO CÁO PHÂN TÍCH & ĐỊA CHỈ TÍCH HỢP NLS / ATM / NL AI**
   - Nhận xét nhanh 3 điểm mạnh / điểm cần bổ sung của giáo án gốc về mặt CV 5512, NLS, ATM và NL AI.
   - Bảng Markdown: \`| Vị trí trong giáo án | Mã NLS / ATM / NL AI | Nội dung được tích hợp bổ sung | Cách đánh giá / Sản phẩm HS |\`.
2. **PHẦN B — KẾ HOẠCH BÀI DẠY HOÀN CHỈNH SAU TÍCH HỢP (CHUẨN CV 5512)**
   - Trình bày đầy đủ toàn bộ giáo án đã nâng cấp (I. Mục tiêu, II. Thiết bị & Học liệu, III. Tiến trình 4 hoạt động với bảng 2 cột Hoạt động GV-HS / Sản phẩm dự kiến, IV. Phụ lục/Phiếu học tập bổ sung) để giáo viên tải thẳng về file Word giảng dạy ngay.

---
**NỘI DUNG GIÁO ÁN GỐC CỦA GIÁO VIÊN:**
${trimmedContent}`;

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    try {
      const ai = getGeminiClient();
      await streamLessonWithFallback(ai, prompt, SYSTEM_INSTRUCTION_CV5512, res);
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // 3. AI Suggest NLS, ATM & NL AI indicators for any custom lesson title or pasted text
  app.post("/api/lesson-plan/suggest-indicators", async (req: Request, res: Response) => {
    const {
      grade,
      lessonTitle,
      textbook,
      availableNlsCodes,
      availableAtmCodes,
      availableAiCodes,
    } = req.body as {
      grade?: number;
      lessonTitle?: string;
      textbook?: string;
      availableNlsCodes?: string[];
      availableAtmCodes?: string[];
      availableAiCodes?: string[];
    };

    if (!lessonTitle || !lessonTitle.trim()) {
      res.status(400).json({ error: "Vui lòng nhập tên bài học để nhận gợi ý chỉ báo." });
      return;
    }

    const gradeNum = Number(grade) || 6;
    const levelCode = gradeNum <= 7 ? "TC1" : "TC2";

    try {
      const ai = getGeminiClient();
      const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
      let responseText: string | undefined;
      let lastErr: unknown = null;

      for (let idx = 0; idx < modelsToTry.length; idx++) {
        try {
          if (idx > 0) await delay(800);
          const response = await ai.models.generateContent({
            model: modelsToTry[idx],
            contents: `Với bài học môn Tin học lớp ${gradeNum} (Bộ sách ${textbook || "GDPT 2018"}): "${lessonTitle.trim()}".
Hãy chọn ra:
- 2–3 mã chỉ báo Năng lực số (NLS bậc ${levelCode}) từ danh sách: ${(availableNlsCodes || []).join(", ")}
- 1–2 mã An toàn mạng (ATM) từ danh sách: ${(availableAtmCodes || []).join(", ")}
- 1–2 mã Năng lực Trí tuệ nhân tạo (NL AI) từ danh sách: ${(availableAiCodes || []).join(", ")}
Đồng thời đưa ra 1 đoạn gợi ý ngắn gọn (2–3 câu) về tình huống sư phạm thực tế để tích hợp tự nhiên NLS, ATM và NL AI vào tiết dạy.`,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  nlsCodes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Danh sách 2 đến 3 mã chỉ báo NLS phù hợp nhất từ danh sách cung cấp",
                  },
                  atmCodes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Danh sách 1 đến 2 mã chỉ báo ATM phù hợp nhất từ danh sách cung cấp",
                  },
                  aiCodes: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Danh sách 1 đến 2 mã chỉ báo NL AI phù hợp nhất từ danh sách cung cấp",
                  },
                  pedagogicalTip: {
                    type: Type.STRING,
                    description: "Gợi ý ngắn gọn cách lồng ghép tình huống thực tế NLS, ATM & NL AI vào bài học",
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
      const parsed = JSON.parse((responseText ?? "{}").trim());
      res.json(parsed);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Catch-all JSON 404 for unknown /api routes
  app.all("/api/*", (_req: Request, res: Response) => {
    res.status(404).json({
      error: "Đường dẫn API không tồn tại trên máy chủ (404).",
    });
  });

  // Vite middleware in development, static files in production / built preview
  const distPath = path.resolve(__dirname, "dist");
  const hasBuiltDist = fs.existsSync(path.join(distPath, "index.html"));
  const useViteDev =
    process.env.NODE_ENV === "development" ||
    (process.env.NODE_ENV !== "production" && !hasBuiltDist);

  if (useViteDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT) || 3000;
  const PORT = envPort && envPort !== nginxPort ? envPort : defaultAppPort;

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
