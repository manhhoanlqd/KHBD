import React, { useMemo, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Printer,
  RotateCcw,
  Square,
} from "lucide-react";
import { exportLessonPlanToDocx } from "../utils/docxExport";

interface DocumentPreviewPaneProps {
  content: string;
  onContentChange: (newContent: string) => void;
  title: string;
  isStreaming: boolean;
  statusMessage?: string | null;
  onStopStreaming: () => void;
  error: string | null;
  onRetry?: () => void;
  onSaveToLibrary: () => void;
  isSaved: boolean;
  onLoadSample?: () => void;
  emptySubtitle?: string;
}

/**
 * Safely convert literal `<br>` / `<br/>` tokens in Markdown text nodes into React `<br />` elements
 * without enabling raw HTML injection.
 */
function renderWithLineBreaks(node: React.ReactNode): React.ReactNode {
  if (typeof node === "string") {
    if (!/<br\s*\/?>/i.test(node)) return node;
    const parts = node.split(/<br\s*\/?>/i);
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {idx > 0 && <br />}
        {part}
      </React.Fragment>
    ));
  }

  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>{renderWithLineBreaks(child)}</React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children) {
    return React.cloneElement(node, {
      children: renderWithLineBreaks(node.props.children),
    });
  }

  return node;
}

export const DocumentPreviewPane: React.FC<DocumentPreviewPaneProps> = ({
  content,
  onContentChange,
  title,
  isStreaming,
  statusMessage,
  onStopStreaming,
  error,
  onRetry,
  onSaveToLibrary,
  isSaved,
  onLoadSample,
  emptySubtitle,
}) => {
  const [viewMode, setViewMode] = useState<"preview" | "edit">("preview");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const hasContent = content.trim().length > 0;
  const wordCount = hasContent
    ? content
        .trim()
        .split(/\s+/)
        .filter(Boolean).length
    : 0;

  const markdownComponents = useMemo<Components>(
    () => ({
      td: ({ children, ...props }) => <td {...props}>{renderWithLineBreaks(children)}</td>,
      th: ({ children, ...props }) => <th {...props}>{renderWithLineBreaks(children)}</th>,
      p: ({ children, ...props }) => <p {...props}>{renderWithLineBreaks(children)}</p>,
      li: ({ children, ...props }) => <li {...props}>{renderWithLineBreaks(children)}</li>,
    }),
    []
  );

  const handleCopy = async () => {
    if (!hasContent) return;
    setActionError(null);
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = content;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        setActionError("Trình duyệt không cho phép sao chép tự động. Thầy/cô có thể chuyển sang tab Chỉnh sửa để chọn và sao chép.");
      }
    }
  };

  const handleExportDocx = async () => {
    if (!hasContent || exporting) return;
    setExporting(true);
    setActionError(null);
    try {
      await exportLessonPlanToDocx(content, title || "Ke_hoach_bai_day_CV5512");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? `Không thể xuất tệp Word: ${err.message}`
          : "Không thể xuất tệp Word (.docx). Vui lòng thử lại."
      );
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (!hasContent) return;
    setViewMode("preview");
    setTimeout(() => window.print(), 100);
  };

  const combinedError = error || actionError;

  return (
    <section className="flex flex-col bg-white border border-[#dce5ec] rounded-xl overflow-hidden min-h-[680px]">
      {/* Top Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#dce5ec] bg-[#f7fafc]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center p-0.5 bg-[#e6eff4] rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === "preview"
                  ? "bg-white text-[#123249] shadow-xs"
                  : "text-[#607585] hover:text-[#123249]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Xem bản A4
            </button>
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              disabled={!hasContent || isStreaming}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                viewMode === "edit"
                  ? "bg-white text-[#123249] shadow-xs"
                  : "text-[#607585] hover:text-[#123249]"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              Chỉnh sửa
            </button>
          </div>

          {hasContent && (
            <span className="hidden sm:inline text-xs text-[#607585] tabular-nums whitespace-nowrap">
              {wordCount.toLocaleString("vi-VN")} từ · Khổ A4 chuẩn CV 5512
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Dừng tạo
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!hasContent}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-lg hover:bg-[#eef4f7] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                title="Sao chép toàn bộ nội dung giáo án"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#0c726a]" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#607585]" />
                    Sao chép
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={!hasContent}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-lg hover:bg-[#eef4f7] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                title="In hoặc lưu PDF"
              >
                <Printer className="w-3.5 h-3.5 text-[#607585]" />
                In / PDF
              </button>

              <button
                type="button"
                onClick={onSaveToLibrary}
                disabled={!hasContent}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer ${
                  isSaved
                    ? "text-[#0c726a] bg-[#e9f5f3] border-[#b7ddd8]"
                    : "text-[#123249] bg-white border-[#dce5ec] hover:bg-[#eef4f7]"
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    Đã lưu
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-3.5 h-3.5 text-[#607585]" />
                    Lưu lại
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportDocx}
                disabled={!hasContent || exporting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0c726a] rounded-lg hover:bg-[#095a54] transition-colors disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {exporting ? "Đang xuất..." : "Tải Word (.docx)"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Streaming Indicator Strip */}
      {isStreaming && (
        <div className="no-print px-4 py-2 bg-[#edf7f6] border-b border-[#cde5e2] flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#0c726a]">
            {statusMessage ||
              "Đang biên soạn Kế hoạch bài dạy chuẩn CV 5512 tích hợp NLS, ATM & NL AI..."}
          </span>
          <div className="w-28 h-1.5 bg-[#cde5e2] rounded-full overflow-hidden shrink-0">
            <div className="h-full w-1/2 bg-[#0c726a] rounded-full animate-pulse" />
          </div>
        </div>
      )}

      {/* Error Message */}
      {combinedError && (
        <div className="no-print m-4 p-3.5 bg-red-50 border border-red-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-red-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            <div>
              <p className="font-semibold text-red-900">Không thể hoàn tất yêu cầu</p>
              <p className="text-xs text-red-700 mt-0.5 leading-relaxed">{combinedError}</p>
            </div>
          </div>
          {error && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-900 bg-white border border-red-300 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Thử lại ngay
            </button>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 bg-[#f1f5f8] p-4 sm:p-6 overflow-y-auto">
        {!hasContent && !isStreaming ? (
          <div className="max-w-xl mx-auto my-8 bg-white border border-[#dce5ec] rounded-xl p-6 sm:p-8 text-center">
            <div className="w-11 h-11 rounded-lg bg-[#eef4f7] text-[#123249] flex items-center justify-center mx-auto mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-[#123249]">
              Bản xem trước Kế hoạch bài dạy (Chuẩn CV 5512)
            </h3>
            <p className="text-sm text-[#607585] mt-2 leading-relaxed">
              {emptySubtitle ||
                "Chọn bộ sách, khối lớp, bài học cùng các chỉ báo NLS, ATM & NL AI ở bảng bên trái rồi nhấn tạo để xem ngay bản giáo án khổ A4 và tải về file Word (.docx)."}
            </p>

            <div className="mt-6 pt-5 border-t border-[#e6edf2] grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs text-[#607585]">
              <div className="p-3 rounded-lg bg-[#f7fafc] border border-[#e6edf2]">
                <p className="font-semibold text-[#123249]">Chuẩn Phụ lục IV · CV 5512</p>
                <p className="mt-1">
                  Đủ 4 hoạt động (Mở đầu, Hình thành KT, Luyện tập, Vận dụng) với bảng 2 cột 4 bước.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#f7fafc] border border-[#e6edf2]">
                <p className="font-semibold text-[#123249]">Tích hợp NLS, ATM & NL AI</p>
                <p className="mt-1">
                  Gắn đúng mã TC1/TC2 (TT 02/2025), NL AI (QĐ 2422) và tình huống ATM thực tế.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#f7fafc] border border-[#e6edf2]">
                <p className="font-semibold text-[#123249]">Xuất Word (.docx) chuẩn NĐ 30</p>
                <p className="mt-1">
                  Tự động định dạng khổ A4, phông Times New Roman 13pt, bảng biểu căn chỉnh sẵn.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#f7fafc] border border-[#e6edf2]">
                <p className="font-semibold text-[#123249]">Chỉnh sửa trực tiếp & Lưu cục bộ</p>
                <p className="mt-1">
                  Sửa nhanh nội dung trước khi tải về; lưu thư viện trên trình duyệt, bảo mật dữ liệu.
                </p>
              </div>
            </div>

            {onLoadSample && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0c726a] bg-[#eaf5f3] border border-[#c5e2dd] rounded-lg hover:bg-[#dceee9] transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Xem thử giáo án mẫu (Tin học 6 · Bài 9: An toàn thông tin trên Internet)
                </button>
              </div>
            )}
          </div>
        ) : viewMode === "edit" ? (
          <div className="max-w-[820px] mx-auto bg-white border border-[#dce5ec] rounded-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#e6edf2]">
              <span className="text-xs font-semibold text-[#123249]">
                Chế độ chỉnh sửa nội dung (Markdown)
              </span>
              <span className="text-xs text-[#607585]">
                Thay đổi được cập nhật ngay khi chuyển về bản xem A4 hoặc tải Word
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => onContentChange(e.target.value)}
              rows={28}
              className="w-full font-mono text-xs sm:text-sm leading-relaxed text-[#123249] bg-[#f9fbfc] border border-[#dce5ec] rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-[#0c726a]/30 focus:border-[#0c726a] resize-y"
              aria-label="Nội dung giáo án dạng văn bản"
            />
          </div>
        ) : (
          <article className="print-only-sheet max-w-[820px] mx-auto bg-white border border-[#dce5ec] rounded-lg shadow-xs px-6 py-8 sm:px-12 sm:py-11 cv5512-paper">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {content}
            </ReactMarkdown>
          </article>
        )}
      </div>
    </section>
  );
};
