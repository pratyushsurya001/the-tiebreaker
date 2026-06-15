import React from "react";
import { DecisionReport } from "../types";
import { Award, Compass, StepForward, Heart, HelpCircle, CheckCircle, ClipboardCopy, Send } from "lucide-react";
import { motion } from "motion/react";

interface VerdictViewProps {
  report: DecisionReport;
  dynamicRecommendation: {
    recommendedName: string;
    finalBiasRatio: number;
    description: string;
  };
}

export default function VerdictView({ report, dynamicRecommendation }: VerdictViewProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopyReport = () => {
    const formattedText = `=== THE TIEBREAKER REPORT ===
Decision: ${report.title}
Context: ${report.description || "N/A"}

Recommended Winner: ${dynamicRecommendation.recommendedName}
Tiebreaker Index Alignment: ${dynamicRecommendation.finalBiasRatio}% (Toward A: ${report.optionA})

=== THE REPORT OVERVIEW ===
${report.overview}

=== EXECUTIVE DECISION LOGIC ===
${dynamicRecommendation.description}

=== CRITICAL RISK MITIGATION ===
${report.verdict.riskMitigation}

=== NEXT CONCRETE ACTION ROADMAP ===
${report.verdict.nextSteps.map((step, idx) => `${idx + 1}. ${step}`).join("\n")}

=== FINAL GUT CHECK ===
${report.verdict.gutCheckQuestion}
`;
    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getGaugeColor = (ratio: number) => {
    if (ratio > 65) return "text-indigo-600";
    if (ratio < 35) return "text-pink-600";
    return "text-slate-600";
  };

  const progressPct = dynamicRecommendation.finalBiasRatio;

  return (
    <div className="space-y-6">
      
      {/* Tiebreaker Recommendation Clean Minimalism Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
            Tiebreaker Recommendation
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-light italic tracking-wide text-slate-100">
            {dynamicRecommendation.recommendedName}
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-2">
            This alternative shows a higher weighted alignment index matching your exact core values.
          </p>
        </div>
        <button
          id="btn-copy-report"
          onClick={handleCopyReport}
          className="bg-white text-slate-900 px-5 py-2.5 rounded-md text-xs font-bold shadow-sm hover:bg-slate-100 transition whitespace-nowrap self-start md:self-center flex items-center gap-1.5"
        >
          <ClipboardCopy className="w-3.5 h-3.5" />
          {copied ? "Copied!" : "Copy Report"}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Recommended Box */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
              THE TIEBREAKER VERDICT
            </span>
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">
              Arbitrated Alignment
            </h3>
          </div>

          <div className="bg-slate-50 rounded-lg p-5 border border-slate-100">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
              <Compass className="w-3.5 h-3.5 text-slate-500" /> Executive Reasoning
            </h4>
            <p className="text-xs leading-relaxed text-slate-650 font-sans whitespace-pre-line">
              {dynamicRecommendation.description}
            </p>
          </div>

          {/* Dynamic Bias Index visual indicator */}
          <div className="pt-2">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">
              <span className="text-indigo-600">A: {report.optionA}</span>
              <span className={getGaugeColor(progressPct)}>{progressPct}% Alignment</span>
              <span className="text-pink-600">B: {report.optionB}</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
              <div 
                className="absolute h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-700 ease-out"
                style={{ width: `${progressPct}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 text-center italic font-sans">
              *Adjust factor weights directly in the Pros & Cons tab to auto-tune this verdict index.
            </p>
          </div>
        </div>

        {/* Action Roadmap */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="mb-5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                IMMEDIATE ACTION ROADMAP
              </span>
              <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Sequential Next Steps</h3>
            </div>

            <div className="space-y-4">
              {report.verdict.nextSteps.map((step, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-5 h-5 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-mono font-bold text-slate-600 shrink-0 mt-0.5">
                    {index + 1}
                  </div>
                  <p className="text-xs font-sans text-slate-600 leading-relaxed pt-0.5">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-150 p-4 rounded-lg text-xs text-slate-600 mt-6 font-sans">
            <span className="font-semibold text-slate-800 italic">AI Defensive Action Note:</span> {report.verdict.riskMitigation}
          </div>
        </div>

      </div>

      {/* Gut Check Section */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-slate-950 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            The Ultimate Gut Check
          </span>
          <h4 className="text-base md:text-lg font-serif font-light italic text-slate-900 leading-snug">
            "{report.verdict.gutCheckQuestion}"
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            Often, your immediate emotional reaction is more accurate than any calculated parameters. If you woke up tomorrow and fate chose for you, what would you feel?
          </p>
        </div>
        
        <div id="heart-logo" className="shrink-0">
          <div className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-center transition cursor-pointer flex items-center gap-2 text-xs font-bold">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>Consult Intuition</span>
          </div>
        </div>
      </div>
    </div>
  );
}
