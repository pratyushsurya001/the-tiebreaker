import React from "react";
import { DecisionReport, SwotItem } from "../types";
import { Target, ZapOff, TrendingUp, AlertOctagon, HelpCircle } from "lucide-react";

interface SwotViewProps {
  report: DecisionReport;
}

export default function SwotView({ report }: SwotViewProps) {
  const swot = report.swot;

  const renderStars = (score: number) => {
    return (
      <div className="flex gap-0.5 text-xs">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={`w-1 h-1 rounded-full ${i < score ? "bg-slate-700" : "bg-slate-200"}`}
          ></span>
        ))}
      </div>
    );
  };

  const renderBlock = (
    title: string,
    items: SwotItem[],
    accentColor: string,
    borderColorClass: string
  ) => {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col min-h-[220px]">
        <h3 className={`text-xs font-bold ${accentColor} uppercase tracking-widest mb-4`}>
          {title}
        </h3>
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className={`border-l-2 ${borderColorClass} pl-3 py-0.5`}>
              <div className="flex justify-between items-start gap-3">
                <span className="text-xs font-semibold text-slate-900 leading-snug">
                  {item.title}
                </span>
                {renderStars(item.score)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
          {items.length === 0 && (
            <p className="text-xs text-slate-450 italic">No factors identified in this aspect.</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Intro info box */}
      <div className="bg-slate-50 border border-slate-150 rounded-lg p-5 flex gap-3 text-xs leading-relaxed text-slate-650 items-start">
        <HelpCircle className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-800 italic">Strategic Perspective Note:</span> Modern decision logic separates short-term trade-offs from structural long-term landscape variables. SWOT enables strategic stress testing of option resilience.
        </div>
      </div>

      {/* 2x2 SWOT grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths */}
        {renderBlock(
          "Strengths",
          swot.strengths,
          "text-emerald-600",
          "border-emerald-100"
        )}

        {/* Weaknesses */}
        {renderBlock(
          "Weaknesses",
          swot.weaknesses,
          "text-amber-600",
          "border-amber-100"
        )}

        {/* Opportunities */}
        {renderBlock(
          "Opportunities",
          swot.opportunities,
          "text-indigo-600",
          "border-indigo-100"
        )}

        {/* Threats */}
        {renderBlock(
          "Threats",
          swot.threats,
          "text-rose-600",
          "border-rose-100"
        )}

      </div>
    </div>
  );
}
