import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Zap, FlaskConical, Info } from 'lucide-react';

type ElectrolyteKey = 'CuCl2' | 'HCl' | 'NaOH';

interface ElectrolyteConfig {
  id: ElectrolyteKey;
  name: string;
  formula: string;
  solutionColor: [number, number, number, number];
  cationLabel: string;
  anionLabel: string;
  cationColor: string;
  anionColor: string;
  ionizationEq: string;
  anodeEq: string;
  cathodeEq: string;
  overallEq: string;
  anodeGas: string | null;
  cathodeGas: string | null;
  depositsCopper: boolean;
  gasRatio: [number, number]; // [cathode, anode]
  description: string;
}

const ELECTROLYTES: Record<ElectrolyteKey, ElectrolyteConfig> = {
  CuCl2: {
    id: 'CuCl2',
    name: '塩化銅(II)水溶液',
    formula: 'CuCl₂ (aq)',
    solutionColor: [30, 144, 255, 0.35],
    cationLabel: 'Cu²⁺',
    anionLabel: 'Cl⁻',
    cationColor: '#38bdf8',
    anionColor: '#4ade80',
    ionizationEq: 'CuCl₂ → Cu²⁺ + 2Cl⁻',
    anodeEq: '2Cl⁻ → Cl₂↑ + 2e⁻',
    cathodeEq: 'Cu²⁺ + 2e⁻ → Cu↓',
    overallEq: 'CuCl₂ → Cu + Cl₂',
    anodeGas: 'Cl₂ (塩素)',
    cathodeGas: null,
    depositsCopper: true,
    gasRatio: [0, 1],
    description:
      '陰極ではCu²⁺が電子を受け取り赤褐色の銅(Cu)が析出します。陽極ではCl⁻が電子を失い塩素ガス(Cl₂)が発生し、反応とともに水溶液の青色が薄くなります。',
  },
  HCl: {
    id: 'HCl',
    name: '塩酸',
    formula: 'HCl (aq)',
    solutionColor: [200, 220, 240, 0.14],
    cationLabel: 'H⁺',
    anionLabel: 'Cl⁻',
    cationColor: '#f472b6',
    anionColor: '#4ade80',
    ionizationEq: 'HCl → H⁺ + Cl⁻',
    anodeEq: '2Cl⁻ → Cl₂↑ + 2e⁻',
    cathodeEq: '2H⁺ + 2e⁻ → H₂↑',
    overallEq: '2HCl → H₂ + Cl₂',
    anodeGas: 'Cl₂ (塩素)',
    cathodeGas: 'H₂ (水素)',
    depositsCopper: false,
    gasRatio: [1, 1],
    description:
      '陰極ではH⁺が還元されて水素ガス(H₂)が、陽極ではCl⁻が酸化されて塩素ガス(Cl₂)が 1 : 1 の体積比で発生します。',
  },
  NaOH: {
    id: 'NaOH',
    name: '水酸化ナトリウム水溶液',
    formula: 'NaOH (aq)',
    solutionColor: [220, 230, 255, 0.14],
    cationLabel: 'Na⁺',
    anionLabel: 'OH⁻',
    cationColor: '#fbbf24',
    anionColor: '#a78bfa',
    ionizationEq: 'NaOH → Na⁺ + OH⁻',
    anodeEq: '4OH⁻ → O₂↑ + 2H₂O + 4e⁻',
    cathodeEq: '2H₂O + 2e⁻ → H₂↑ + 2OH⁻',
    overallEq: '2H₂O → 2H₂ + O₂',
    anodeGas: 'O₂ (酸素)',
    cathodeGas: 'H₂ (水素)',
    depositsCopper: false,
    gasRatio: [2, 1],
    description:
      'イオン化傾向が大きいNa⁺は陰極に引き寄せられますが反応せず、水が還元されて水素(H₂)が発生します。陽極ではOH⁻が酸化されて酸素(O₂)が発生し、体積比は 2 : 1 になります。',
  },
};

interface IonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: 'cation' | 'anion';
}

interface BubbleParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  color: string;
}

