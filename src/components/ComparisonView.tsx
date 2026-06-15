import React from "react";
import { DecisionReport } from "../types";
import { BarChart3 } from "lucide-react";

interface ComparisonViewProps {
  report: DecisionReport;
}

export default function ComparisonView({ report }: ComparisonViewProps) {
  const comparison = report.comparison;

  const renderScore = (score: number) => {
    return (
      <div className="w-7 h-7 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-mono font-bold text-xs text-slate-800 shrink-0">
        {score}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        
        {/* Header row */}
        <div id="comparison-hdr" className="grid grid-cols-1 md:grid-cols-12 gap-4 border-b border-slate-200 pb-4 mb-4 items-center">
          <div className="md:col-span-4">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> DIMENSIONS / CRITERIA
            </h4>
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
            <span className="text-[10px] font-bold text-slate-750 uppercase tracking-wider shrink-0">Option A: {report.optionA}</span>
          </div>
          <div className="md:col-span-4 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-slate-500 rounded-full"></div>
            <span className="text-[10px] font-bold text-slate-750 uppercase tracking-wider shrink-0">Option B: {report.optionB}</span>
          </div>
        </div>

        {/* Content rows */}
        <div className="divide-y divide-slate-100">
          {comparison.map((crit) => (
            <div 
              key={crit.id} 
              id={`criteria-${crit.id}`} 
              className="grid grid-cols-1 md:grid-cols-12 gap-5 py-5 items-start first:pt-2 last:pb-2"
            >
              
              {/* Criterion Name */}
              <div className="md:col-span-4 pr-4">
                <h5 className="text-[13px] font-semibold text-slate-900 leading-snug">
                  {crit.criterionName}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed font-sans">
                  {crit.description}
                </p>
              </div>

              {/* Option A Score & Explanation */}
              <div className="md:col-span-4 flex gap-3 items-start">
                {renderScore(crit.optionAScore)}
                <div className="flex-1">
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-1 max-w-[100px]">
                    <div 
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${crit.optionAScore * 10}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed font-sans">
                    {crit.optionAExplanation}
                  </p>
                </div>
              </div>

              {/* Option B Score & Explanation */}
              <div className="md:col-span-4 flex gap-3 items-start">
                {renderScore(crit.optionBScore)}
                <div className="flex-1">
                  <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden mt-1 max-w-[100px]">
                    <div 
                      className="h-full bg-slate-500 rounded-full"
                      style={{ width: `${crit.optionBScore * 10}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed font-sans">
                    {crit.optionBExplanation}
                  </p>
                </div>
              </div>

            </div>
          ))}

          {comparison.length === 0 && (
            <div className="text-center py-10 font-sans italic text-xs text-slate-400">
              No comparative criteria dimension blocks loaded.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
