import mammoth from "mammoth";

/**
 * Đọc nội dung văn bản từ file giáo án (.docx, .txt, .md) trực tiếp trên trình duyệt.
 */
export async function extractLessonTextFromFile(file: File): Promise<string> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith(".docx")) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value.trim();
    if (!text) {
      throw new Error("Không trích xuất được nội dung văn bản từ tệp Word này.");
    }
    return text;
  }

  if (lower.endsWith(".txt") || lower.endsWith(".md")) {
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
