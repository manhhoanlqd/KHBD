import React, { useMemo, useState } from "react";
import { Download, FolderOpen, Search, Trash2, FileText } from "lucide-react";
import { GradeLevel, SavedLessonPlan } from "../types/lesson";
import { exportLessonPlanToDocx } from "../utils/docxExport";

interface SavedLibraryViewProps {
  lessons: SavedLessonPlan[];
  onOpenLesson: (lesson: SavedLessonPlan) => void;
  onDeleteLesson: (id: string) => void;
  onGoCreate: () => void;
}

export const SavedLibraryView: React.FC<SavedLibraryViewProps> = ({
  lessons,
  onOpenLesson,
  onDeleteLesson,
  onGoCreate,
}) => {
  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState<GradeLevel | 0>(0);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lessons.filter((l) => {
      if (gradeFilter !== 0 && l.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.textbook.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q)
      );
    });
  }, [lessons, search, gradeFilter]);

  const handleDownload = async (lesson: SavedLessonPlan) => {
    setExportingId(lesson.id);
    setExportError(null);
    try {
      await exportLessonPlanToDocx(
        lesson.content,
        `KHBD_TinHoc${lesson.grade}_${lesson.title}`
      );
    } catch {
      setExportError("Không thể xuất tệp Word (.docx). Vui lòng thử lại.");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className="bg-white border border-[#dce5ec] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#123249]">
            Giáo án đã lưu trên máy ({lessons.length})
          </h2>
          <p className="text-xs text-[#607585] mt-0.5">
            Dữ liệu chỉ lưu cục bộ trong trình duyệt cá nhân của bạn; ứng dụng không lưu nội dung giáo án trên máy chủ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-[#eef4f7] rounded-lg">
            {([0, 6, 7, 8, 9] as Array<GradeLevel | 0>).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  gradeFilter === g
                    ? "bg-white text-[#123249] shadow-xs"
                    : "text-[#607585] hover:text-[#123249]"
                }`}
              >
                {g === 0 ? "Tất cả" : `L${g}`}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#607585] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên giáo án..."
              className="w-full pl-9 pr-3 py-1.5 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
            />
          </div>
        </div>
      </div>

      {exportError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800 font-medium">
          {exportError}
        </div>
      )}

      {/* Empty State or List */}
      {lessons.length === 0 ? (
        <div className="bg-white border border-[#dce5ec] rounded-xl p-10 text-center max-w-xl mx-auto">
          <div className="w-11 h-11 rounded-lg bg-[#eef4f7] text-[#123249] flex items-center justify-center mx-auto mb-3.5">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#123249]">
            Chưa có giáo án nào được lưu
          </h3>
          <p className="text-sm text-[#607585] mt-1.5 leading-relaxed">
            Sau khi tạo hoặc tích hợp giáo án, nhấn nút "Lưu lại" trên thanh công cụ để lưu nhanh vào thư viện cá nhân và tải về Word bất kỳ lúc nào.
          </p>
          <button
            type="button"
            onClick={onGoCreate}
            className="mt-5 px-4 py-2.5 text-xs font-semibold text-white bg-[#0c726a] hover:bg-[#095a54] rounded-lg transition-colors cursor-pointer"
          >
            Bắt đầu soạn giáo án mới
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#dce5ec] rounded-xl p-8 text-center text-sm text-[#607585]">
          Không có giáo án nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="bg-white border border-[#dce5ec] rounded-xl divide-y divide-[#edf2f6]">
          {filtered.map((lesson) => {
            const dateStr = new Date(lesson.updatedAt).toLocaleString("vi-VN", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <div
                key={lesson.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#f9fbfc] transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#607585] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                    <span className="font-semibold text-[#123249]">
                      Tin học {lesson.grade} ({lesson.grade <= 7 ? "TC1" : "TC2"})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.textbook}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {lesson.mode === "integrated" ? "Tích hợp từ bản gốc" : "Soạn mới CV 5512"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dateStr}</span>
                  </div>

                  <h3 className="text-sm font-bold text-[#123249] mt-1 truncate">
                    {lesson.title}
                  </h3>

                  {(lesson.nlsCodes.length > 0 ||
                    lesson.atmCodes.length > 0 ||
                    (lesson.aiCodes && lesson.aiCodes.length > 0)) && (
                    <div className="text-[11px] font-mono text-[#607585] mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                      {lesson.nlsCodes.length > 0 && (
                        <span className="text-[#0c726a]">
                          NLS: {lesson.nlsCodes.join(", ")}
                        </span>
                      )}
                      {lesson.atmCodes.length > 0 && (
                        <span className="text-amber-800">
                          ATM: {lesson.atmCodes.join(", ")}
                        </span>
                      )}
                      {lesson.aiCodes && lesson.aiCodes.length > 0 && (
                        <span className="text-blue-800">
                          NL AI: {lesson.aiCodes.join(", ")}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#123249] bg-white border border-[#dce5ec] rounded-lg hover:bg-[#eef4f7] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-[#0c726a]" />
                    Mở xem / sửa
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleDownload(lesson)}
                    disabled={exportingId === lesson.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0c726a] rounded-lg hover:bg-[#095a54] transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {exportingId === lesson.id ? "Đang xuất..." : "Tải Word"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteLesson(lesson.id)}
                    className="p-2 text-[#607585] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Xóa giáo án này"
                    aria-label="Xóa giáo án"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
