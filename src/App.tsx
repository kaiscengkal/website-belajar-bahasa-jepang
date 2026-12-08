import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Home,
  Languages,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceTab } from './types/app';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { CurriculumView } from './components/CurriculumView';
import { KanaModuleView } from './components/KanaModuleView';
import { VocabularyFlashcardView } from './components/VocabularyFlashcardView';
import { KanjiModuleView } from './components/KanjiModuleView';
import { GrammarView } from './components/GrammarView';
import { PracticeJlptView } from './components/PracticeJlptView';
import { SkillsView } from './components/SkillsView';
import { AiSenseiView } from './components/AiSenseiView';
import { AdminDashboardView } from './components/AdminDashboardView';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'curriculum', label: 'Kurikulum L0–N1', icon: BookOpen },
  { id: 'kana', label: 'Hiragana & Katakana', icon: Type },
  { id: 'vocabulary', label: 'Kosakata & Flashcard', icon: Layers },
  { id: 'kanji', label: 'Modul Kanji', icon: Languages },
  { id: 'grammar', label: 'Tata Bahasa (Bunpou)', icon: FileText },
  { id: 'practice', label: 'Latihan & JLPT', icon: GraduationCap },
  { id: 'skills', label: 'Listening & Skills', icon: Headphones },
  { id: 'sensei', label: 'AI Japanese Sensei', icon: Sparkles },
  { id: 'admin', label: 'Panel Admin', icon: Shield, adminOnly: true },
];

function NihongoMasterShell() {
  const { firebaseUser, profile, isAdmin, loading, logout } = useAuth();
  const [surface, setSurface] = useState<'landing' | 'workspace'>('landing');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [pendingLessonSlug, setPendingLessonSlug] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigateWorkspace = (tab: WorkspaceTab, lessonSlug?: string) => {
    setActiveTab(tab);
    if (lessonSlug) {
      setPendingLessonSlug(lessonSlug);
    }
    setSurface('workspace');
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (surface === 'landing') {
    return (
      <>
        <LandingPage
          isAuthenticated={Boolean(firebaseUser)}
          onStartLearning={() => navigateWorkspace('dashboard')}
          onExploreCurriculum={() => navigateWorkspace('curriculum')}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={() => navigateWorkspace('dashboard')}
        />
      </>
    );
  }

  const visibleNavItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171A21] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E5E5E0] z-30">
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#EFEFE9]">
          <button
            type="button"
            onClick={() => setSurface('landing')}
            className="text-base font-bold tracking-tight text-[#171A21] whitespace-nowrap cursor-pointer"
          >
            NIHONGO MASTER
          </button>
          <span className="font-jp text-xs text-[#C82333] font-semibold">日本語</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateWorkspace(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#1F2D45] text-white'
                    : 'text-[#5A606D] hover:bg-[#F3F3EF] hover:text-[#171A21]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#EFEFE9] space-y-3">
          {loading ? (
            <div className="h-10 rounded-lg bg-[#F3F3EF] animate-pulse" />
          ) : firebaseUser && profile ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-[#E5E5E0]"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#1F2D45] text-white text-xs font-bold flex items-center justify-center">
                    {profile.fullName.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#171A21] truncate">
                    {profile.fullName}
                  </p>
                  <p className="text-[11px] text-[#6B7280] tabular-nums">
                    Lv.{profile.userLevel} · {profile.xp} XP
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSurface('landing')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#E5E5E0] text-xs text-[#5A606D] hover:text-[#171A21] cursor-pointer"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Beranda</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setSurface('landing');
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E5E0] text-xs text-[#5A606D] hover:text-[#C82333] cursor-pointer"
                  title="Keluar akun"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Masuk / Simpan Progres
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Mobile Header (kept compact <= 56px) */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white border-b border-[#E5E5E0] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="p-2 rounded-lg text-[#171A21] hover:bg-[#F3F3EF]"
            aria-label="Buka menu navigasi"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold tracking-tight text-[#171A21] whitespace-nowrap">
            NIHONGO MASTER
          </span>
          {firebaseUser ? (
            <span className="text-xs font-mono font-semibold text-[#C82333] tabular-nums">
              {profile?.xp ?? 0} XP
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#C82333] text-white text-xs font-semibold whitespace-nowrap"
            >
              Masuk
            </button>
          )}
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#171A21]/50"
              onClick={() => setMobileNavOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col p-4 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#EFEFE9]">
                <span className="font-bold text-sm text-[#171A21]">NIHONGO MASTER</span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-lg text-[#5A606D]"
                  aria-label="Tutup menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex-1 py-3 space-y-1 overflow-y-auto">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateWorkspace(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        active ? 'bg-[#1F2D45] text-white' : 'text-[#5A606D]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setSurface('landing');
                }}
                className="mt-2 py-2.5 rounded-xl border border-[#E5E5E0] text-xs font-semibold text-[#171A21]"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1160px] w-full mx-auto px-5 py-7 lg:px-10 lg:py-10">
          {activeTab === 'dashboard' && (
            <DashboardView
              onNavigate={navigateWorkspace}
              onRequireAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activeTab === 'curriculum' && (
            <CurriculumView
              initialLessonSlug={pendingLessonSlug}
              onClearInitialSlug={() => setPendingLessonSlug(null)}
              onRequireAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activeTab === 'kana' && <KanaModuleView />}
          {activeTab === 'vocabulary' && (
            <VocabularyFlashcardView onRequireAuth={() => setAuthModalOpen(true)} />
          )}
          {activeTab === 'kanji' && (
            <KanjiModuleView onRequireAuth={() => setAuthModalOpen(true)} />
          )}
          {activeTab === 'grammar' && (
            <GrammarView onRequireAuth={() => setAuthModalOpen(true)} />
          )}
          {activeTab === 'practice' && (
            <PracticeJlptView onRequireAuth={() => setAuthModalOpen(true)} />
          )}
          {activeTab === 'skills' && <SkillsView />}
          {activeTab === 'sensei' && (
            <AiSenseiView onRequireAuth={() => setAuthModalOpen(true)} />
          )}
          {activeTab === 'admin' && <AdminDashboardView />}
        </main>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NihongoMasterShell />
    </AuthProvider>
  );
}
