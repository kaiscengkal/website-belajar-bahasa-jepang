import React, { useState } from 'react';
import { X, ShieldCheck, BookOpenCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const { signInWithGoogle, authError } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    const ok = await signInWithGoogle();
    setSubmitting(false);
    if (ok) {
      onClose();
      onSuccess?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A21]/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="relative w-full max-w-md bg-white border border-[#E5E5E0] rounded-2xl p-7 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-[#5A606D] hover:text-[#171A21] hover:bg-[#F3F3EF] transition-colors"
          aria-label="Tutup dialog"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <p className="text-xs font-medium text-[#C82333] mb-1.5">NIHONGO MASTER · 日本語マスター</p>
          <h2 id="auth-modal-title" className="text-2xl font-bold tracking-tight text-[#171A21]">
            Masuk atau Daftar Gratis
          </h2>
          <p className="mt-2 text-sm text-[#5A606D] leading-relaxed">
            Gunakan akun Google Anda untuk menyimpan seluruh progres bab, interval flashcard SM-2,
            riwayat simulasi JLPT, dan XP secara permanen di database.
          </p>
        </div>

        <div className="space-y-3 mb-6 text-sm text-[#39404D]">
          <div className="flex items-start gap-3">
            <BookOpenCheck className="w-4 h-4 text-[#C82333] mt-0.5 shrink-0" />
            <span>Progres bab L0–N1 dan penguasaan kosakata tersinkron otomatis lintas sesi.</span>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#1F2D45] mt-0.5 shrink-0" />
            <span>Akses penuh ke AI Japanese Sensei, kuis terstruktur, dan simulasi ujian JLPT.</span>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#1F2D45] mt-0.5 shrink-0" />
            <span>Autentikasi aman tanpa perlu mengingat kata sandi baru.</span>
          </div>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {authError}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[#C82333] hover:bg-[#A91C2A] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>{submitting ? 'Menghubungkan akun Google...' : 'Lanjutkan dengan Google'}</span>
        </button>

        <p className="mt-4 text-center text-xs text-[#6B7280]">
          Gratis untuk seluruh materi inti. Tidak ada biaya tersembunyi.
        </p>
      </div>
    </div>
  );
}
