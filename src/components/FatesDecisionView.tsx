import React, { useState } from "react";
import { DecisionReport } from "../types";
import { Sparkles, RefreshCw, Dice6 } from "lucide-react";
import { motion, useAnimation } from "motion/react";

interface FatesDecisionViewProps {
  report: DecisionReport;
}

export default function FatesDecisionView({ report }: FatesDecisionViewProps) {
  const [activeFate, setActiveFate] = useState<"coin" | "wheel">("coin");
  const [flipping, setFlipping] = useState(false);
  const [coinResult, setCoinResult] = useState<"A" | "B" | null>(null);
  
  const [spinning, setSpinning] = useState(false);
  const [spinChoice, setSpinChoice] = useState<"A" | "B" | null>(null);
  const [wheelRotation, setWheelRotation] = useState(0);

  const coinControls = useAnimation();
  const wheelControls = useAnimation();

  // 1. Flip Coin
  const handleFlipCoin = async () => {
    if (flipping) return;
    setFlipping(true);
    setCoinResult(null);

    const isA = Math.random() < 0.5;
    const extraRotations = 5 + Math.floor(Math.random() * 5); // 5-9 complete flips
    const targetY = extraRotations * 360 + (isA ? 0 : 180);

    await coinControls.start({
      rotateY: targetY,
      y: [0, -120, 0],
      transition: {
        duration: 2.2,
        ease: "easeInOut",
      },
    });

    setCoinResult(isA ? "A" : "B");
    setFlipping(false);
  };

  // 2. Spin Wheel
  const handleSpinWheel = async () => {
    if (spinning) return;
    setSpinning(true);
    setSpinChoice(null);

    const isA = Math.random() < 0.5;
    // Section A is 0° to 180° on the wheel; Section B is 180° to 360°.
    const targetAngle = isA ? 90 : 270;
    const completeSpins = 6 + Math.floor(Math.random() * 4); // 6-9 complete spins
    const finalRotation = completeSpins * 360 + targetAngle;

    setWheelRotation(finalRotation);

    await wheelControls.start({
      rotate: finalRotation,
      transition: {
        duration: 3.5,
        ease: [0.12, 0.8, 0.2, 1],
      },
    });

    setSpinChoice(isA ? "A" : "B");
    setSpinning(false);
  };

  // Reset states
  const handleReset = () => {
    setCoinResult(null);
    setSpinChoice(null);
    coinControls.set({ rotateY: 0, y: 0 });
    wheelControls.set({ rotate: 0 });
  };

  return (
    <div className="space-y-6">
      {/* Intro info card */}
      <div className="bg-slate-50 border border-slate-150 rounded-lg p-5 flex gap-3 text-xs leading-relaxed text-slate-650 items-start">
        <Sparkles className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-800 italic">Bypassing Decision Paralysis:</span> When your analytical workbench scores result in a absolute dead-heat, let fate introduce a chaotic nudge. The immediate gut-check relief or disappointment you feel when the coin settles will instantly clarify what your heart truly wants.
        </div>
      </div>

      {/* Pill Swapper */}
      <div className="flex gap-1 bg-slate-200/50 p-1 rounded-lg self-start max-w-xs mx-auto">
        <button
          id="btn-coin-tab"
          onClick={() => { setActiveFate("coin"); handleReset(); }}
          className={`flex-1 px-4 py-1.5 text-xs font-medium rounded-md transition ${
            activeFate === "coin" 
              ? "bg-white text-slate-900 shadow-sm" 
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Quantum Coin
        </button>
        <button
          id="btn-wheel-tab"
          onClick={() => { setActiveFate("wheel"); handleReset(); }}
          className={`flex-1 px-4 py-1.5 text-xs font-medium rounded-md transition ${
            activeFate === "wheel" 
              ? "bg-white text-slate-900 shadow-sm" 
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Decision Wheel
        </button>
      </div>

      {/* 1. Coin Flip section */}
      {activeFate === "coin" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center min-h-[350px]">
          
          <div className="relative w-44 h-44 flex items-center justify-center mb-6">
            <motion.div
              id="fate-coin-flipper"
              animate={coinControls}
              style={{ transformStyle: "preserve-3d" }}
              className="w-32 h-32 rounded-full cursor-pointer relative"
              onClick={handleFlipCoin}
            >
              {/* Heads Side: Option A */}
              <div 
                className="absolute inset-0 rounded-full bg-slate-900 border-4 border-slate-800 flex flex-col items-center justify-center text-center p-3 text-white backface-hidden"
                style={{ backfaceVisibility: "hidden" }}
              >
                <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-slate-400">Heads</span>
                <span className="text-[11px] font-medium leading-tight line-clamp-2 mt-1 px-1">{report.optionA}</span>
              </div>

              {/* Tails Side: Option B */}
              <div 
                className="absolute inset-0 rounded-full bg-white border-4 border-slate-200 flex flex-col items-center justify-center text-center p-3 text-slate-900 backface-hidden"
                style={{ 
                  backfaceVisibility: "hidden", 
                  transform: "rotateY(180deg)" 
                }}
              >
                <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-slate-400">Tails</span>
                <span className="text-[11px] font-medium leading-tight line-clamp-2 mt-1 px-1">{report.optionB}</span>
              </div>
            </motion.div>
          </div>

          <div className="text-center space-y-4 w-full max-w-sm">
            <button
              id="flip-coin-btn"
              onClick={handleFlipCoin}
              disabled={flipping}
              className="px-5 py-2 rounded-md font-bold text-xs uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-450 transition-all cursor-pointer"
            >
              {flipping ? "Quantum Coin in Flight..." : "Flip Coin"}
            </button>

            {coinResult && (
              <motion.div
                id="coin-result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-slate-50 border border-slate-150 rounded-lg"
              >
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Quantum Settlement</p>
                <h4 className="text-sm font-semibold text-slate-900 mt-1">
                  Fate settled on: <span className="underline decoration-slate-300">{coinResult === "A" ? report.optionA : report.optionB}</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-2 font-sans italic leading-relaxed">
                  Be authentic: Was there a microsecond of regret, or a calm wave of relief? Trust that physical intuition.
                </p>
              </motion.div>
            )}
          </div>

        </div>
      )}

      {/* 2. Wheel Spin section */}
      {activeFate === "wheel" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center min-h-[380px]">
          
          <div className="relative w-56 h-56 flex flex-col items-center justify-center mb-6">
            {/* Pointer needle */}
            <div className="absolute top-0 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[14px] border-t-slate-900 z-10"></div>
            
            {/* Wheel container */}
            <motion.div
              id="fate-wheel-spinner"
              animate={wheelControls}
              className="w-44 h-44 rounded-full border-2 border-slate-900 relative overflow-hidden"
              style={{ transformOrigin: "center center" }}
            >
              {/* Sector A */}
              <div 
                className="absolute w-full h-full bg-slate-900 hover:bg-slate-800"
                style={{ 
                  clipPath: "polygon(50% 50%, 0 0, 100% 0, 100% 50%)", 
                  transform: "rotate(90deg)"
                }}
              ></div>
              <div 
                className="absolute w-full h-full bg-slate-900 hover:bg-slate-800"
                style={{ 
                  clipPath: "polygon(50% 50%, 100% 50%, 100% 100%, 50% 100%)",
                  transform: "rotate(90deg)"
                }}
              ></div>

              {/* Sector B */}
              <div 
                className="absolute w-full h-full bg-slate-50 border-l border-slate-200"
                style={{ 
                  clipPath: "polygon(50% 50%, 50% 100%, 0 100%, 0 50%)",
                  transform: "rotate(90deg)"
                }}
              ></div>
              <div 
                className="absolute w-full h-full bg-slate-50 border-l border-slate-200"
                style={{ 
                  clipPath: "polygon(50% 50%, 0 50%, 0 0, 50% 0)",
                  transform: "rotate(90deg)"
                }}
              ></div>

              {/* Text labels inside segments */}
              <div className="absolute top-9 left-12 right-12 text-center text-slate-100 text-[9px] font-bold uppercase tracking-wider origin-center select-none rotate-0">Option A</div>
              <div className="absolute bottom-9 left-12 right-12 text-center text-slate-800 text-[9px] font-bold uppercase tracking-wider origin-center select-none rotate-180">Option B</div>
            </motion.div>

            {/* Central hub pin */}
            <div className="absolute w-4 h-4 bg-white border-2 border-slate-900 rounded-full"></div>
          </div>

          <div className="text-center space-y-4 w-full max-w-sm">
            <button
              id="spin-wheel-btn"
              onClick={handleSpinWheel}
              disabled={spinning}
              className="px-5 py-2 rounded-md font-bold text-xs uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-450 transition-all cursor-pointer"
            >
              {spinning ? "Kinetic Drag Spinning..." : "Spin the Wheel"}
            </button>

            {spinChoice && (
              <motion.div
                id="wheel-result"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-slate-50 border border-slate-150 rounded-lg"
              >
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Kinetic Selection</p>
                <h4 className="text-sm font-semibold text-slate-905 mt-1">
                  Wheel index stopped on: <span className="underline decoration-slate-300">{spinChoice === "A" ? report.optionA : report.optionB}</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-2 font-sans italic leading-relaxed">
                  If you feel like spinning again to double-check, that's immediate evidence you actually preferred the opposite choice. Learn from the resistance!
                </p>
              </motion.div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
