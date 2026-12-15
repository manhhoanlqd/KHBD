import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, FilePlus2, Sparkles } from "lucide-react";
import { TEXTBOOK_SERIES, THCS_CURRICULUM } from "../data/curriculum";
import {
  AI_COMPETENCY_INDICATORS,
  ATM_INDICATORS,
  NLS_INDICATORS,
} from "../data/frameworks";
import { SAMPLE_GENERATED_LESSON } from "../data/sampleLesson";
import {
  CurriculumLesson,
  GradeLevel,
  SavedLessonPlan,
  TextbookSeries,
} from "../types/lesson";
import { resolveApiUrl, streamLessonApi } from "../utils/sseClient";
import { DocumentPreviewPane } from "./DocumentPreviewPane";
import { IndicatorSelector } from "./IndicatorSelector";

interface CreateLessonViewProps {
  preselectedLesson: CurriculumLesson | null;
  onConsumePreselected: () => void;
  onSaveLesson: (plan: Omit<SavedLessonPlan, "id" | "createdAt" | "updatedAt">) => void;
  externalLesson?: SavedLessonPlan | null;
  onConsumeExternalLesson?: () => void;
}

export const CreateLessonView: React.FC<CreateLessonViewProps> = ({
  preselectedLesson,
  onConsumePreselected,
  onSaveLesson,
  externalLesson,
  onConsumeExternalLesson,
}) => {
  const [textbook, setTextbook] = useState<TextbookSeries>(
    "Kết nối tri thức với cuộc sống"
  );
  const [grade, setGrade] = useState<GradeLevel>(6);
  const [useCustomTitle, setUseCustomTitle] = useState(false);

  const lessonsForGrade = useMemo(
    () => THCS_CURRICULUM.filter((l) => l.grade === grade),
    [grade]
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>("g6-d9");
  const [customTitle, setCustomTitle] = useState("");
  const [customTopic, setCustomTopic] = useState("Chủ đề D: Đạo đức, pháp luật và văn hóa trong môi trường số");
  const [periods, setPeriods] = useState<number>(2);

  // Administrative metadata (collapsible)
  const [showAdminMeta, setShowAdminMeta] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [departmentName, setDepartmentName] = useState("Tổ Toán - Tin");
  const [teacherName, setTeacherName] = useState("");
  const [teachingDate, setTeachingDate] = useState("");

  // NLS, ATM & NL AI selections (default: Lớp 6 Bài 9 theo Phụ lục 6)
  const [selectedNlsCodes, setSelectedNlsCodes] = useState<string[]>([
    "4.1.TC1a",
    "4.2.TC1a",
    "4.3.TC1a",
    "2.5.TC1a",
  ]);
  const [selectedAtmCodes, setSelectedAtmCodes] = useState<string[]>([
    "ATM.2",
    "ATM.3",
    "ATM.4",
  ]);
  const [selectedAiCodes, setSelectedAiCodes] = useState<string[]>([
    "6.A3.3",
    "6.A3.4",
    "6.B2.1",
  ]);

  // Options
  const [includeWorksheet, setIncludeWorksheet] = useState(true);
  const [includeRubric, setIncludeRubric] = useState(true);
  const [includeAtmScenario, setIncludeAtmScenario] = useState(true);
  const [highlightTags, setHighlightTags] = useState(true);
  const [classroomContext, setClassroomContext] = useState("");

  // Output & streaming state
  const [generatedContent, setGeneratedContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [aiTip, setAiTip] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const currentLessonObj = useMemo(
    () => THCS_CURRICULUM.find((l) => l.id === selectedLessonId) || lessonsForGrade[0],
    [selectedLessonId, lessonsForGrade]
  );

  // Handle jump from Matrix tab
  useEffect(() => {
    if (!preselectedLesson) return;
    setGrade(preselectedLesson.grade);
    setUseCustomTitle(false);
    setSelectedLessonId(preselectedLesson.id);
    setPeriods(preselectedLesson.periods);
    setSelectedNlsCodes(preselectedLesson.defaultNlsCodes);
    setSelectedAtmCodes(preselectedLesson.defaultAtmCodes);
    setSelectedAiCodes(preselectedLesson.defaultAiCodes);
    setAiTip(null);
    onConsumePreselected();
  }, [preselectedLesson, onConsumePreselected]);

  // Abort any in-flight stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Handle opening a saved lesson from Library
  useEffect(() => {
    if (!externalLesson) return;
    setGrade(externalLesson.grade);
    setTextbook(externalLesson.textbook);
    setPeriods(externalLesson.periods || 2);
    setUseCustomTitle(true);
    setCustomTitle(externalLesson.title);
    setCustomTopic(externalLesson.topic || "");
    setSelectedNlsCodes(externalLesson.nlsCodes || []);
    setSelectedAtmCodes(externalLesson.atmCodes || []);
    setSelectedAiCodes(externalLesson.aiCodes || []);
    if (externalLesson.schoolName !== undefined) {
      setSchoolName(externalLesson.schoolName);
    }
    if (externalLesson.teacherName !== undefined) {
      setTeacherName(externalLesson.teacherName);
    }
    setGeneratedContent(externalLesson.content);
    setIsSaved(true);
    setError(null);
    setAiTip(null);
    onConsumeExternalLesson?.();
  }, [externalLesson, onConsumeExternalLesson]);

  const handleGradeChange = (newGrade: GradeLevel) => {
    setGrade(newGrade);
    const firstLesson = THCS_CURRICULUM.find((l) => l.grade === newGrade);
    if (firstLesson) {
      setSelectedLessonId(firstLesson.id);
      setPeriods(firstLesson.periods);
      setSelectedNlsCodes(firstLesson.defaultNlsCodes);
      setSelectedAtmCodes(firstLesson.defaultAtmCodes);
      setSelectedAiCodes(firstLesson.defaultAiCodes);
    }
    setAiTip(null);
  };

  const handleLessonSelect = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    const found = THCS_CURRICULUM.find((l) => l.id === lessonId);
    if (found) {
      setPeriods(found.periods);
      setSelectedNlsCodes(found.defaultNlsCodes);
      setSelectedAtmCodes(found.defaultAtmCodes);
      setSelectedAiCodes(found.defaultAiCodes);
      setAiTip(null);
    }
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

  const activeTitle = useCustomTitle
    ? customTitle.trim()
    : currentLessonObj
    ? `${currentLessonObj.lessonNumber}. ${currentLessonObj.title}`
    : "";

  const activeTopic = useCustomTitle
    ? customTopic.trim()
    : currentLessonObj
    ? `${currentLessonObj.topicCode}: ${currentLessonObj.topicName}`
    : "";

  const handleAiSuggest = async () => {
    if (!activeTitle) {
      setError("Vui lòng chọn bài học hoặc nhập tên bài dạy trước khi gợi ý chỉ báo.");
      return;
    }
    setIsSuggesting(true);
    setError(null);

    const levelCode = grade <= 7 ? "TC1" : "TC2";
    const validNls = NLS_INDICATORS.filter((i) => i.level === levelCode).map((i) => i.code);
    const validAtm = ATM_INDICATORS.map((i) => i.code);
    const validAi = AI_COMPETENCY_INDICATORS.filter((i) => i.grade === grade).map(
      (i) => i.code
    );

    try {
      const res = await fetch(resolveApiUrl("/api/lesson-plan/suggest-indicators"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          lessonTitle: activeTitle,
          textbook,
          availableNlsCodes: validNls,
          availableAtmCodes: validAtm,
          availableAiCodes: validAi,
        }),
      });
      const rawText = await res.text();
      let data: {
        error?: string;
        nlsCodes?: string[];
        atmCodes?: string[];
        aiCodes?: string[];
        pedagogicalTip?: string;
      } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        // Non-JSON response
      }
      if (!res.ok) {
        setError(data?.error || `Không thể gợi ý chỉ báo lúc này (HTTP ${res.status}).`);
        return;
      }
      if (Array.isArray(data.nlsCodes)) {
        const filteredNls = data.nlsCodes.filter((c: string) => validNls.includes(c));
        if (filteredNls.length > 0) setSelectedNlsCodes(filteredNls);
      }
      if (Array.isArray(data.atmCodes)) {
        const filteredAtm = data.atmCodes.filter((c: string) => validAtm.includes(c));
        if (filteredAtm.length > 0) setSelectedAtmCodes(filteredAtm);
      }
      if (Array.isArray(data.aiCodes)) {
        const filteredAi = data.aiCodes.filter((c: string) => validAi.includes(c));
        if (filteredAi.length > 0) setSelectedAiCodes(filteredAi);
      }
      if (typeof data.pedagogicalTip === "string") {
        setAiTip(data.pedagogicalTip);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi kết nối khi gợi ý chỉ báo.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const runGenerate = async () => {
    if (!activeTitle) {
      setError("Vui lòng nhập tên bài dạy trước khi tạo giáo án.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setGeneratedContent("");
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
      "/api/lesson-plan/generate",
      {
        textbook,
        grade,
        topic: activeTopic,
        lessonTitle: activeTitle,
        periods,
        ppct: !useCustomTitle ? currentLessonObj?.ppct : undefined,
        schoolName,
        departmentName,
        teacherName,
        teachingDate,
        nlsIndicators: nlsObjects,
        atmIndicators: atmObjects,
        aiIndicators: aiObjects,
        atmRequirement: !useCustomTitle ? currentLessonObj?.atmRequirement : undefined,
        includeWorksheet,
        includeRubric,
        includeAtmScenario,
        highlightTags,
        classroomContext,
      },
      {
        onChunk: (text) => {
          setStatusMessage(null);
          setGeneratedContent((prev) => prev + text);
        },
        onStatus: (msg) => {
          setStatusMessage(msg);
        },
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

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await runGenerate();
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleSave = () => {
    if (!generatedContent.trim()) return;
    onSaveLesson({
      title: activeTitle || `Giáo án Tin học ${grade}`,
      grade,
      textbook,
      topic: activeTopic,
      periods,
      mode: "created",
      nlsCodes: selectedNlsCodes,
      atmCodes: selectedAtmCodes,
      aiCodes: selectedAiCodes,
      content: generatedContent,
      schoolName: schoolName || undefined,
      teacherName: teacherName || undefined,
    });
    setIsSaved(true);
  };

  const handleLoadSample = () => {
    setGrade(6);
    setTextbook("Kết nối tri thức với cuộc sống");
    setUseCustomTitle(false);
    setSelectedLessonId("g6-d9");
    setPeriods(2);
    setSelectedNlsCodes(["4.1.TC1a", "4.2.TC1a", "4.3.TC1a", "2.5.TC1a"]);
    setSelectedAtmCodes(["ATM.2", "ATM.3", "ATM.4"]);
    setSelectedAiCodes(["6.A3.3", "6.A3.4", "6.B2.1"]);
    setGeneratedContent(SAMPLE_GENERATED_LESSON);
    setIsSaved(false);
    setError(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[430px_1fr] gap-6 items-start">
      {/* Left Configuration Form */}
      <form
        onSubmit={handleGenerate}
        className="no-print bg-white border border-[#dce5ec] rounded-xl p-5 space-y-5"
      >
        <div className="pb-3.5 border-b border-[#e6edf2]">
          <h2 className="text-base font-bold text-[#123249] flex items-center gap-2">
            <FilePlus2 className="w-4 h-4 text-[#0c726a]" />
            Thiết lập Kế hoạch bài dạy (CV 5512)
          </h2>
          <p className="text-xs text-[#607585] mt-1">
            Chọn thông tin bài dạy và các chỉ báo NLS, ATM, NL AI (QĐ 2422) để trợ lý soạn giáo án chuẩn.
          </p>
        </div>

        {/* Bộ sách giáo khoa */}
        <div>
          <label className="block text-xs font-semibold text-[#123249] mb-2">
            Bộ sách giáo khoa
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 bg-[#eef4f7] rounded-lg">
            {TEXTBOOK_SERIES.map((series) => {
              const shortLabel =
                series === "Kết nối tri thức với cuộc sống"
                  ? "Kết nối tri thức"
                  : series;
              const active = textbook === series;
              return (
                <button
                  key={series}
                  type="button"
                  onClick={() => setTextbook(series)}
                  className={`px-2.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    active
                      ? "bg-white text-[#123249] shadow-xs"
                      : "text-[#607585] hover:text-[#123249]"
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Khối lớp + Số tiết */}
        <div className="grid grid-cols-[1fr_110px] gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#123249] mb-2">
              Khối lớp (Tự động chọn bậc NLS)
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {([6, 7, 8, 9] as GradeLevel[]).map((g) => {
                const active = grade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeChange(g)}
                    className={`py-2 px-1 text-center rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#123249] text-white border-[#123249]"
                        : "bg-white text-[#123249] border-[#dce5ec] hover:bg-[#f4f8fa]"
                    }`}
                  >
                    <div>Lớp {g}</div>
                    <div
                      className={`text-[10px] font-mono font-normal ${
                        active ? "text-[#c0e4ec]" : "text-[#607585]"
                      }`}
                    >
                      {g <= 7 ? "TC1" : "TC2"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="periods-select"
              className="block text-xs font-semibold text-[#123249] mb-2"
            >
              Thời lượng
            </label>
            <select
              id="periods-select"
              value={periods}
              onChange={(e) => setPeriods(Number(e.target.value))}
              className="w-full h-[50px] px-2.5 text-xs font-semibold text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a] tabular-nums"
            >
              <option value={1}>1 tiết (45p)</option>
              <option value={2}>2 tiết (90p)</option>
              <option value={3}>3 tiết (135p)</option>
            </select>
          </div>
        </div>

        {/* Chọn bài học từ chương trình hoặc tự nhập */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="lesson-picker"
              className="text-xs font-semibold text-[#123249]"
            >
              Bài học (Chương trình GDPT 2018)
            </label>
            <button
              type="button"
              onClick={() => setUseCustomTitle((v) => !v)}
              className="text-xs font-medium text-[#0c726a] hover:underline cursor-pointer"
            >
              {useCustomTitle ? "Chọn từ danh mục SGK" : "Nhập tên bài tùy chỉnh"}
            </button>
          </div>

          {!useCustomTitle ? (
            <>
              <select
                id="lesson-picker"
                value={selectedLessonId}
                onChange={(e) => handleLessonSelect(e.target.value)}
                className="w-full px-3 py-2.5 text-sm text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a]"
              >
                {lessonsForGrade.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.topicCode} · {lesson.lessonNumber}: {lesson.title}
                  </option>
                ))}
              </select>
              {currentLessonObj && (
                <div className="space-y-1.5">
                  <p className="text-xs text-[#607585] leading-relaxed flex items-start gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0c726a]" />
                    <span>
                      {currentLessonObj.ppct && (
                        <strong className="text-[#123249] font-medium">
                          PPCT tiết {currentLessonObj.ppct} ·{" "}
                        </strong>
                      )}
                      {currentLessonObj.keyFocus}
                    </span>
                  </p>
                  {currentLessonObj.atmRequirement && (
                    <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 text-[11px] text-[#123249] leading-relaxed">
                      <span className="font-semibold text-amber-900">
                        Yêu cầu ATM toàn diện (Bảng 7.1):{" "}
                      </span>
                      {currentLessonObj.atmRequirement}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2.5">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Ví dụ: Bài 8. Sử dụng công cụ trực quan giải quyết bài toán"
                className="w-full px-3 py-2 text-sm text-[#123249] bg-white border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a]"
              />
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Chủ đề (ví dụ: Chủ đề E: Ứng dụng tin học)"
                className="w-full px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a]"
              />
            </div>
          )}
        </div>

        {/* Indicator Selector */}
        <div className="pt-3 border-t border-[#e6edf2]">
          <IndicatorSelector
            grade={grade}
            selectedNlsCodes={selectedNlsCodes}
            selectedAtmCodes={selectedAtmCodes}
            selectedAiCodes={selectedAiCodes}
            onToggleNls={toggleNlsCode}
            onToggleAtm={toggleAtmCode}
            onToggleAi={toggleAiCode}
            onAiSuggest={handleAiSuggest}
            isSuggesting={isSuggesting}
            aiTip={aiTip}
          />
        </div>

        {/* Tùy chọn thành phần giáo án */}
        <div className="pt-3 border-t border-[#e6edf2] space-y-2">
          <span className="block text-xs font-semibold text-[#123249]">
            Thành phần kèm theo trong giáo án
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#123249]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={highlightTags}
                onChange={(e) => setHighlightTags(e.target.checked)}
                className="accent-[#0c726a] rounded cursor-pointer"
              />
              <span>Đánh dấu [NLS] / [ATM] / [NL AI]</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAtmScenario}
                onChange={(e) => setIncludeAtmScenario(e.target.checked)}
                className="accent-[#0c726a] rounded cursor-pointer"
              />
              <span>Tình huống An toàn mạng thực tế</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeWorksheet}
                onChange={(e) => setIncludeWorksheet(e.target.checked)}
                className="accent-[#0c726a] rounded cursor-pointer"
              />
              <span>Kèm Phiếu học tập (Phụ lục)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeRubric}
                onChange={(e) => setIncludeRubric(e.target.checked)}
                className="accent-[#0c726a] rounded cursor-pointer"
              />
              <span>Kèm Rubric đánh giá NLS/ATM/AI</span>
            </label>
          </div>
        </div>

        {/* Thông tin hành chính (Thu gọn) */}
        <div className="pt-3 border-t border-[#e6edf2]">
          <button
            type="button"
            onClick={() => setShowAdminMeta((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#607585] hover:text-[#123249] cursor-pointer"
          >
            <span>Thông tin tiêu đề trường, tổ & giáo viên (tùy chọn)</span>
            {showAdminMeta ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showAdminMeta && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Tên trường THCS..."
                className="px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
              />
              <input
                type="text"
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                placeholder="Tổ chuyên môn..."
                className="px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
              />
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                placeholder="Họ và tên giáo viên..."
                className="px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
              />
              <input
                type="text"
                value={teachingDate}
                onChange={(e) => setTeachingDate(e.target.value)}
                placeholder="Ngày dạy (VD: 15/10/2026)"
                className="px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:border-[#0c726a]"
              />
            </div>
          )}
        </div>

        {/* Ghi chú bối cảnh lớp học */}
        <div>
          <label
            htmlFor="classroom-context"
            className="block text-xs font-semibold text-[#123249] mb-1.5"
          >
            Yêu cầu riêng / Đặc thù lớp học (tùy chọn)
          </label>
          <textarea
            id="classroom-context"
            rows={2}
            value={classroomContext}
            onChange={(e) => setClassroomContext(e.target.value)}
            placeholder="Ví dụ: Lớp có phòng máy 2 HS/máy, ưu tiên ví dụ gần gũi học sinh miền núi, tăng cường câu hỏi trắc nghiệm..."
            className="w-full px-3 py-2 text-xs text-[#123249] bg-[#f8fbfd] border border-[#dce5ec] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0c726a]/25 focus:border-[#0c726a] resize-none"
          />
        </div>

        {/* Primary CTA */}
        <button
          type="submit"
          disabled={isStreaming}
          className="w-full py-3 px-4 bg-[#0c726a] hover:bg-[#095a54] text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          {isStreaming ? "Đang soạn Kế hoạch bài dạy..." : "Tạo Kế hoạch bài dạy (CV 5512)"}
        </button>
      </form>

      {/* Right Official A4 Preview & Word Export Pane */}
      <DocumentPreviewPane
        content={generatedContent}
        onContentChange={(val) => {
          setGeneratedContent(val);
          setIsSaved(false);
        }}
        title={`KHBD_TinHoc${grade}_${activeTitle}`}
        isStreaming={isStreaming}
        statusMessage={statusMessage}
        onStopStreaming={handleStop}
        error={error}
        onRetry={() => void runGenerate()}
        onSaveToLibrary={handleSave}
        isSaved={isSaved}
        onLoadSample={handleLoadSample}
      />
    </div>
  );
};