export default function ElectrolysisSimulator() {
  const [selected, setSelected] = useState<ElectrolyteKey>('CuCl2');
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [voltage, setVoltage] = useState<number>(6.0);
  const [electronsMoved, setElectronsMoved] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const config = ELECTROLYTES[selected];

  const stateRef = useRef({
    ions: [] as IonParticle[],
    bubbles: [] as BubbleParticle[],
    wireProgress: 0,
    copperThickness: 0,
    concentration: 1.0,
    electronAcc: 0,
  });

  const resetSimulation = (key: ElectrolyteKey = selected) => {
    const ions: IonParticle[] = [];
    const ratio = key === 'CuCl2' ? [14, 28] : [20, 20];
    for (let i = 0; i < ratio[0]; i++) {
      ions.push({
        x: 150 + Math.random() * 340,
        y: 170 + Math.random() * 210,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        type: 'cation',
      });
    }
    for (let i = 0; i < ratio[1]; i++) {
      ions.push({
        x: 150 + Math.random() * 340,
        y: 170 + Math.random() * 210,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        type: 'anion',
      });
    }
    stateRef.current = {
      ions,
      bubbles: [],
      wireProgress: 0,
      copperThickness: 0,
      concentration: 1.0,
      electronAcc: 0,
    };
    setElectronsMoved(0);
  };

  useEffect(() => {
    resetSimulation(selected);
  }, [selected]);

  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const st = stateRef.current;
      const active = isRunning && voltage > 0;
      const speedFactor = active ? voltage / 6.0 : 0;

      ctx.clearRect(0, 0, W, H);

      // Solution liquid
      const [r, g, b, baseAlpha] = config.solutionColor;
      const alpha =
        config.id === 'CuCl2' ? baseAlpha * Math.max(0.15, st.concentration) : baseAlpha;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.fillRect(120, 150, 400, 250);

      // Beaker outline
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(120, 125);
      ctx.lineTo(120, 400);
      ctx.lineTo(520, 400);
      ctx.lineTo(520, 125);
      ctx.stroke();

      // Wires & Power supply
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      // Left (Anode +)
      ctx.moveTo(210, 110);
      ctx.lineTo(210, 45);
      ctx.lineTo(295, 45);
      // Right (Cathode -)
      ctx.moveTo(345, 45);
      ctx.lineTo(430, 45);
      ctx.lineTo(430, 110);
      ctx.stroke();

      // Battery symbol
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(295, 25);
      ctx.lineTo(295, 65);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(345, 34);
      ctx.lineTo(345, 56);
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('+ (陽極側)', 255, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('- (陰極側)', 335, 22);

      // Anode (Left) & Cathode (Right)
      ctx.fillStyle = '#334155';
      ctx.fillRect(196, 110, 28, 230);
      ctx.fillRect(416, 110, 28, 230);

      // Copper deposit on Cathode
      if (config.depositsCopper && st.copperThickness > 0) {
        ctx.fillStyle = '#c2410c';
        const t = Math.min(10, st.copperThickness);
        ctx.fillRect(416 - t, 150, t, 190);
        ctx.fillRect(444, 150, t, 190);
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('陽極 (Anode)', 210, 102);
      ctx.fillText('陰極 (Cathode)', 430, 102);

      // Electrons flowing in wire
      if (active) {
        st.wireProgress = (st.wireProgress + 0.015 * speedFactor) % 1;
        st.electronAcc += 0.05 * speedFactor;
        if (st.electronAcc >= 0.1) {
          const inc = Math.floor(st.electronAcc * 10) / 10;
          st.electronAcc -= inc;
          setElectronsMoved((prev) => Number((prev + inc).toFixed(1)));
          if (config.depositsCopper) {
            st.copperThickness = Math.min(10, st.copperThickness + inc * 0.08);
            st.concentration = Math.max(0.15, st.concentration - inc * 0.008);
          }
        }
      }

      // Draw electron dots along wire from Anode -> Battery -> Cathode
      const drawElectron = (x: number, y: number) => {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('e⁻', x, y + 3);
      };

      for (let i = 0; i < 4; i++) {
        const p = (st.wireProgress + i * 0.25) % 1;
        if (p < 0.25) {
          drawElectron(210, 110 - (p / 0.25) * 65);
        } else if (p < 0.75) {
          drawElectron(210 + ((p - 0.25) / 0.5) * 220, 45);
        } else {
          drawElectron(430, 45 + ((p - 0.75) / 0.25) * 65);
        }
      }

      // Update & Draw Ions
      st.ions.forEach((ion) => {
        if (active) {
          const drift = 0.9 * speedFactor;
          if (ion.type === 'cation') {
            ion.x += drift;
            if (ion.x > 406) {
              if (config.cathodeGas && Math.random() < 0.35) {
                st.bubbles.push({
                  x: 414 + Math.random() * 32,
                  y: ion.y,
                  r: 3 + Math.random() * 3,
                  vy: -1.4 - Math.random(),
                  color: '#f472b6',
                });
              }
              ion.x = 145 + Math.random() * 140;
              ion.y = 165 + Math.random() * 215;
            }
          } else {
            ion.x -= drift;
            if (ion.x < 234) {
              if (config.anodeGas && Math.random() < 0.35) {
                st.bubbles.push({
                  x: 194 + Math.random() * 32,
                  y: ion.y,
                  r: 3 + Math.random() * 3,
                  vy: -1.4 - Math.random(),
                  color: '#4ade80',
                });
              }
              ion.x = 355 + Math.random() * 140;
              ion.y = 165 + Math.random() * 215;
            }
          }
        }

        // Thermal jitter
        ion.x += (Math.random() - 0.5) * 0.9;
        ion.y += (Math.random() - 0.5) * 0.9;
        ion.x = Math.max(136, Math.min(504, ion.x));
        ion.y = Math.max(165, Math.min(385, ion.y));

        const isCat = ion.type === 'cation';
        ctx.fillStyle = isCat ? config.cationColor : config.anionColor;
        ctx.beginPath();
        ctx.arc(ion.x, ion.y, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isCat ? config.cationLabel : config.anionLabel, ion.x, ion.y + 3.5);
      });

      // Spawn extra bubbles based on stoichiometric gas ratio
      if (active && Math.random() < 0.18 * speedFactor) {
        if (config.cathodeGas && config.gasRatio[0] > 0) {
          for (let k = 0; k < config.gasRatio[0]; k++) {
            st.bubbles.push({
              x: 414 + Math.random() * 32,
              y: 170 + Math.random() * 165,
              r: 3 + Math.random() * 2.5,
              vy: -1.5 - Math.random() * 0.8,
              color: '#f472b6',
            });
          }
        }
        if (config.anodeGas && config.gasRatio[1] > 0) {
          for (let k = 0; k < config.gasRatio[1]; k++) {
            st.bubbles.push({
              x: 194 + Math.random() * 32,
              y: 170 + Math.random() * 165,
              r: 3 + Math.random() * 2.5,
              vy: -1.5 - Math.random() * 0.8,
              color: '#4ade80',
            });
          }
        }
      }

      // Update & Draw Bubbles
      st.bubbles = st.bubbles.filter((b) => b.y > 152);
      st.bubbles.forEach((b) => {
        b.y += b.vy;
        b.x += (Math.random() - 0.5) * 0.6;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [config, isRunning, voltage]);

  const anodeProductAmt =
    config.id === 'NaOH'
      ? (electronsMoved / 4).toFixed(2)
      : (electronsMoved / 2).toFixed(2);
  const cathodeProductAmt = (electronsMoved / 2).toFixed(2);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500/10 border border-sky-500/30 rounded-xl">
              <FlaskConical className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                陽イオン・陰イオン 電気分解シミュレーター
              </h1>
              <p className="text-xs md:text-sm text-slate-400">
                TypeScript + HTML5 Canvas によるイオン移動と電極反応のリアルタイム可視化
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {(Object.keys(ELECTROLYTES) as ElectrolyteKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  selected === key
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20'
                    : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {ELECTROLYTES[key].name}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col items-center">
            <canvas
              ref={canvasRef}
              width={640}
              height={430}
              className="w-full max-w-[640px] h-auto rounded-xl bg-slate-950 border border-slate-800/80"
            />

            <div className="w-full mt-4 flex flex-wrap items-center justify-between gap-4 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsRunning((v) => !v)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                    isRunning
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isRunning ? '一時停止' : '電源 ON'}
                </button>
                <button
                  onClick={() => resetSimulation(selected)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  リセット
                </button>
              </div>

              <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-xs">
                <Zap className="w-4 h-4 text-yellow-400 shrink-0" />
                <span className="text-xs text-slate-400 shrink-0">電圧</span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={0.5}
                  value={voltage}
                  onChange={(e) => setVoltage(parseFloat(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <span className="text-sm font-mono font-bold text-sky-400 w-12 text-right">
                  {voltage.toFixed(1)}V
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-sky-400 flex items-center gap-2">
                <Info className="w-4 h-4" />
                化学反応式 ({config.formula})
              </h2>
              <div className="space-y-2 text-sm font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-400 text-xs block">電離式</span>
                  <span className="text-slate-100">{config.ionizationEq}</span>
                </div>
                <div className="border-t border-slate-800/80 pt-2">
                  <span className="text-rose-400 text-xs block">陽極 (+ / 酸化反応)</span>
                  <span className="text-slate-100">{config.anodeEq}</span>
                </div>
                <div className="border-t border-slate-800/80 pt-2">
                  <span className="text-sky-400 text-xs block">陰極 (- / 還元反応)</span>
                  <span className="text-slate-100">{config.cathodeEq}</span>
                </div>
                <div className="border-t border-slate-800/80 pt-2">
                  <span className="text-emerald-400 text-xs block">全体の反応式</span>
                  <span className="text-emerald-300 font-bold">{config.overallEq}</span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{config.description}</p>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-bold text-amber-400">定量モニター（物質量比）</h2>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-slate-400">流れた電子 e⁻</div>
                  <div className="text-lg font-mono font-bold text-yellow-300 mt-1">
                    {electronsMoved.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-slate-500">mol (相対値)</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-rose-400">陽極生成物</div>
                  <div className="text-lg font-mono font-bold text-slate-100 mt-1">
                    {anodeProductAmt}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {config.anodeGas ?? '-'}
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <div className="text-[11px] text-sky-400">陰極生成物</div>
                  <div className="text-lg font-mono font-bold text-slate-100 mt-1">
                    {cathodeProductAmt}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {config.depositsCopper ? 'Cu (析出銅)' : config.cathodeGas}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
