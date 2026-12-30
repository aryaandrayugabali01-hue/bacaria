import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Eraser, RotateCcw, Check, Volume2, Trash2 } from 'lucide-react';
import { speak } from '../lib/audio';

const guides: Record<string, number[][][]> = {
  A: [[[0.24,0.78],[0.50,0.18],[0.76,0.78]],[[0.36,0.55],[0.64,0.55]]],
  B: [[[0.30,0.18],[0.30,0.80]],[[0.30,0.19],[0.66,0.20],[0.75,0.32],[0.68,0.47],[0.30,0.49]],[[0.30,0.49],[0.69,0.50],[0.76,0.64],[0.69,0.78],[0.30,0.80]]],
  C: [[[0.72,0.28],[0.59,0.19],[0.42,0.20],[0.28,0.34],[0.24,0.50],[0.28,0.68],[0.43,0.79],[0.60,0.78],[0.73,0.69]]],
  M: [[[0.23,0.79],[0.23,0.20],[0.50,0.52],[0.77,0.20],[0.77,0.79]]],
  S: [[[0.72,0.27],[0.58,0.19],[0.40,0.21],[0.28,0.34],[0.36,0.46],[0.62,0.52],[0.73,0.63],[0.65,0.76],[0.45,0.80],[0.28,0.72]]],
};

export type WritingStage = 'Lihat' | 'Dengarkan' | 'Ikuti' | 'Mandiri';

export default function WritingCanvas({ target = 'A', onComplete, stage = 'Ikuti' }: { target?: string; onComplete?: (attempt: { target: string; score: number; strokes: number[][][] }) => void; stage?: WritingStage }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<number[][][]>([]);
  const [active, setActive] = useState<number[][] | null>(null);
  const [color, setColor] = useState('#7158e8');
  const [finished, setFinished] = useState(false);
  const targetGuides = guides[target.toUpperCase()] || guides.A;
  const points = [...strokes, ...(active ? [active] : [])];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = '#f1e9dc';
    ctx.lineWidth = 1;
    for (let x = 22; x < rect.width; x += 28) for (let y = 22; y < rect.height; y += 28) {
      ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fillStyle = '#eee7dc'; ctx.fill();
    }
    ctx.save();
    if (stage !== 'Mandiri') {
      ctx.strokeStyle = stage === 'Ikuti' ? '#c9bfff' : '#a99af0'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(stage === 'Ikuti' ? [3, 13] : []);
      targetGuides.forEach((guide) => {
      ctx.beginPath();
      guide.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x * rect.width, y * rect.height) : ctx.lineTo(x * rect.width, y * rect.height));
      ctx.stroke();
      });
    }
    ctx.restore();
    points.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath(); ctx.moveTo(stroke[0][0] * rect.width, stroke[0][1] * rect.height);
      stroke.slice(1).forEach(([x, y]) => ctx.lineTo(x * rect.width, y * rect.height));
      ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    });
  }, [points, color, targetGuides, stage]);

  function pointFrom(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return [Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height))];
  }
  function start(event: PointerEvent<HTMLCanvasElement>) {
    if (stage === 'Lihat' || stage === 'Dengarkan') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActive([pointFrom(event)]); setFinished(false);
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!active) return;
    const next = pointFrom(event);
    setActive((current) => current ? [...current, next] : [next]);
  }
  function end() {
    if (active?.length) setStrokes((current) => [...current, active]);
    setActive(null);
  }
  function clear() { setStrokes([]); setActive(null); setFinished(false); }
  function undo() { setStrokes((current) => current.slice(0, -1)); setFinished(false); }
  function scoreTrace() {
    const drawn = strokes.flat();
    if (!drawn.length) return 0;
    const samples = targetGuides.flatMap((guide) => guide.slice(0, -1).flatMap((point, index) => {
      const next = guide[index + 1];
      return Array.from({ length: 7 }, (_, i) => [point[0] + (next[0] - point[0]) * (i / 7), point[1] + (next[1] - point[1]) * (i / 7)]);
    }));
    const covered = samples.filter(([x, y]) => drawn.some(([dx, dy]) => Math.hypot(x - dx, y - dy) < 0.105)).length;
    const coverage = samples.length ? covered / samples.length : 0;
    const orderBonus = Math.min(12, Math.round((strokes.length / targetGuides.length) * 12));
    return Math.min(100, Math.round(coverage * 88 + orderBonus));
  }
  function finish() {
    const score = scoreTrace(); setFinished(true); onComplete?.({ target: target.toUpperCase(), score, strokes });
  }

  return (
    <div className="writing-studio">
      <div className="studio-toolbar">
        <div><span className="studio-overline">STUDIO MENULIS</span><h3>Ayo tulis huruf <b>{target.toUpperCase()}</b>!</h3></div>
        <button className="icon-button sound-button" onClick={() => speak(`Ayo tulis huruf ${target}. Mulai dari titik ungu, ikuti garis putus-putus.`)} aria-label="Dengarkan instruksi"><Volume2 size={18}/></button>
      </div>
      <div className="trace-help"><span className="dot-start"/> Mulai dari titik ungu, ikuti jejaknya sampai selesai.</div>
      <div className="canvas-wrap">
        <div className="canvas-start-label">MULAI</div>
        <canvas ref={canvasRef} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} className={`writing-canvas ${stage === 'Mandiri' ? 'writing-free' : ''}`} style={{ pointerEvents: stage === 'Lihat' || stage === 'Dengarkan' ? 'none' : 'auto' }} aria-label="Area menulis menggunakan jari" />
        <div className="canvas-target">{target.toUpperCase()}</div>
      </div>
      <div className="studio-tools">
        <div className="color-tools" aria-label="Warna pena">
          {['#7158e8','#f28a73','#48b98b','#f3b94f'].map((value) => <button key={value} className={`color-dot ${color === value ? 'selected' : ''}`} style={{ background: value }} onClick={() => setColor(value)} aria-label={`Pilih warna ${value}`} />)}
        </div>
        <div className="tool-actions">
          <button className="tool-button" onClick={undo} disabled={!strokes.length || stage === 'Lihat' || stage === 'Dengarkan'}><RotateCcw size={16}/> Ulangi</button>
          <button className="tool-button" onClick={clear} disabled={stage === 'Lihat' || stage === 'Dengarkan'}><Eraser size={16}/> Hapus</button>
          <button className="tool-button" onClick={clear} disabled={stage === 'Lihat' || stage === 'Dengarkan'}><Trash2 size={16}/> Bersihkan</button>
          <button className="finish-button" onClick={finish} disabled={!strokes.length || stage === 'Lihat' || stage === 'Dengarkan'}><Check size={17}/> Selesai</button>
        </div>
      </div>
      {finished && <div className="trace-feedback" role="status"><span>🌟</span><div><b>Usahamu hebat!</b><p>Jejak yang kamu ikuti sekitar {scoreTrace()}%. Yuk, coba lagi supaya makin lancar.</p></div></div>}
      <p className="canvas-note">Penilaian latihan berdasarkan kedekatan jejak, bukan pengenalan tulisan tangan.</p>
    </div>
  );
}
