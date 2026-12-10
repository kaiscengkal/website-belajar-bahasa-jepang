import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  GraduationCap,
  Headphones,
  Home,
  Languages,
  Layers,
  LayoutDashboard,
  Menu,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { WorkspaceTab } from './types/app';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { CurriculumView } from './components/CurriculumView';
import { KanaModuleView } from './components/KanaModuleView';
import { VocabularyFlashcardView } from './components/VocabularyFlashcardView';
import { KanjiModuleView } from './components/KanjiModuleView';
import { GrammarView } from './components/GrammarView';
import { PracticeJlptView } from './components/PracticeJlptView';
import { SkillsView } from './components/SkillsView';
import { AiSenseiView } from './components/AiSenseiView';

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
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
];

const TAB_TO_PATH: Record<WorkspaceTab, string> = {
  dashboard: '/dashboard',
  curriculum: '/kurikulum',
  kana: '/kana',
  vocabulary: '/kosakata',
  kanji: '/kanji',
  grammar: '/grammar',
  practice: '/latihan',
  skills: '/skills',
  sensei: '/sensei',
};

function parseRouteFromPathname(pathname: string): {
  surface: 'landing' | 'workspace';
  tab: WorkspaceTab;
} {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  if (clean === '/' || clean === '/index.html') {
    return { surface: 'landing', tab: 'dashboard' };
  }
  const map: Record<string, WorkspaceTab> = {
    '/dashboard': 'dashboard',
    '/kurikulum': 'curriculum',
    '/curriculum': 'curriculum',
    '/kana': 'kana',
    '/kosakata': 'vocabulary',
    '/vocabulary': 'vocabulary',
    '/kanji': 'kanji',
    '/grammar': 'grammar',
    '/latihan': 'practice',
    '/practice': 'practice',
    '/jlpt': 'practice',
    '/skills': 'skills',
    '/sensei': 'sensei',
    '/ai-sensei': 'sensei',
  };
  const matched = map[clean];
  if (matched) {
    return { surface: 'workspace', tab: matched };
  }
  return { surface: 'landing', tab: 'dashboard' };
}

function NihongoMasterShell() {
  const { ready, settings, progress } = useProgress();
  const initialRoute =
    typeof window !== 'undefined'
      ? parseRouteFromPathname(window.location.pathname)
      : { surface: 'landing' as const, tab: 'dashboard' as WorkspaceTab };
  const [surface, setSurface] = useState<'landing' | 'workspace'>(initialRoute.surface);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialRoute.tab);
  const [pendingLessonSlug, setPendingLessonSlug] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pushPath = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPathname(window.location.pathname);
      setSurface(parsed.surface);
      setActiveTab(parsed.tab);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const goLanding = useCallback(() => {
    setSurface('landing');
    setMobileNavOpen(false);
    pushPath('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pushPath]);

  const navigateWorkspace = useCallback(
    (tab: WorkspaceTab, lessonSlug?: string) => {
      setActiveTab(tab);
      if (lessonSlug) {
        setPendingLessonSlug(lessonSlug);
      }
      setSurface('workspace');
      setMobileNavOpen(false);
      pushPath(TAB_TO_PATH[tab]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushPath]
  );

  if (surface === 'landing') {
    return (
      <LandingPage
        onStartLearning={() => navigateWorkspace('dashboard')}
        onExploreCurriculum={() => navigateWorkspace('curriculum')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#171A21] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E5E5E0] z-30">
        <div className="h-16 px-6 flex items-center justify-between border-b border-[#EFEFE9]">
          <button
            type="button"
            onClick={goLanding}
            className="text-base font-bold tracking-tight text-[#171A21] whitespace-nowrap cursor-pointer"
          >
            NIHONGO MASTER
          </button>
          <span className="font-jp text-xs text-[#C82333] font-semibold">日本語</span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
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
          {!ready ? (
            <div className="h-10 rounded-lg bg-[#F3F3EF] animate-pulse" />
          ) : (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => navigateWorkspace('dashboard')}
                className="w-full flex items-center gap-2.5 text-left rounded-lg hover:bg-[#FAFAF8] p-1 -m-1 transition-colors cursor-pointer"
                title="Kelola profil lokal & backup progres di Dashboard"
              >
                <div className="w-8 h-8 rounded-full bg-[#1F2D45] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {settings.displayName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#171A21] truncate">
                    {settings.displayName}
                  </p>
                  <p className="text-[11px] text-[#6B7280] tabular-nums">
                    Lv.{progress.stats.userLevel} · {progress.stats.xp} XP
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={goLanding}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#E5E5E0] text-xs text-[#5A606D] hover:text-[#171A21] cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </button>
            </div>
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
          <span className="text-xs font-mono font-semibold text-[#C82333] tabular-nums whitespace-nowrap">
            {progress.stats.xp} XP
          </span>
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
                {NAV_ITEMS.map((item) => {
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
                onClick={goLanding}
                className="mt-2 py-2.5 rounded-xl border border-[#E5E5E0] text-xs font-semibold text-[#171A21]"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 max-w-[1160px] w-full mx-auto px-5 py-7 lg:px-10 lg:py-10">
          {activeTab === 'dashboard' && <DashboardView onNavigate={navigateWorkspace} />}
          {activeTab === 'curriculum' && (
            <CurriculumView
              initialLessonSlug={pendingLessonSlug}
              onClearInitialSlug={() => setPendingLessonSlug(null)}
            />
          )}
          {activeTab === 'kana' && <KanaModuleView />}
          {activeTab === 'vocabulary' && <VocabularyFlashcardView />}
          {activeTab === 'kanji' && <KanjiModuleView />}
          {activeTab === 'grammar' && <GrammarView />}
          {activeTab === 'practice' && <PracticeJlptView />}
          {activeTab === 'skills' && <SkillsView />}
          {activeTab === 'sensei' && <AiSenseiView />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <NihongoMasterShell />
    </ProgressProvider>
  );
}
