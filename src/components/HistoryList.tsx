import React from "react";
import { DecisionReport } from "../types";
import { History, Trash2, Calendar, LayoutGrid, Award, Check } from "lucide-react";

interface HistoryListProps {
  history: DecisionReport[];
  currentReportId: string | null;
  onSelect: (report: DecisionReport) => void;
  onDelete: (id: string) => void;
  onLoadDemo: () => void;
}

export default function HistoryList({
  history,
  currentReportId,
  onSelect,
  onDelete,
  onLoadDemo,
}: HistoryListProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
          <History className="w-4 h-4 text-slate-800" />
          History Log ({history.length})
        </h3>
        <button
          id="btn-load-demo-history"
          onClick={onLoadDemo}
          className="text-[9px] font-bold uppercase tracking-wider text-slate-700 bg-white border border-slate-200 px-2.5 py-1.5 rounded-md hover:bg-slate-50 transition"
        >
          Demo Dilemma
        </button>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[350px] md:max-h-[500px] space-y-3 pr-1 mt-4">
        {history.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400 font-sans italic space-y-2">
            <p>No previous tiebreakers found.</p>
            <p className="text-[10px] text-slate-300">Run a brand new decision above or click 'Demo Dilemma' to load a sample Sandbox!</p>
          </div>
        ) : (
          history.map((report) => {
            const isActive = report.id === currentReportId;
            const date = new Date(report.timestamp);
            const formattedDate = date.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div
                key={report.id}
                id={`history-item-${report.id}`}
                className={`group p-3.5 rounded-lg border transition relative flex justify-between items-start gap-4 ${
                  isActive
                    ? "bg-slate-900 border-slate-900 text-white shadow-xs"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/60"
                }`}
              >
                <div
                  className="flex-1 cursor-pointer pr-4"
                  onClick={() => onSelect(report)}
                >
                  <h4 className={`text-xs font-semibold leading-tight line-clamp-2 ${isActive ? "text-white" : "text-slate-800"}`}>
                    {report.title}
                  </h4>
                  
                  <div className="flex items-center gap-1.5 mt-2 text-[9px] text-slate-400 font-mono">
                    <Calendar className="w-2.5 h-2.5" />
                    <span>{formattedDate}</span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-2 shrink-0">
                    <span className={`text-[8px] font-mono font-semibold px-1.5 py-0.5 rounded ${isActive ? "bg-white/10 text-slate-300" : "bg-slate-200/60 text-slate-600"}`}>
                      {report.optionA.length > 15 ? report.optionA.substring(0, 15) + "..." : report.optionA}
                    </span>
                    <span className="text-[8px] text-slate-400 font-mono">vs</span>
                    <span className={`text-[8px] font-mono font-semibold px-1.5 py-0.5 rounded ${isActive ? "bg-white/10 text-slate-300" : "bg-slate-200/60 text-slate-600"}`}>
                      {report.optionB.length > 15 ? report.optionB.substring(0, 15) + "..." : report.optionB}
                    </span>
                  </div>
                </div>

                <button
                  id={`delete-history-${report.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(report.id);
                  }}
                  className={`p-1.5 rounded opacity-0 group-hover:opacity-100 transition self-center ${
                    isActive
                      ? "text-slate-400 hover:text-rose-450 hover:bg-white/10"
                      : "text-slate-400 hover:text-rose-600 hover:bg-slate-200"
                  }`}
                  title="Delete log"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
