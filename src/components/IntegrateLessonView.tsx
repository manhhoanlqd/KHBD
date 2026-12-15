import React, { useEffect, useRef, useState } from "react";
import { FileUp, Layers, Sparkles, UploadCloud, X } from "lucide-react";
import { TEXTBOOK_SERIES } from "../data/curriculum";
import {
  AI_COMPETENCY_INDICATORS,
  ATM_INDICATORS,
  NLS_INDICATORS,
} from "../data/frameworks";
import { SAMPLE_RAW_LESSON_FOR_INTEGRATION } from "../data/sampleLesson";
import { GradeLevel, SavedLessonPlan, TextbookSeries } from "../types/lesson";
import { extractLessonTextFromFile } from "../utils/fileImport";
import { streamLessonApi } from "../utils/sseClient";
import { DocumentPreviewPane } from "./DocumentPreviewPane";
import { IndicatorSelector } from "./IndicatorSelector";

interface IntegrateLessonViewProps {
  onSaveLesson: (plan: Omit<SavedLessonPlan, "id" | "createdAt" | "updatedAt">) => void;
}

export const IntegrateLessonView: React.FC<IntegrateLessonViewProps> = ({
  onSaveLesson,
}) => {
  const [grade, setGrade] = useState<GradeLevel>(6);
  const [textbook, setTextbook] = useState<TextbookSeries>(
    "Kết nối tri thức với cuộc sống"
  );
  const [integrationMode, setIntegrationMode] = useState<
    "full" | "nls" | "atm" | "ai"
  >("full");
  const [originalContent, setOriginalContent] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedNlsCodes, setSelectedNlsCodes] = useState<string[]>([]);
  const [selectedAtmCodes, setSelectedAtmCodes] = useState<string[]>([]);
  const [selectedAiCodes, setSelectedAiCodes] = useState<string[]>([]);
  const [highlightTags, setHighlightTags] = useState(true);
  const [preserveStructure, setPreserveStructure] = useState(true);
  const [extraNotes, setExtraNotes] = useState("");

  const [resultContent, setResultContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleFile = async (file: File) => {
    setUploadError(null);
    try {
      const extracted = await extractLessonTextFromFile(file);
      setOriginalContent(extracted);
      setUploadedFileName(file.name);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Không thể đọc tệp đã chọn."
      );
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handleGradeChange = (newGrade: GradeLevel) => {
    setGrade(newGrade);
    const targetLevel = newGrade <= 7 ? "TC1" : "TC2";
    setSelectedNlsCodes((prev) =>
      prev.filter((code) => {
        const found = NLS_INDICATORS.find((i) => i.code === code);
        return found?.level === targetLevel;
      })
    );
    setSelectedAiCodes((prev) =>
      prev.filter((code) => {
        const found = AI_COMPETENCY_INDICATORS.find((i) => i.code === code);
        return found?.grade === newGrade;
      })
    );
  };

  const toggleNlsCode = (code: string) => {
    setSelectedNlsCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleAtmCode = (code: string) => {
    setSelectedAtmCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleAiCode = (code: string) => {
    setSelectedAiCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const runIntegrate = async () => {
    if (originalContent.trim().length < 40) {
      setError(
        "Vui lòng tải lên tệp giáo án (.docx/.txt) hoặc dán nội dung giáo án gốc (tối thiểu 40 kí tự)."
      );
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setResultContent("");
    setError(null);
    setStatusMessage(null);
    setIsSaved(false);
    setIsStreaming(true);

    const nlsObjects = selectedNlsCodes
      .map((code) => NLS_INDICATORS.find((i) => i.code === code))
      .filter(Boolean)
      .map((i) => ({
        code: i!.code,
        title: i!.componentTitle,
        descriptor: i!.descriptor,
      }));

    const atmObjects = selectedAtmCodes
      .map((code) => ATM_INDICATORS.find((i) => i.code === code))
      .filter(Boolean)
      .map((i) => ({
        code: i!.code,
        title: i!.title,
        descriptor: i!.descriptor,
      }));

    const aiObjects = selectedAiCodes
      .map((code) => AI_COMPETENCY_INDICATORS.find((i) => i.code === code))
      .filter(Boolean)
      .map((i) => ({
        code: i!.code,
        title: i!.title,
        descriptor: i!.descriptor,
        strandName: i!.strandName,
        category: i!.category,
      }));

    await streamLessonApi(
      "/api/lesson-plan/integrate",
      {
        originalContent,
        grade,
        textbook,
        integrationMode,
        nlsIndicators: nlsObjects,
        atmIndicators: atmObjects,
        aiIndicators: aiObjects,
        highlightTags,
        preserveStructure,
        extraNotes,
      },
      {
        onChunk: (chunk) => {
          setStatusMessage(null);
          setResultContent((prev) => prev + chunk);
        },
        onStatus: (msg) => setStatusMessage(msg),
        onDone: () => {
          setIsStreaming(false);
          setStatusMessage(null);
        },
        onError: (msg) => {
          setError(msg);
          setIsStreaming(false);
          setStatusMessage(null);
        },
      },
      controller.signal
    );
  };

  const handleIntegrate = async (e: React.FormEvent) => {
    e.preventDefault();
    await runIntegrate();
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const inferTitleFromOriginal = () => {
    const firstLine = originalContent
      .split("\n")
      .map((l) => l.trim())
      .find((l) => /bài\s*\d+/i.test(l) || l.length > 8);
    if (uploadedFileName) {
      return uploadedFileName.replace(/\.(docx|txt|md)$/i, "");
    }
    return firstLine?.slice(0, 70) || `Giáo án tích hợp Tin học ${grade}`;
  };

  const handleSave = () => {
    if (!resultContent.trim()) return;
    onSaveLesson({
      title: `${inferTitleFromOriginal()} (Tích hợp NLS, ATM & NL AI)`,
      grade,
      textbook,
      topic: "Tích hợp từ giáo án có sẵn",
      periods: 2,
      mode: "integrated",
      nlsCodes: selectedNlsCodes,
      atmCodes: selectedAtmCodes,
      aiCodes: selectedAiCodes,
      content: resultContent,
    });
    setIsSaved(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[440px_1fr] gap-6 items-start">
      {/* Left Upload & Integration Controls */}
      <form
        onSubmit={handleIntegrate}
        className="no-print bg-white border border-[#dce5ec] rounded-xl p-5 space-y-5"
      >
        <div className="pb-3.5 border-b border-[#e6edf2]">
          <h2 className="text-base font-bold text-[#123249] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0c726a]" />
            Tích hợp NLS, ATM & NL AI vào giáo án
          </h2>
          <p className="text-xs text-[#607585] mt-1">
            Tải lên file Word (.docx) hoặc dán giáo án hiện có để trợ lý phân tích và lồng ghép NLS, ATM, NL AI (QĐ 2422) chuẩn CV 5512.
          </p>
        </div>

        {/* File Dropzone */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-[#123249]">
              1. Tải tệp giáo án gốc hoặc dán văn bản
            </label>
            <button
              type="button"
              onClick={() => {
                setOriginalContent(SAMPLE_RAW_LESSON_FOR_INTEGRATION);
                setUploadedFileName(null);
                setUploadError(null);
                setGrade(6);
              }}
              className="text-xs font-medium text-[#0c726a] hover:underline cursor-pointer"
            >
              Dùng giáo án mẫu để thử
            </button>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                fileInputRef.current?.click();
              }
            }}
            className={`p-4 rounded-lg border border-dashed text-center transition-colors cursor-pointer ${
              isDragging
                ? "border-[#0c726a] bg-[#eaf5f3]"
                : "border-[#b8cbd8] bg-[#f8fbfd] hover:border-[#0c726a] hover:bg-[#f2f9f8]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
                e.target.value = "";
              }}
            />
            <UploadCloud className="w-5 h-5 text-[#0c726a] mx-auto mb-1.5" />
            <p className="text-xs font-semibold text-[#123249]">
              Kéo thả tệp Word (.docx), .txt hoặc nhấn để chọn tệp
            </p>
            <p className="text-[11px] text-[#607585] mt-0.5">
              Tệp được đọc trực tiếp trên trình duyệt, không lưu trữ trên máy chủ
            </p>
          </div>

          {uploadedFileName && (
            <div className="mt-2 px-3 py-2 rounded-lg bg-[#eaf5f3] border border-[#c5e2dd] flex items-center justify-between gap-2 text-xs text-[#123249]">
              <span className="inline-flex items-center gap-1.5 truncate font-medium">
                <FileUp className="w-3.5 h-3.5 text-[#0c726a] shrink-0" />
                {uploadedFileName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setUploadedFileName(null);
                  setOriginalContent("");
                }}
                className="text-[#607585] hover:text-red-700 cursor-pointer"
                aria-label="Xóa tệp đã tải"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {uploadError && (
            <p className="mt-1.5 text-xs text-red-700 font-medium">{uploadError}</p>
          )}

          <textarea
            value={originalContent}
            onChange={(e) => setOriginalContent(e.target.value)}
            rows={7}
            placeholder="Hoặc dán trực tiếp nội dung Kế hoạch bài dạy hiện có của thầy/cô vào đây..."
            className="mt-2.5 w-full px-3 py-2.5 text-xs leading-relaxed text-[#123249] bg-[#f9fbfc] border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a] resize-y"
          />
          {originalContent.trim().length > 0 && (
            <p className="text-[11px] text-[#607585] mt-1 tabular-nums text-right">
              {originalContent.trim().length.toLocaleString("vi-VN")} kí tự đã nạp
            </p>
          )}
        </div>

        {/* Khối lớp & Bộ sách */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#e6edf2]">
          <div>
            <label className="block text-xs font-semibold text-[#123249] mb-1.5">
              Khối lớp
            </label>
            <div className="grid grid-cols-4 gap-1">
              {([6, 7, 8, 9] as GradeLevel[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGradeChange(g)}
                  className={`py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    grade === g
                      ? "bg-[#123249] text-white border-[#123249]"
                      : "bg-white text-[#123249] border-[#dce5ec] hover:bg-[#f4f8fa]"
                  }`}
                >
                  L{g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="integrate-book"
              className="block text-xs font-semibold text-[#123249] mb-1.5"
            >
              Bộ sách
            </label>
            <select
              id="integrate-book"
              value={textbook}
              onChange={(e) => setTextbook(e.target.value as TextbookSeries)}
              className="w-full px-2.5 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-md focus:outline-none focus:border-[#0c726a]"
            >
              {TEXTBOOK_SERIES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chế độ tích hợp */}
        <div>
          <label className="block text-xs font-semibold text-[#123249] mb-1.5">
            Phạm vi tích hợp
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-[#eef4f7] rounded-lg">
            {[
              { id: "full" as const, label: "NLS + ATM + AI" },
              { id: "nls" as const, label: "Chuyên sâu NLS" },
              { id: "atm" as const, label: "Chuyên sâu ATM" },
              { id: "ai" as const, label: "Chuyên sâu AI" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIntegrationMode(item.id)}
                className={`py-1.5 px-1.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  integrationMode === item.id
                    ? "bg-white text-[#123249] shadow-xs"
                    : "text-[#607585] hover:text-[#123249]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Manual Indicator Picker */}
        <div className="pt-3 border-t border-[#e6edf2]">
          <IndicatorSelector
            grade={grade}
            selectedNlsCodes={selectedNlsCodes}
            selectedAtmCodes={selectedAtmCodes}
            selectedAiCodes={selectedAiCodes}
            onToggleNls={toggleNlsCode}
            onToggleAtm={toggleAtmCode}
            onToggleAi={toggleAiCode}
          />
          <p className="text-[11px] text-[#607585] mt-2">
            Nếu không chọn thủ công, trợ lý sẽ tự phân tích giáo án gốc để đề xuất đúng các mã {grade <= 7 ? "TC1" : "TC2"}, ATM và NL AI Lớp {grade} sát nhất.
          </p>
        </div>

        {/* Tùy chọn giữ nguyên cấu trúc & đánh dấu */}
        <div className="pt-3 border-t border-[#e6edf2] space-y-2 text-xs text-[#123249]">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={preserveStructure}
              onChange={(e) => setPreserveStructure(e.target.checked)}
              className="accent-[#0c726a] rounded cursor-pointer"
            />
            <span>Giữ tối đa bài tập & tiến trình gốc của giáo viên</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={highlightTags}
              onChange={(e) => setHighlightTags(e.target.checked)}
              className="accent-[#0c726a] rounded cursor-pointer"
            />
            <span>Gắn nhãn nổi bật [NLS], [ATM] & [NL AI] ở phần mới bổ sung</span>
          </label>
        </div>

        {/* Ghi chú bổ sung */}
        <div>
          <label
            htmlFor="integrate-notes"
            className="block text-xs font-semibold text-[#123249] mb-1.5"
          >
            Yêu cầu điều chỉnh thêm (tùy chọn)
          </label>
          <input
            id="integrate-notes"
            type="text"
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder="Ví dụ: Bổ sung thêm 1 tình huống chống lừa đảo ở Hoạt động Luyện tập..."
            className="w-full px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
          />
        </div>

        {/* CTA */}
        <button
          type="submit"
          disabled={isStreaming}
          className="w-full py-3 px-4 bg-[#0c726a] hover:bg-[#095a54] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          {isStreaming
            ? "Đang phân tích và tích hợp NLS, ATM & NL AI..."
            : "Tích hợp NLS, ATM & NL AI vào giáo án"}
        </button>
      </form>

      {/* Right Result Pane */}
      <DocumentPreviewPane
        content={resultContent}
        onContentChange={(val) => {
          setResultContent(val);
          setIsSaved(false);
        }}
        title={`KHBD_TichHop_NLS_ATM_AI_Lop${grade}`}
        isStreaming={isStreaming}
        statusMessage={statusMessage}
        onStopStreaming={handleStop}
        error={error}
        onRetry={() => void runIntegrate()}
        onSaveToLibrary={handleSave}
        isSaved={isSaved}
        emptySubtitle="Tải lên tệp Word (.docx) hoặc dán giáo án hiện có ở bảng bên trái. Trợ lý sẽ tạo Bảng báo cáo địa chỉ tích hợp kèm bản giáo án CV 5512 hoàn chỉnh để thầy/cô tải về Word ngay."
      />
    </div>
  );
};
