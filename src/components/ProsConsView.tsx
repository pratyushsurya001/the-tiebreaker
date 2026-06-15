import React, { useState } from "react";
import { DecisionReport, ProConItem } from "../types";
import { Plus, Trash2, ShieldAlert, Zap, AlertTriangle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProsConsViewProps {
  report: DecisionReport;
  onUpdateReport: (updated: DecisionReport) => void;
}

export default function ProsConsView({ report, onUpdateReport }: ProsConsViewProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newText, setNewText] = useState("");
  const [newScore, setNewScore] = useState(3);
  const [addingTo, setAddingTo] = useState<{ option: "optionA" | "optionB"; type: "pros" | "cons" } | null>(null);

  const updateWeight = (optionKey: "optionA" | "optionB", type: "pros" | "cons", itemId: string, newWeight: number) => {
    const updated = { ...report };
    const items = updated.pros_cons[optionKey][type];
    const index = items.findIndex((item) => item.id === itemId);
    if (index !== -1) {
      items[index] = { ...items[index], score: newWeight };
      onUpdateReport(updated);
    }
  };

  const deleteItem = (optionKey: "optionA" | "optionB", type: "pros" | "cons", itemId: string) => {
    const updated = { ...report };
    updated.pros_cons[optionKey][type] = updated.pros_cons[optionKey][type].filter((item) => item.id !== itemId);
    onUpdateReport(updated);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingTo || !newTitle.trim()) return;

    const newItem: ProConItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      text: newText.trim() || "User formulated custom element.",
      score: newScore,
    };

    const updated = { ...report };
    updated.pros_cons[addingTo.option][addingTo.type] = [
      ...updated.pros_cons[addingTo.option][addingTo.type],
      newItem,
    ];

    onUpdateReport(updated);
    setNewTitle("");
    setNewText("");
    setNewScore(3);
    setAddingTo(null);
  };

  const getWeightColor = (score: number, type: "pros" | "cons") => {
    if (type === "pros") {
      return "bg-emerald-50 text-emerald-800 border border-emerald-100";
    } else {
      return "bg-rose-50 text-rose-800 border border-rose-100";
    }
  };

  const renderSection = (optionKey: "optionA" | "optionB", type: "pros" | "cons") => {
    const option = report.pros_cons[optionKey];
    const items = option[type];
    const isPros = type === "pros";
    const optionName = optionKey === "optionA" ? report.optionA : report.optionB;

    return (
      <div className="flex-1 min-w-[280px] bg-slate-50 rounded-xl p-5 border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h4 className={`text-xs font-bold tracking-wider uppercase ${isPros ? "text-emerald-700" : "text-rose-700"} flex items-center gap-1.5`}>
            {isPros ? <Zap className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            {isPros ? "Pros" : "Cons"} ({items.length})
          </h4>
          <button
            id={`btn-add-${optionKey}-${type}`}
            onClick={() => setAddingTo({ option: optionKey, type })}
            className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-md flex items-center gap-1 transition ${
              isPros
                ? "bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200"
                : "bg-white hover:bg-rose-50 text-rose-700 border border-slate-200"
            }`}
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>

        <AnimatePresence initial={false}>
          {items.length === 0 ? (
            <div className="text-center py-8 text-[11px] text-slate-400 font-sans italic">
              No list items yet. Click Add to insert yours.
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  id={`item-${item.id}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col gap-2.5 transition relative overflow-hidden"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h5 className="text-[12px] font-semibold text-slate-900 leading-tight">
                        {item.title}
                      </h5>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                    <button
                      id={`delete-btn-${item.id}`}
                      onClick={() => deleteItem(optionKey, type, item.id)}
                      className="text-slate-300 hover:text-rose-600 transition p-1 rounded hover:bg-slate-50 shrink-0"
                      title="Remove factor"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Slider and Badge */}
                  <div className="flex items-center justify-between gap-3 mt-1.5 pt-2 border-t border-slate-100">
                    <div className="flex-1 flex items-center gap-2">
                      <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Weight:</span>
                      <input
                        id={`slider-${item.id}`}
                        type="range"
                        min="1"
                        max="5"
                        value={item.score}
                        onChange={(e) => updateWeight(optionKey, type, item.id, parseInt(e.target.value))}
                        className={`h-1 cursor-pointer w-full accent-slate-800 bg-slate-100 rounded-full`}
                      />
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${getWeightColor(item.score, type)}`}>
                      {item.score}★
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Introduction note */}
      <div className="bg-slate-50 border border-slate-150 rounded-lg p-5 flex gap-3 text-xs leading-relaxed text-slate-650 items-start">
        <ShieldAlert className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
        <div>
          <span className="font-semibold text-slate-850 italic">Weights Sandbox:</span> Fine-tune individual factor weights directly below. Customizing these priorities recomputes the global bias calculations on-the-fly inside the AI Verdict view.
        </div>
      </div>

      <div className="space-y-8">
        {/* Option A Block */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">ALTERNATIVE A</span>
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">{report.pros_cons.optionA.name}</h3>
          </div>
          <div className="flex flex-col lg:flex-row gap-5">
            {renderSection("optionA", "pros")}
            {renderSection("optionA", "cons")}
          </div>
        </div>

        {/* Option B Block */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">ALTERNATIVE B</span>
            <h3 className="text-lg font-semibold text-slate-900 tracking-tight">{report.pros_cons.optionB.name}</h3>
          </div>
          <div className="flex flex-col lg:flex-row gap-5">
            {renderSection("optionB", "pros")}
            {renderSection("optionB", "cons")}
          </div>
        </div>
      </div>

      {/* Add Factor Dialog Modal */}
      <AnimatePresence>
        {addingTo && (
          <div id="add-factor-modal-overlay" className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              id="add-factor-modal"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl p-6 shadow-xl max-w-md w-full border border-slate-105"
            >
              <h4 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-3">
                Add Custom {addingTo.type === "pros" ? "Pro Factor" : "Con Factor"}
              </h4>
              <p className="text-xs text-slate-500 mb-4 font-sans">
                For item: <span className="font-semibold text-slate-700"> {addingTo.option === "optionA" ? report.optionA : report.optionB}</span>
              </p>

              <form onSubmit={handleAddItem} className="space-y-4">
                <div>
                  <label htmlFor="factor-title" className="block text-xs font-bold text-slate-600 mb-1">
                    Factor Name / Claim
                  </label>
                  <input
                    id="factor-title"
                    type="text"
                    required
                    maxLength={50}
                    placeholder="e.g., Saves 2 hours of travel time every week"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800 transition"
                  />
                </div>

                <div>
                  <label htmlFor="factor-text" className="block text-xs font-bold text-slate-600 mb-1">
                    Context Details (optional)
                  </label>
                  <textarea
                    id="factor-text"
                    placeholder="e.g., Calculated using Google Maps commute logs against previous transit rates."
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    rows={2}
                    className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:border-slate-800 transition resize-none"
                  ></textarea>
                </div>

                <div>
                  <label htmlFor="factor-weight-slider" className="block text-xs font-bold text-slate-600 mb-1.5 flex justify-between">
                    <span>Priority / Importance:</span>
                    <span className="font-bold text-indigo-600">{newScore} ★</span>
                  </label>
                  <div className="flex gap-3 items-center">
                    <span className="text-[10px] text-slate-400">Low</span>
                    <input
                      id="factor-weight-slider"
                      type="range"
                      min="1"
                      max="5"
                      value={newScore}
                      onChange={(e) => setNewScore(parseInt(e.target.value))}
                      className="flex-1 accent-indigo-600 cursor-pointer h-1 rounded"
                    />
                    <span className="text-[10px] text-slate-400">Critical</span>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-4">
                  <button
                    id="btn-add-factor-cancel"
                    type="button"
                    onClick={() => setAddingTo(null)}
                    className="flex-1 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    id="btn-add-factor-confirm"
                    type="submit"
                    className="flex-1 py-2 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-850 transition"
                  >
                    Confirm & Insert
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
