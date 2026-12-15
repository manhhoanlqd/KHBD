/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { CreateLessonView } from "./components/CreateLessonView";
import { IntegrateLessonView } from "./components/IntegrateLessonView";
import { MatrixReferenceView } from "./components/MatrixReferenceView";
import { SavedLibraryView } from "./components/SavedLibraryView";
import { SAMPLE_GENERATED_LESSON } from "./data/sampleLesson";
import { ActiveTab, CurriculumLesson, SavedLessonPlan } from "./types/lesson";
import { exportLessonPlanToDocx } from "./utils/docxExport";

const STORAGE_KEY = "tro_ly_giao_an_tin_hoc_thcs_v1";

function loadSavedLessons(): SavedLessonPlan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("create");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [savedLessons, setSavedLessons] = useState<SavedLessonPlan[]>(() =>
    loadSavedLessons()
  );
  const [preselectedLesson, setPreselectedLesson] =
    useState<CurriculumLesson | null>(null);
  const [openedSavedLesson, setOpenedSavedLesson] =
    useState<SavedLessonPlan | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLessons));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedLessons]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleSaveLesson = (
    plan: Omit<SavedLessonPlan, "id" | "createdAt" | "updatedAt">
  ) => {
    const now = new Date().toISOString();
    const newEntry: SavedLessonPlan = {
      ...plan,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    setSavedLessons((prev) => [newEntry, ...prev]);
    showToast("Đã lưu giáo án vào thư viện cá nhân trên máy.");
  };

  const handleDeleteLesson = (id: string) => {
    setSavedLessons((prev) => prev.filter((item) => item.id !== id));
    showToast("Đã xóa giáo án khỏi thư viện.");
  };

  const handleSelectLessonFromMatrix = (lesson: CurriculumLesson) => {
    setPreselectedLesson(lesson);
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSavedLesson = (lesson: SavedLessonPlan) => {
    setOpenedSavedLesson(lesson);
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDownloadSampleDocx = async () => {
    if (downloadingTemplate) return;
    setDownloadingTemplate(true);
    try {
      await exportLessonPlanToDocx(
        SAMPLE_GENERATED_LESSON,
        "Mau_KHBD_CV5512_TinHoc6_Bai9_NLS_ATM_AI"
      );
      showToast("Đã tải về giáo án mẫu Word (.docx) chuẩn CV 5512.");
    } catch {
      showToast("Không thể tải tệp Word mẫu. Vui lòng thử lại.");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "create", label: "Soạn giáo án" },
    { id: "integrate", label: "Tích hợp NLS, ATM & AI" },
    { id: "matrix", label: "Khung NLS, ATM & AI" },
    {
      id: "library",
      label:
        savedLessons.length > 0
          ? `Giáo án đã lưu (${savedLessons.length})`
          : "Giáo án đã lưu",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#eef4f7] text-[#123249]">
      {/* Top Navigation Bar — Exact Deep Navy #123249 identity with strict 3-zone contract */}
      <header className="no-print bg-[#123249] text-white border-b border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("create")}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c0e4ec] rounded"
          >
            Trợ lý giáo án Tin học THCS
          </button>

          {/* Zone 2: 4 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "border-[#c0e4ec] text-white font-semibold"
                      : "border-transparent text-[#c0e4ec]/80 hover:text-white hover:border-[#c0e4ec]/40"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleDownloadSampleDocx()}
              disabled={downloadingTemplate}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0c726a] hover:bg-[#095a54] rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {downloadingTemplate ? "Đang tải..." : "Tải mẫu Word"}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden p-2 text-[#c0e4ec] hover:text-white rounded-lg cursor-pointer"
              aria-label="Mở trình đơn"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0e283b] px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? "bg-white/10 text-white font-semibold"
                    : "text-[#c0e4ec] hover:bg-white/5"
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                void handleDownloadSampleDocx();
              }}
              className="w-full mt-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#0c726a] hover:bg-[#095a54] rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Tải giáo án mẫu Word (.docx)
            </button>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-4">
        {/* Keep Create & Integrate mounted to preserve teacher drafts across tab switches */}
        <div className={activeTab === "create" ? "block" : "hidden"}>
          <CreateLessonView
            preselectedLesson={preselectedLesson}
            onConsumePreselected={() => setPreselectedLesson(null)}
            onSaveLesson={handleSaveLesson}
            externalLesson={openedSavedLesson}
            onConsumeExternalLesson={() => setOpenedSavedLesson(null)}
          />
        </div>

        <div className={activeTab === "integrate" ? "block" : "hidden"}>
          <IntegrateLessonView onSaveLesson={handleSaveLesson} />
        </div>

        {activeTab === "matrix" && (
          <MatrixReferenceView
            onSelectLessonToCreate={handleSelectLessonFromMatrix}
          />
        )}

        {activeTab === "library" && (
          <SavedLibraryView
            lessons={savedLessons}
            onOpenLesson={handleOpenSavedLesson}
            onDeleteLesson={handleDeleteLesson}
            onGoCreate={() => setActiveTab("create")}
          />
        )}
      </main>

      {/* Quiet Footer echoing privacy & attribution */}
      <footer className="no-print border-t border-[#d4e0e8] bg-white/70 mt-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#607585]">
          <div>
            Trợ lý giáo án Tin học THCS · Thầy Lương Mạnh Hoàn - THCS Lê Quý Đôn
          </div>
          <div>
            Không lưu địa chỉ IP, email, họ tên, mật khẩu hoặc nội dung giáo án trên máy chủ.
          </div>
        </div>
      </footer>

      {/* Clean Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-[#123249] text-white text-xs font-medium px-4 py-3 rounded-lg shadow-lg border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
