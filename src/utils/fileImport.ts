import mammoth from "mammoth";

const MAX_DOCX_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TEXT_BYTES = 2 * 1024 * 1024; // 2 MB

/**
 * Đọc nội dung văn bản từ file giáo án (.docx, .txt, .md) trực tiếp trên trình duyệt.
 */
export async function extractLessonTextFromFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".doc")) {
    throw new Error(
      "Tệp định dạng .doc cũ chưa được hỗ trợ trực tiếp. Vui lòng mở bằng Word, chọn Lưu dưới dạng (.docx) rồi tải lên lại."
    );
  }

  if (lower.endsWith(".docx")) {
    if (file.size > MAX_DOCX_BYTES) {
      throw new Error(
        "Tệp Word vượt quá giới hạn 5 MB. Vui lòng giảm dung lượng hình ảnh trong tệp hoặc dán trực tiếp nội dung văn bản."
      );
    }
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const text = result.value.trim();
      if (!text) {
        throw new Error(
          "Không trích xuất được nội dung văn bản từ tệp Word này (tệp có thể chỉ chứa hình ảnh)."
        );
      }
      return text;
    } catch (err) {
      if (err instanceof Error && err.message.startsWith("Không trích xuất")) {
        throw err;
      }
      throw new Error(
        "Không đọc được tệp .docx này (tệp có thể bị hỏng hoặc đặt mật khẩu). Vui lòng mở lại bằng Word và lưu mới dưới dạng .docx."
      );
    }
  }

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    if (file.size > MAX_TEXT_BYTES) {
      throw new Error(
        "Tệp văn bản vượt quá giới hạn 2 MB. Vui lòng chọn tệp giáo án nhỏ hơn."
      );
    }
    const text = (await file.text()).trim();
    if (!text) {
      throw new Error("Tệp tải lên đang trống.");
    }
    return text;
  }

  throw new Error(
    "Định dạng chưa hỗ trợ. Vui lòng chọn tệp Word (.docx) hoặc văn bản (.txt, .md)."
  );
}
