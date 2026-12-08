import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface WritingCanvasProps {
  guideChar: string;
  size?: number;
}

export function WritingCanvas({ guideChar, size = 240 }: WritingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const strokesRef = useRef<Array<Array<{ x: number; y: number }>>>([]);
  const currentStrokeRef = useRef<Array<{ x: number; y: number }>>([]);

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle Japanese genkouyoushi cross guide lines
    ctx.save();
    ctx.strokeStyle = '#E5E5E0';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.restore();

    // User strokes in sumi-ink charcoal
    ctx.save();
    ctx.strokeStyle = '#171A21';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokesRef.current) {
      if (stroke.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    }
    ctx.restore();
  };

  useEffect(() => {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setStrokeCount(0);
    redraw();
  }, [guideChar]);

  useEffect(() => {
    redraw();
  }, [size]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * size,
      y: ((e.clientY - rect.top) / rect.height) * size,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    currentStrokeRef.current = [pt];
    strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
    setDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const pt = getPoint(e);
    currentStrokeRef.current.push(pt);
    redraw();
  };

  const handlePointerUp = () => {
    if (!drawing) return;
    setDrawing(false);
    setStrokeCount(strokesRef.current.length);
  };

  const handleUndo = () => {
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleClear = () => {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setStrokeCount(0);
    redraw();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative bg-white border border-[#DCDCD5] rounded-xl overflow-hidden select-none touch-none"
        style={{ width: size, height: size }}
      >
        {showGuide && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-jp text-[#171A21]/10"
            style={{ fontSize: `${Math.round(size * 0.66)}px`, lineHeight: 1 }}
          >
            {guideChar}
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 block cursor-crosshair"
        />
      </div>

      <div className="flex items-center justify-between w-full max-w-[240px] text-xs text-[#5A606D]">
        <span className="tabular-nums">Goresan: {strokeCount}</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E5E5E0] bg-white hover:bg-[#F3F3EF] text-[#171A21] transition-colors whitespace-nowrap"
            title={showGuide ? 'Sembunyikan panduan' : 'Tampilkan panduan'}
          >
            {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>Panduan</span>
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            className="p-1.5 rounded-md border border-[#E5E5E0] bg-white hover:bg-[#F3F3EF] disabled:opacity-40 text-[#171A21] transition-colors"
            title="Batalkan goresan terakhir"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={strokeCount === 0}
            className="p-1.5 rounded-md border border-[#E5E5E0] bg-white hover:bg-[#F3F3EF] disabled:opacity-40 text-[#171A21] transition-colors"
            title="Bersihkan kanvas"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
