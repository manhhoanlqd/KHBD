import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Cpu,
  Search,
  ShieldCheck,
} from "lucide-react";
import { THCS_CURRICULUM } from "../data/curriculum";
import {
  AI_COMPETENCY_INDICATORS,
  AI_STRANDS,
  ATM_INDICATORS,
  NLS_DOMAINS,
  NLS_INDICATORS,
} from "../data/frameworks";
import { CurriculumLesson, GradeLevel } from "../types/lesson";

interface MatrixReferenceViewProps {
  onSelectLessonToCreate: (lesson: CurriculumLesson) => void;
}

export const MatrixReferenceView: React.FC<MatrixReferenceViewProps> = ({
  onSelectLessonToCreate,
}) => {
  const [subTab, setSubTab] = useState<"matrix" | "nls" | "ai" | "atm">("matrix");
  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<GradeLevel | 0>(0);
  const [nlsLevelFilter, setNlsLevelFilter] = useState<"ALL" | "TC1" | "TC2">("ALL");
  const [nlsDomainFilter, setNlsDomainFilter] = useState<number>(0);

  // Filters for QĐ 2422 NL AI tab
  const [aiGradeFilter, setAiGradeFilter] = useState<GradeLevel | 0>(0);
  const [aiStrandFilter, setAiStrandFilter] = useState<number>(0);
  const [aiCategoryFilter, setAiCategoryFilter] = useState<
    "ALL" | "Cốt lõi" | "Mở rộng"
  >("ALL");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCurriculum = useMemo(() => {
    return THCS_CURRICULUM.filter((lesson) => {
      if (gradeFilter !== 0 && lesson.grade !== gradeFilter) return false;
      if (!normalizedQuery) return true;
      return (
        lesson.title.toLowerCase().includes(normalizedQuery) ||
        lesson.lessonNumber.toLowerCase().includes(normalizedQuery) ||
        lesson.topicName.toLowerCase().includes(normalizedQuery) ||
        lesson.keyFocus.toLowerCase().includes(normalizedQuery) ||
        lesson.defaultNlsCodes.some((c) => c.toLowerCase().includes(normalizedQuery)) ||
        lesson.defaultAtmCodes.some((c) => c.toLowerCase().includes(normalizedQuery)) ||
        lesson.defaultAiCodes.some((c) => c.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [gradeFilter, normalizedQuery]);

  const filteredNls = useMemo(() => {
    return NLS_INDICATORS.filter((item) => {
      if (nlsLevelFilter !== "ALL" && item.level !== nlsLevelFilter) return false;
      if (nlsDomainFilter !== 0 && item.domainId !== nlsDomainFilter) return false;
      if (!normalizedQuery) return true;
      return (
        item.code.toLowerCase().includes(normalizedQuery) ||
        item.componentTitle.toLowerCase().includes(normalizedQuery) ||
        item.descriptor.toLowerCase().includes(normalizedQuery) ||
        item.domainName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [nlsLevelFilter, nlsDomainFilter, normalizedQuery]);

  const filteredAi = useMemo(() => {
    return AI_COMPETENCY_INDICATORS.filter((item) => {
      if (aiGradeFilter !== 0 && item.grade !== aiGradeFilter) return false;
      if (aiStrandFilter !== 0 && item.strandId !== aiStrandFilter) return false;
      if (aiCategoryFilter !== "ALL" && item.category !== aiCategoryFilter)
        return false;
      if (!normalizedQuery) return true;
      return (
        item.code.toLowerCase().includes(normalizedQuery) ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subTopic.toLowerCase().includes(normalizedQuery) ||
        item.strandName.toLowerCase().includes(normalizedQuery) ||
        item.descriptor.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [aiGradeFilter, aiStrandFilter, aiCategoryFilter, normalizedQuery]);

  const filteredAtm = useMemo(() => {
    return ATM_INDICATORS.filter((item) => {
      if (!normalizedQuery) return true;
      return (
        item.code.toLowerCase().includes(normalizedQuery) ||
        item.groupName.toLowerCase().includes(normalizedQuery) ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.descriptor.toLowerCase().includes(normalizedQuery) ||
        item.sampleScenario.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [normalizedQuery]);

  return (
    <div className="space-y-5">
      {/* Sub-navigation & Search Bar */}
      <div className="bg-white border border-[#dce5ec] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#eef4f7] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSubTab("matrix")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === "matrix"
                ? "bg-white text-[#123249] shadow-xs"
                : "text-[#607585] hover:text-[#123249]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ma trận bài học ({THCS_CURRICULUM.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("ai")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === "ai"
                ? "bg-white text-[#123249] shadow-xs"
                : "text-[#607585] hover:text-[#123249]"
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            Khung NL AI · QĐ 2422 ({AI_COMPETENCY_INDICATORS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("nls")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === "nls"
                ? "bg-white text-[#123249] shadow-xs"
                : "text-[#607585] hover:text-[#123249]"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Khung NLS · TT 02 ({NLS_INDICATORS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("atm")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === "atm"
                ? "bg-white text-[#123249] shadow-xs"
                : "text-[#607585] hover:text-[#123249]"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Khung ATM ({ATM_INDICATORS.length})
          </button>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#607585] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên bài, mã NLS, ATM hoặc NL AI (VD: 6.A3.3)..."
            className="w-full pl-9 pr-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a]"
          />
        </div>
      </div>

      {/* TAB 1: MA TRẬN ĐỊA CHỈ TÍCH HỢP THEO BÀI HỌC (PHỤ LỤC 6) */}
      {subTab === "matrix" && (
        <div className="bg-white border border-[#dce5ec] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e6edf2] flex flex-wrap items-center justify-between gap-3 bg-[#f7fafc]">
            <div>
              <h3 className="text-sm font-bold text-[#123249]">
                Ma trận tích hợp NLS · NL AI (QĐ 2422) · ATM theo Phụ lục 6 (Lớp 6–9)
              </h3>
              <p className="text-xs text-[#607585] mt-0.5">
                Nhấn "Soạn bài này" để mở ngay trình tạo giáo án CV 5512 với đầy đủ mã NLS, NL AI và yêu cầu ATM đã nạp sẵn.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#e8f0f5] rounded-lg">
              {([0, 6, 7, 8, 9] as Array<GradeLevel | 0>).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    gradeFilter === g
                      ? "bg-white text-[#123249] shadow-xs"
                      : "text-[#607585] hover:text-[#123249]"
                  }`}
                >
                  {g === 0 ? "Tất cả" : `Lớp ${g}`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#dce5ec] text-xs font-semibold text-[#607585] bg-[#fafcfd]">
                  <th className="py-3 px-4 w-24">Lớp / PPCT</th>
                  <th className="py-3 px-4">Bài học & Trọng tâm</th>
                  <th className="py-3 px-4 w-44">Mã NL AI (QĐ 2422)</th>
                  <th className="py-3 px-4 w-44">Mã NLS</th>
                  <th className="py-3 px-4 w-32">Mã ATM</th>
                  <th className="py-3 px-4 w-36 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f6] text-xs">
                {filteredCurriculum.map((lesson) => (
                  <tr key={lesson.id} className="hover:bg-[#f8fbfd] transition-colors">
                    <td className="py-3.5 px-4 align-top font-semibold text-[#123249] tabular-nums whitespace-nowrap">
                      Lớp {lesson.grade}
                      <div className="text-[11px] font-mono font-normal text-[#607585]">
                        {lesson.grade <= 7 ? "TC1" : "TC2"} · {lesson.periods} tiết
                      </div>
                      {lesson.ppct && (
                        <div className="text-[10px] font-mono font-normal text-[#607585] mt-0.5">
                          PPCT: {lesson.ppct}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="text-[11px] text-[#607585]">
                        {lesson.topicCode} · {lesson.topicName}
                      </div>
                      <div className="text-sm font-semibold text-[#123249] mt-0.5">
                        {lesson.lessonNumber}. {lesson.title}
                      </div>
                      <p className="text-xs text-[#607585] mt-1 leading-relaxed">
                        {lesson.keyFocus}
                      </p>
                      {lesson.atmRequirement && (
                        <p className="text-[11px] text-amber-900 mt-1.5 leading-snug bg-amber-50/70 border border-amber-200/70 rounded px-2 py-1">
                          <span className="font-semibold">ATM Bảng 7.1: </span>
                          {lesson.atmRequirement}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-[11px] text-blue-800 font-medium">
                      {lesson.defaultAiCodes.length > 0
                        ? lesson.defaultAiCodes.join(" · ")
                        : <span className="text-[#9fb2c0] font-sans">—</span>}
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-[11px] text-[#0c726a] font-medium">
                      {lesson.defaultNlsCodes.join(" · ")}
                    </td>
                    <td className="py-3.5 px-4 align-top font-mono text-[11px] text-amber-800 font-medium">
                      {lesson.defaultAtmCodes.join(" · ")}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onSelectLessonToCreate(lesson)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0c726a] bg-[#eaf5f3] border border-[#c5e2dd] rounded-lg hover:bg-[#0c726a] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Soạn bài này
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredCurriculum.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#607585]">
                      Không tìm thấy bài học phù hợp với từ khóa "{searchQuery}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: KHUNG NĂNG LỰC TRÍ TUỆ NHÂN TẠO (QĐ 2422/QĐ-BGDĐT) */}
      {subTab === "ai" && (
        <div className="bg-white border border-[#dce5ec] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e6edf2] flex flex-wrap items-center justify-between gap-3 bg-[#f7fafc]">
            <div>
              <h3 className="text-sm font-bold text-[#123249]">
                Khung Năng lực Trí tuệ nhân tạo THCS (Quyết định 2422/QĐ-BGDĐT)
              </h3>
              <p className="text-xs text-[#607585] mt-0.5">
                Đầy đủ {AI_COMPETENCY_INDICATORS.length} yêu cầu cần đạt (Cốt lõi & Mở rộng) cho Lớp 6–9 theo 4 mạch nội dung A, B, C, D.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#e8f0f5] rounded-lg">
                {([0, 6, 7, 8, 9] as Array<GradeLevel | 0>).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setAiGradeFilter(g)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      aiGradeFilter === g
                        ? "bg-white text-[#123249] shadow-xs"
                        : "text-[#607585] hover:text-[#123249]"
                    }`}
                  >
                    {g === 0 ? "Tất cả" : `L${g}`}
                  </button>
                ))}
              </div>

              <select
                value={aiCategoryFilter}
                onChange={(e) =>
                  setAiCategoryFilter(
                    e.target.value as "ALL" | "Cốt lõi" | "Mở rộng"
                  )
                }
                className="px-2.5 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:border-blue-700"
              >
                <option value="ALL">Cốt lõi & Mở rộng</option>
                <option value="Cốt lõi">Cốt lõi</option>
                <option value="Mở rộng">Mở rộng</option>
              </select>

              <select
                value={aiStrandFilter}
                onChange={(e) => setAiStrandFilter(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:border-blue-700"
              >
                <option value={0}>Tất cả 4 mạch (A–D)</option>
                {AI_STRANDS.map((s) => (
                  <option key={s.id} value={s.id}>
                    Mạch {s.code}: {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#dce5ec] text-xs font-semibold text-[#607585] bg-[#fafcfd]">
                  <th className="py-3 px-4 w-28">Mã YCCĐ</th>
                  <th className="py-3 px-4 w-28">Lớp / Loại</th>
                  <th className="py-3 px-4 w-64">Mạch & Chủ đề con</th>
                  <th className="py-3 px-4">Yêu cầu cần đạt (Nguyên văn QĐ 2422)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f6] text-xs">
                {filteredAi.map((item) => (
                  <tr key={item.code} className="hover:bg-[#f8fbfd]">
                    <td className="py-3 px-4 align-top font-mono font-semibold text-blue-800 whitespace-nowrap">
                      {item.code}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-semibold text-[#123249]">
                        Lớp {item.grade}
                      </div>
                      <div
                        className={`text-[11px] font-medium ${
                          item.category === "Cốt lõi"
                            ? "text-[#0c726a]"
                            : "text-[#607585]"
                        }`}
                      >
                        {item.category}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="text-[11px] text-[#607585]">
                        Mạch {item.strandCode} · {item.strandName}
                      </div>
                      <div className="font-semibold text-[#123249] mt-0.5">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#607585] mt-0.5">
                        {item.subTopic}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-[#123249] leading-relaxed">
                      {item.descriptor}
                    </td>
                  </tr>
                ))}
                {filteredAi.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-[#607585]">
                      Không tìm thấy chỉ báo NL AI phù hợp với bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: KHUNG NĂNG LỰC SỐ (TT 02/2025) */}
      {subTab === "nls" && (
        <div className="bg-white border border-[#dce5ec] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#e6edf2] flex flex-wrap items-center justify-between gap-3 bg-[#f7fafc]">
            <div>
              <h3 className="text-sm font-bold text-[#123249]">
                Khung Năng lực số THCS (Thông tư 02/2025/TT-BGDĐT & CV 3456/BGDĐT-GDPT)
              </h3>
              <p className="text-xs text-[#607585] mt-0.5">
                Bậc TC1 áp dụng cho Lớp 6–7 · Bậc TC2 áp dụng cho Lớp 8–9 · Gồm 6 miền năng lực cốt lõi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 p-1 bg-[#e8f0f5] rounded-lg">
                {(["ALL", "TC1", "TC2"] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setNlsLevelFilter(lvl)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      nlsLevelFilter === lvl
                        ? "bg-white text-[#123249] shadow-xs"
                        : "text-[#607585] hover:text-[#123249]"
                    }`}
                  >
                    {lvl === "ALL" ? "Tất cả bậc" : lvl === "TC1" ? "TC1 (L6-7)" : "TC2 (L8-9)"}
                  </button>
                ))}
              </div>

              <select
                value={nlsDomainFilter}
                onChange={(e) => setNlsDomainFilter(Number(e.target.value))}
                className="px-2.5 py-1.5 text-xs font-medium text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
              >
                <option value={0}>Tất cả 6 miền</option>
                {NLS_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    Miền {d.id}: {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#dce5ec] text-xs font-semibold text-[#607585] bg-[#fafcfd]">
                  <th className="py-3 px-4 w-28">Mã chỉ báo</th>
                  <th className="py-3 px-4 w-28">Bậc THCS</th>
                  <th className="py-3 px-4 w-64">Miền & Năng lực thành phần</th>
                  <th className="py-3 px-4">Yêu cầu cần đạt / Mô tả hành vi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf2f6] text-xs">
                {filteredNls.map((item) => (
                  <tr key={item.code} className="hover:bg-[#f8fbfd]">
                    <td className="py-3 px-4 align-top font-mono font-semibold text-[#0c726a]">
                      {item.code}
                    </td>
                    <td className="py-3 px-4 align-top text-[#607585] whitespace-nowrap">
                      {item.level === "TC1" ? "TC1 · Lớp 6–7" : "TC2 · Lớp 8–9"}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="text-[11px] text-[#607585]">
                        Miền {item.domainId} · {item.domainName}
                      </div>
                      <div className="font-semibold text-[#123249] mt-0.5">
                        {item.componentCode}. {item.componentTitle}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-[#123249] leading-relaxed">
                      {item.descriptor}
                    </td>
                  </tr>
                ))}
                {filteredNls.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-[#607585]">
                      Không tìm thấy chỉ báo NLS phù hợp với bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: KHUNG AN TOÀN MẠNG (ATM) */}
      {subTab === "atm" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAtm.map((item) => (
            <div
              key={item.code}
              className="bg-white border border-[#dce5ec] rounded-xl p-5 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#607585]">
                  <span className="font-mono font-semibold text-amber-800">
                    {item.code} · {item.groupName}
                  </span>
                  <span className="text-[11px]">{item.legalBasis}</span>
                </div>
                <h4 className="text-sm font-bold text-[#123249] mt-1.5">
                  {item.title}
                </h4>
                <p className="text-xs text-[#123249] mt-2 leading-relaxed">
                  {item.descriptor}
                </p>
              </div>

              <div className="pt-3 border-t border-[#edf2f6] text-xs text-[#607585]">
                <span className="font-semibold text-[#123249]">Tình huống gợi ý trên lớp: </span>
                {item.sampleScenario}
              </div>
            </div>
          ))}
          {filteredAtm.length === 0 && (
            <div className="md:col-span-2 bg-white border border-[#dce5ec] rounded-xl py-10 px-4 text-center text-sm text-[#607585]">
              Không tìm thấy nội dung An toàn mạng phù hợp với từ khóa "{searchQuery}".
            </div>
          )}
        </div>
      )}
    </div>
  );
};
