import React, { useState } from 'react';
import { Send, Sparkles, Volume2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { LevelCode } from '../types/app';
import { speakJapanese } from '../lib/speech';

interface AiSenseiViewProps {
  onRequireAuth: () => void;
}

type SenseiMode = 'grammar' | 'vocabulary' | 'compare' | 'translate' | 'conversation' | 'quiz';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const STARTER_PROMPTS: Array<{ mode: SenseiMode; label: string; prompt: string }> = [
  {
    mode: 'compare',
    label: 'Bandingkan partikel は vs が',
    prompt: 'Jelaskan perbedaan partikel は (wa) dan が (ga) untuk pemula N5 beserta 2 contoh kalimat kontras.',
  },
  {
    mode: 'grammar',
    label: 'Cara membentuk Te-form (て形)',
    prompt: 'Bagaimana cara cepat menghafal perubahan kata kerja Golongan 1 ke bentuk て (Te-form) beserta pengecualiannya?',
  },
  {
    mode: 'conversation',
    label: 'Latihan percakapan di kafe Tokyo',
    prompt: 'Ayo simulasi percakapan memesan kopi dan kue di kafe Tokyo. Sensei mulai sebagai staf kafe dulu ya.',
  },
  {
    mode: 'translate',
    label: 'Terjemahkan & analisis kalimat',
    prompt: 'Terjemahkan ke bahasa Jepang sopan dan jelaskan tiap partikelnya: "Setiap pagi saya naik kereta ke kantor."',
  },
];

export function AiSenseiView({ onRequireAuth }: AiSenseiViewProps) {
  const { firebaseUser, aiSensei, refreshProfile } = useAuth();
  const [mode, setMode] = useState<SenseiMode>('grammar');
  const [levelCode, setLevelCode] = useState<LevelCode>('N5');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [quota, setQuota] = useState({ used: aiSensei.used, limit: aiSensei.limit });
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (textOverride?: string, modeOverride?: SenseiMode) => {
    const content = (textOverride ?? input).trim();
    const targetMode = modeOverride ?? mode;
    if (!content || sending) return;

    if (!firebaseUser) {
      onRequireAuth();
      return;
    }

    setError(null);
    const nextHistory = [...messages, { role: 'user' as const, text: content }];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await apiRequest<{
        reply: string;
        quota: { used: number; limit: number };
      }>('/api/ai-sensei/chat', {
        method: 'POST',
        body: {
          message: content,
          mode: targetMode,
          levelCode,
          history: messages.slice(-6),
        },
        requireToken: true,
      });

      setMessages([...nextHistory, { role: 'model', text: res.reply }]);
      setQuota(res.quota);
      refreshProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi AI Japanese Sensei.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#C82333] mb-1">
            Tutor Interaktif Bahasa Jepang · Penjelasan Indonesia &amp; Contoh Jepang
          </p>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-[#171A21]">
            AI Japanese Sensei (AI先生)
          </h1>
        </div>
        {firebaseUser && (
          <p className="text-xs text-[#5A606D] tabular-nums">
            Kuota harian: <strong className="text-[#171A21]">{quota.used}</strong> / {quota.limit}{' '}
            pertanyaan
          </p>
        )}
      </div>

      {!firebaseUser ? (
        <div className="bg-white border border-[#E5E5E0] rounded-2xl p-7 space-y-4">
          <h2 className="text-lg font-bold text-[#171A21]">
            Masuk untuk Berkonsultasi dengan AI Japanese Sensei
          </h2>
          <p className="text-sm text-[#5A606D] leading-relaxed">
            AI Sensei membantu menjelaskan tata bahasa, membandingkan partikel mirip, mengoreksi
            kalimat latihan, hingga simulasi percakapan harian dengan batas pemakaian harian yang
            terkendali di server.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="px-5 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] text-white text-sm font-semibold cursor-pointer"
          >
            Masuk dengan Google
          </button>
        </div>
      ) : !aiSensei.configured ? (
        <div className="bg-white border border-[#FDE68A] rounded-2xl p-6 text-sm text-[#92400E]">
          <p className="font-bold">Status AI Sensei: Belum Aktif</p>
          <p className="mt-1">
            Layanan AI belum memiliki kunci API server yang aktif. Silakan aktifkan secret{' '}
            <code className="font-mono">GEMINI_API_KEY</code> pada panel pengaturan server untuk
            menggunakan tutor AI Sensei.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-[#E5E5E0] rounded-2xl overflow-hidden flex flex-col">
          {/* Controls Strip */}
          <div className="p-4 border-b border-[#EFEFE9] bg-[#FAFAF8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'grammar', label: 'Tata Bahasa' },
                  { id: 'compare', label: 'Bandingkan Pola' },
                  { id: 'vocabulary', label: 'Kosakata' },
                  { id: 'translate', label: 'Terjemahan' },
                  { id: 'conversation', label: 'Percakapan' },
                  { id: 'quiz', label: 'Buat Kuis' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    mode === m.id
                      ? 'bg-[#1F2D45] text-white'
                      : 'bg-white border border-[#E5E5E0] text-[#5A606D] hover:text-[#171A21]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <select
              value={levelCode}
              onChange={(e) => setLevelCode(e.target.value as LevelCode)}
              aria-label="Target Level AI Sensei"
              className="px-3 py-1.5 rounded-lg border border-[#DCDCD5] bg-white text-xs font-semibold text-[#171A21]"
            >
              {(['L0', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((l) => (
                <option key={l} value={l}>
                  Target: {l}
                </option>
              ))}
            </select>
          </div>

          {/* Chat Thread */}
          <div className="p-6 min-h-[380px] max-h-[540px] overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#171A21]">
                  <Sparkles className="w-4 h-4 text-[#C82333]" />
                  <span>Mulai dengan pertanyaan atau pilih topik cepat di bawah:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((sp) => (
                    <button
                      key={sp.label}
                      type="button"
                      onClick={() => {
                        setMode(sp.mode);
                        sendMessage(sp.prompt, sp.mode);
                      }}
                      className="p-4 rounded-xl border border-[#E5E5E0] bg-[#FAFAF8] hover:border-[#C82333] text-left transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[#171A21]">{sp.label}</p>
                      <p className="text-xs text-[#5A606D] mt-1 line-clamp-2">{sp.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#1F2D45] text-white'
                        : 'bg-[#FAFAF8] border border-[#E5E5E0] text-[#171A21]'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === 'model' && (
                      <button
                        type="button"
                        onClick={() => {
                          const jpMatches = msg.text.match(/[\u3040-\u30ff\u4e00-\u9faf]+/g);
                          if (jpMatches?.length) {
                            speakJapanese(jpMatches.slice(0, 6).join(' '));
                          }
                        }}
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#C82333] hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Dengar potongan Jepang</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="text-xs text-[#6B7280] animate-pulse">
                AI Sensei sedang menyusun penjelasan...
              </div>
            )}
            {error && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                {error}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-[#EFEFE9] flex items-center gap-2.5 bg-white"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan tata bahasa, kosakata, terjemahan, atau ajak percakapan Jepang..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#DCDCD5] bg-[#FAFAF8] focus:bg-white focus:outline-none focus:border-[#1F2D45] text-sm"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Kirim</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
