import React, { useMemo, useState } from "react";
import {
  BrainCircuit,
  ChevronDown,
  ChevronUp,
  Cpu,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AI_COMPETENCY_INDICATORS,
  AI_STRANDS,
  ATM_INDICATORS,
  NLS_DOMAINS,
  NLS_INDICATORS,
} from "../data/frameworks";
import { GradeLevel } from "../types/lesson";

interface IndicatorSelectorProps {
  grade: GradeLevel;
  selectedNlsCodes: string[];
  selectedAtmCodes: string[];
  selectedAiCodes: string[];
  onToggleNls: (code: string) => void;
  onToggleAtm: (code: string) => void;
  onToggleAi: (code: string) => void;
  onAiSuggest?: () => void;
  isSuggesting?: boolean;
  aiTip?: string | null;
}

export const IndicatorSelector: React.FC<IndicatorSelectorProps> = ({
  grade,
  selectedNlsCodes,
  selectedAtmCodes,
  selectedAiCodes,
  onToggleNls,
  onToggleAtm,
  onToggleAi,
  onAiSuggest,
  isSuggesting = false,
  aiTip,
}) => {
  const [expandedPanel, setExpandedPanel] = useState<
    "none" | "nls" | "atm" | "ai"
  >("none");
  const [domainFilter, setDomainFilter] = useState<number>(0);
  const [aiStrandFilter, setAiStrandFilter] = useState<number>(0);
  const [aiCategoryFilter, setAiCategoryFilter] = useState<
    "ALL" | "Cốt lõi" | "Mở rộng"
  >("ALL");

  const levelCode = grade <= 7 ? "TC1" : "TC2";

  const availableNls = useMemo(
    () =>
      NLS_INDICATORS.filter(
        (ind) =>
          ind.level === levelCode &&
          (domainFilter === 0 || ind.domainId === domainFilter)
      ),
    [levelCode, domainFilter]
  );

  const availableAi = useMemo(
    () =>
      AI_COMPETENCY_INDICATORS.filter(
        (ind) =>
          ind.grade === grade &&
          (aiStrandFilter === 0 || ind.strandId === aiStrandFilter) &&
          (aiCategoryFilter === "ALL" || ind.category === aiCategoryFilter)
      ),
    [grade, aiStrandFilter, aiCategoryFilter]
  );

  return (
    <div className="space-y-3">
      {/* Header row with AI Suggest button */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-[#123249]">
            Địa chỉ tích hợp NLS ({levelCode}), ATM & NL AI
          </span>
          <p className="text-[11px] text-[#607585] mt-0.5 tabular-nums">
            Đã chọn {selectedNlsCodes.length} NLS · {selectedAtmCodes.length} ATM ·{" "}
            {selectedAiCodes.length} NL AI (Lớp {grade})
          </p>
        </div>

        {onAiSuggest && (
          <button
            type="button"
            onClick={onAiSuggest}
            disabled={isSuggesting}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0c726a] bg-[#eaf5f3] border border-[#c5e2dd] rounded-lg hover:bg-[#dceee9] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isSuggesting ? "Đang gợi ý..." : "Gợi ý bằng AI"}
          </button>
        )}
      </div>

      {/* Selected summary lines */}
      {(selectedNlsCodes.length > 0 ||
        selectedAtmCodes.length > 0 ||
        selectedAiCodes.length > 0) && (
        <div className="p-3 rounded-lg bg-[#f7fafc] border border-[#e3ecf2] space-y-2 text-xs">
          {selectedNlsCodes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-[#0c726a] mr-1">NLS:</span>
              {selectedNlsCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleNls(code)}
                  title="Nhấn để bỏ chọn"
                  className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-[#c7dfdc] text-[#123249] hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
                >
                  {code} ×
                </button>
              ))}
            </div>
          )}
          {selectedAtmCodes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-amber-800 mr-1">ATM:</span>
              {selectedAtmCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleAtm(code)}
                  title="Nhấn để bỏ chọn"
                  className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-amber-200 text-[#123249] hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
                >
                  {code} ×
                </button>
              ))}
            </div>
          )}
          {selectedAiCodes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-blue-800 mr-1">NL AI:</span>
              {selectedAiCodes.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onToggleAi(code)}
                  title="Nhấn để bỏ chọn"
                  className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-white border border-blue-200 text-[#123249] hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
                >
                  {code} ×
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pedagogical Tip returned by AI */}
      {aiTip && (
        <div className="p-3 rounded-lg bg-[#f1f9f8] border border-[#cde5e2] text-xs text-[#123249] leading-relaxed">
          <span className="font-semibold text-[#0c726a]">Gợi ý sư phạm: </span>
          {aiTip}
        </div>
      )}

      {/* Three clean accordion toggles: NLS, ATM, and NL AI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() =>
            setExpandedPanel(expandedPanel === "nls" ? "none" : "nls")
          }
          className={`flex items-center justify-between gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            expandedPanel === "nls"
              ? "bg-[#eef7f6] border-[#0c726a] text-[#0c726a]"
              : "bg-white border-[#dce5ec] text-[#123249] hover:bg-[#f7fafc]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Cpu className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Mã NLS ({levelCode})</span>
          </span>
          {expandedPanel === "nls" ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setExpandedPanel(expandedPanel === "atm" ? "none" : "atm")
          }
          className={`flex items-center justify-between gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            expandedPanel === "atm"
              ? "bg-amber-50 border-amber-600 text-amber-900"
              : "bg-white border-[#dce5ec] text-[#123249] hover:bg-[#f7fafc]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Nội dung ATM</span>
          </span>
          {expandedPanel === "atm" ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() =>
            setExpandedPanel(expandedPanel === "ai" ? "none" : "ai")
          }
          className={`flex items-center justify-between gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            expandedPanel === "ai"
              ? "bg-blue-50 border-blue-700 text-blue-900"
              : "bg-white border-[#dce5ec] text-[#123249] hover:bg-[#f7fafc]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <BrainCircuit className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Chọn mã NL AI</span>
          </span>
          {expandedPanel === "ai" ? (
            <ChevronUp className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 shrink-0" />
          )}
        </button>
      </div>

      {/* Expanded NLS Picker */}
      {expandedPanel === "nls" && (
        <div className="border border-[#dce5ec] rounded-lg bg-white p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="nls-domain-filter"
              className="text-[11px] font-semibold text-[#607585]"
            >
              Lọc theo miền (Thông tư 02/2025):
            </label>
            <select
              id="nls-domain-filter"
              value={domainFilter}
              onChange={(e) => setDomainFilter(Number(e.target.value))}
              className="text-xs border border-[#dce5ec] rounded-md px-2 py-1 text-[#123249] bg-[#f8fbfd] focus:outline-none focus:border-[#0c726a]"
            >
              <option value={0}>Tất cả 6 miền</option>
              {NLS_DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  Miền {d.id}: {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-[#edf2f6] pr-1">
            {availableNls.map((item) => {
              const checked = selectedNlsCodes.includes(item.code);
              return (
                <label
                  key={item.code}
                  className="flex items-start gap-2.5 py-2 cursor-pointer hover:bg-[#f8fbfd] px-1.5 rounded"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleNls(item.code)}
                    className="mt-0.5 accent-[#0c726a] rounded cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#123249]">
                      <span className="font-mono text-[#0c726a]">
                        {item.code}
                      </span>
                      <span className="mx-1.5 text-[#9fb2c0]">·</span>
                      <span>{item.componentTitle}</span>
                    </div>
                    <p className="text-[11px] text-[#607585] mt-0.5 leading-snug">
                      {item.descriptor}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Expanded ATM Picker */}
      {expandedPanel === "atm" && (
        <div className="border border-[#dce5ec] rounded-lg bg-white p-3 max-h-60 overflow-y-auto divide-y divide-[#edf2f6]">
          {ATM_INDICATORS.map((item) => {
            const checked = selectedAtmCodes.includes(item.code);
            return (
              <label
                key={item.code}
                className="flex items-start gap-2.5 py-2 cursor-pointer hover:bg-[#f8fbfd] px-1.5 rounded"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleAtm(item.code)}
                  className="mt-0.5 accent-[#0c726a] rounded cursor-pointer"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#123249]">
                    <span className="font-mono text-amber-800">
                      {item.code}
                    </span>
                    <span className="mx-1.5 text-[#9fb2c0]">·</span>
                    <span>{item.groupName}</span>
                  </div>
                  <p className="text-[11px] text-[#607585] mt-0.5 leading-snug">
                    {item.descriptor}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {/* Expanded NL AI Picker (QĐ 2422/QĐ-BGDĐT filtered by current grade) */}
      {expandedPanel === "ai" && (
        <div className="border border-[#dce5ec] rounded-lg bg-white p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#607585]">
              Khung NL AI Lớp {grade} (QĐ 2422/QĐ-BGDĐT)
            </span>
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Lọc theo phân loại Cốt lõi hoặc Mở rộng"
                value={aiCategoryFilter}
                onChange={(e) =>
                  setAiCategoryFilter(
                    e.target.value as "ALL" | "Cốt lõi" | "Mở rộng"
                  )
                }
                className="text-xs border border-[#dce5ec] rounded-md px-2 py-1 text-[#123249] bg-[#f8fbfd] focus:outline-none focus:border-blue-700"
              >
                <option value="ALL">Cốt lõi & Mở rộng</option>
                <option value="Cốt lõi">Chỉ Cốt lõi</option>
                <option value="Mở rộng">Chỉ Mở rộng</option>
              </select>

              <select
                aria-label="Lọc theo mạch NL AI"
                value={aiStrandFilter}
                onChange={(e) => setAiStrandFilter(Number(e.target.value))}
                className="text-xs border border-[#dce5ec] rounded-md px-2 py-1 text-[#123249] bg-[#f8fbfd] focus:outline-none focus:border-blue-700 max-w-[175px]"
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

          <div className="max-h-64 overflow-y-auto divide-y divide-[#edf2f6] pr-1">
            {availableAi.map((item) => {
              const checked = selectedAiCodes.includes(item.code);
              return (
                <label
                  key={item.code}
                  className="flex items-start gap-2.5 py-2 cursor-pointer hover:bg-[#f8fbfd] px-1.5 rounded"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleAi(item.code)}
                    className="mt-0.5 accent-blue-700 rounded cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#123249] flex flex-wrap items-center gap-x-1.5">
                      <span className="font-mono text-blue-800">
                        {item.code}
                      </span>
                      <span className="text-[10px] font-medium text-[#607585]">
                        [{item.category}]
                      </span>
                      <span className="text-[#9fb2c0]">·</span>
                      <span>{item.title}</span>
                    </div>
                    <div className="text-[10px] text-[#607585] mt-0.5">
                      Mạch {item.strandCode} ({item.strandName}) · {item.subTopic}
                    </div>
                    <p className="text-[11px] text-[#607585] mt-0.5 leading-snug">
                      {item.descriptor}
                    </p>
                  </div>
                </label>
              );
            })}
            {availableAi.length === 0 && (
              <p className="py-4 text-center text-xs text-[#607585]">
                Không có chỉ báo NL AI nào khớp bộ lọc hiện tại cho Lớp {grade}.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
