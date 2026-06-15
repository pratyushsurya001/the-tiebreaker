import React, { useState, useEffect } from "react";
import { DecisionReport } from "./types";
import { DEMO_DECISION } from "./demoData";
import HistoryList from "./components/HistoryList";
import VerdictView from "./components/VerdictView";
import ProsConsView from "./components/ProsConsView";
import SwotView from "./components/SwotView";
import ComparisonView from "./components/ComparisonView";
import FatesDecisionView from "./components/FatesDecisionView";

// Lucide-react Icons
import {
  Sparkles,
  Scale,
  BrainCircuit,
  MessageSquare,
  HelpCircle,
  TrendingUp,
  Loader2,
  X,
  AlertCircle,
  CornerDownRight,
  User,
  ExternalLink
} from "lucide-react";

export default function App() {
  // Input Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");

  // App running states
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [error, setError] = useState<{ type: string; message: string } | null>(null);

  // Active Decision Report state
  const [activeReport, setActiveReport] = useState<DecisionReport | null>(null);
  
  // History lists state
  const [history, setHistory] = useState<DecisionReport[]>([]);

  // Active viewing tab state
  const [activeTab, setActiveTab] = useState<"verdict" | "proscons" | "swot" | "comparison" | "fate">("verdict");

  // Rotating loading steps for user suspense & engagement
  const loadingStages = [
    "Deliberating core dilemma factors...",
    "Brainstorming option pros and cons...",
    "Synthesizing 2x2 SWOT strategic grid...",
    "Cross-referencing feature criteria...",
    "Arbitrating final definitive verdict...",
  ];

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("the-tiebreaker-sessions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as DecisionReport[];
        setHistory(parsed);
        if (parsed.length > 0) {
          setActiveReport(parsed[0]);
        } else {
          // Default to the Demo dilemma for immediate visual context
          setActiveReport(DEMO_DECISION);
        }
      } catch (err) {
        console.error("Failed to parse saved sessions:", err);
      }
    } else {
      // Default to demo dilemma on first load
      setActiveReport(DEMO_DECISION);
    }
  }, []);

  // Save history change to localStorage
  const saveHistoryToStorage = (updatedList: DecisionReport[]) => {
    setHistory(updatedList);
    localStorage.setItem("the-tiebreaker-sessions", JSON.stringify(updatedList));
  };

  // Set up loading timers
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingStage(0);
      interval = setInterval(() => {
        setLoadingStage((prev) => (prev < loadingStages.length - 1 ? prev + 1 : prev));
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Submit new decision to the backend
  const handleAnalyzeDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          optionA: optionA.trim() || "Option A",
          optionB: optionB.trim() || "Option B",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "MISSING_API_KEY") {
          throw new Error("MISSING_API_KEY");
        }
        throw new Error(data.message || "Failed to generate decision analysis.");
      }

      // Add a clean generated ID and timestamp
      const newReport: DecisionReport = {
        ...data,
        id: `report-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        optionA: optionA.trim() || data.pros_cons.optionA.name || "Option A",
        optionB: optionB.trim() || data.pros_cons.optionB.name || "Option B",
        timestamp: new Date().toISOString(),
      };

      const updatedHistory = [newReport, ...history];
      saveHistoryToStorage(updatedHistory);
      setActiveReport(newReport);
      setActiveTab("verdict");

      // Reset Form fields
      setTitle("");
      setDescription("");
      setOptionA("");
      setOptionB("");
    } catch (err: any) {
      console.error("Submission failed:", err);
      if (err.message === "MISSING_API_KEY") {
        setError({
          type: "API_KEY_MISSING",
          message: "The Gemini API key is not configured yet. To connect the real AI, go to Settings > Secrets on the top-right in AI Studio and add GEMINI_API_KEY.",
        });
      } else {
        setError({
          type: "GENERAL_ERROR",
          message: err.message || "Something went wrong while connecting with the decision arbitration service.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Interactive dynamic math recalculation based on slide-weights
  const getDynamicDecisionIndex = () => {
    if (!activeReport) return { recommendedName: "", finalBiasRatio: 50, description: "" };

    const prosA = activeReport.pros_cons.optionA.pros;
    const consA = activeReport.pros_cons.optionA.cons;
    const prosB = activeReport.pros_cons.optionB.pros;
    const consB = activeReport.pros_cons.optionB.cons;

    const prosASum = prosA.reduce((sum, item) => sum + item.score, 0);
    const consASum = consA.reduce((sum, item) => sum + item.score, 0);
    const prosBSum = prosB.reduce((sum, item) => sum + item.score, 0);
    const consBSum = consB.reduce((sum, item) => sum + item.score, 0);

    const scoreA = (prosASum + consASum) > 0 ? (prosASum / (prosASum + consASum)) : 0.5;
    const scoreB = (prosBSum + consBSum) > 0 ? (prosBSum / (prosBSum + consBSum)) : 0.5;

    const diff = scoreA - scoreB; // -0.5 to +0.5 typically, up to -1.0 to +1.0
    
    // Smooth factor translation
    let finalRatio = Math.round(50 + (diff * 50));
    finalRatio = Math.min(Math.max(finalRatio, 0), 100);

    const optionAName = activeReport.optionA;
    const optionBName = activeReport.optionB;

    let recommendedName = "";
    let description = "";

    // Threshold offsets
    if (finalRatio > 53) {
      recommendedName = optionAName;
      description = `Based on your customized priority values, ${optionAName} emerges as the optimal choice with a logical bias of ${finalRatio}%.\n\nPros representing high weights include: "${prosA.find(p => p.score >= 4)?.title || 'Primary Benefits'}", and you have de-prioritized worries around: "${consA.find(c => c.score <= 2)?.title || 'Secondary Risks'}".`;
    } else if (finalRatio < 47) {
      recommendedName = optionBName;
      description = `With your adjusted weighting priorities, the balance points toward ${optionBName} at a ${100 - finalRatio}% dominance matrix.\n\nKey reasons highlighted center on: "${prosB.find(p => p.score >= 4)?.title || 'Alternative benefits'}", and your capacity to offset drawbacks related to "${consB.find(c => c.score <= 2)?.title || 'Tolerable risks'}".`;
    } else {
      // True Dead Heat / Tie!
      recommendedName = "Absolute Tie or Split Decision";
      description = `A true dead-heat was registered! Both options have equal utility values based on your custom weight metrics.\n\nAI advice: If analysis paralysis is holding you back, toggle to 'Fate's Break' to spin the decision wheel, or trust your gut-check question: "${activeReport.verdict.gutCheckQuestion}".`;
    }

    // Default back to AI logic if weights are exactly identical to original defaults (or let them custom play)
    if (prosASum === 0 && prosBSum === 0) {
      recommendedName = activeReport.verdict.recommendedOption;
      description = activeReport.verdict.logic;
      finalRatio = activeReport.verdict.ratio;
    }

    return { recommendedName, finalBiasRatio: finalRatio, description };
  };

  // Select item from history
  const handleSelectHistoryReport = (report: DecisionReport) => {
    setActiveReport(report);
    setActiveTab("verdict");
    setError(null);
  };

  // Delete item from history
  const handleDeleteHistoryReport = (id: string) => {
    const updated = history.filter((item) => item.id !== id);
    saveHistoryToStorage(updated);
    
    if (activeReport?.id === id) {
      if (updated.length > 0) {
        setActiveReport(updated[0]);
      } else {
        setActiveReport(DEMO_DECISION);
      }
    }
  };

  // Force-load the demo decision sandbox
  const handleLoadDemoDecision = () => {
    setActiveReport(DEMO_DECISION);
    setActiveTab("verdict");
    setError(null);
  };

  // Handle reporting back-updates (sliders or child forms)
  const handleUpdateReport = (updatedReport: DecisionReport) => {
    setActiveReport(updatedReport);
    
    // Sync with corresponding item in history log as well
    const index = history.findIndex((item) => item.id === updatedReport.id);
    if (index !== -1) {
      const updatedHistory = [...history];
      updatedHistory[index] = updatedReport;
      saveHistoryToStorage(updatedHistory);
    }
  };

  const dynamicRec = getDynamicDecisionIndex();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased overflow-x-hidden selection:bg-slate-900 selection:text-white">
      
      {/* Top clean utility navbar */}
      <header className="border-b border-slate-250 bg-white sticky top-0 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-widest uppercase text-slate-900 leading-none">The Tiebreaker</h1>
              <p className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-1">Decision Intelligence Workbench</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-mono font-bold tracking-wider uppercase px-2.5 py-1 rounded bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5">
              <BrainCircuit className="w-3 h-3 text-slate-500" /> Powered by Gemini
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* API Key warning message */}
        {error?.type === "API_KEY_MISSING" && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between max-w-4xl mx-auto">
            <div className="flex gap-3">
              <div className="p-2 bg-amber-100 text-amber-805 rounded mt-0.5 shrink-0 self-start">
                <AlertCircle className="w-4.5 h-4.5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">Connecting to Live Service (No API Key Detected)</h4>
                <p className="text-xs text-amber-700 leading-relaxed max-w-2xl font-sans">
                  {error.message}
                </p>
              </div>
            </div>
            
            <button
              id="warn-sandbox-btn"
              onClick={handleLoadDemoDecision}
              className="text-[10px] font-bold uppercase tracking-wider px-4 py-2 bg-slate-900 text-white rounded hover:bg-slate-800 transition shrink-0"
            >
              Play in Demo Sandbox Instead
            </button>
          </div>
        )}

        {/* General Error Banner */}
        {error && error.type !== "API_KEY_MISSING" && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 flex gap-3 max-w-4xl mx-auto items-center justify-between">
            <div className="flex gap-2.5 items-center">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <p className="text-xs font-semibold text-rose-900 font-sans">{error.message}</p>
            </div>
            <button 
              id="clear-err-btn"
              onClick={() => setError(null)} 
              className="p-1 rounded hover:bg-rose-100 text-rose-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-Column split workspace: Left input panel, Right dashboard overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (Inputs workbench & History list) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Decision workbench container */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <BrainCircuit className="w-4 h-4 text-slate-800" />
                <h2 className="text-xs font-bold text-slate-905 uppercase tracking-wider">Dilemma Workbench</h2>
              </div>

              {/* Form Input workspace */}
              <form onSubmit={handleAnalyzeDecision} className="space-y-4">
                <div>
                  <label htmlFor="decision-q" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
                    1. The Core Question / Dilemma
                  </label>
                  <textarea
                    id="decision-q"
                    required
                    rows={3}
                    maxLength={140}
                    placeholder="e.g., Should I launch a subscription coffee newsletter or focus entirely on my consultancy gig?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-md border border-slate-200 focus:outline-hidden focus:border-slate-800 transition placeholder-slate-400 font-sans resize-none"
                  ></textarea>
                </div>

                <div>
                  <label htmlFor="context-desc" className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
                    2. Background Context (Optional)
                  </label>
                  <textarea
                    id="context-desc"
                    rows={2}
                    maxLength={200}
                    placeholder="e.g., I have 10 hours a week spare, need $500/month extra revenue, coffee is my personal passion..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-xs px-3 py-2.5 rounded-md border border-slate-200 focus:outline-hidden focus:border-slate-800 transition placeholder-slate-400 font-sans resize-none"
                  ></textarea>
                </div>

                {/* Option split inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div>
                    <label htmlFor="opt-a" className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
                      Option A Name
                    </label>
                    <input
                      id="opt-a"
                      type="text"
                      maxLength={30}
                      placeholder="e.g., Newsletter"
                      value={optionA}
                      onChange={(e) => setOptionA(e.target.value)}
                      className="w-full text-xs px-3 py-1.5 rounded-md border border-slate-200 focus:outline-hidden focus:border-slate-800 transition placeholder-slate-350"
                    />
                  </div>
                  <div>
                    <label htmlFor="opt-b" className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">
                      Option B Name
                    </label>
                    <input
                      id="opt-b"
                      type="text"
                      maxLength={30}
                      placeholder="e.g., Consultancy"
                      value={optionB}
                      onChange={(e) => setOptionB(e.target.value)}
                      className="w-full text-xs px-3 py-1.5 rounded-md border border-slate-200 focus:outline-hidden focus:border-slate-800 transition placeholder-slate-350"
                    />
                  </div>
                </div>

                {/* Submit arbitration button */}
                <button
                  id="btn-run-arbitration"
                  type="submit"
                  disabled={loading || !title.trim()}
                  className="w-full py-2.5 bg-slate-900 border border-slate-900 text-white rounded-md text-[11px] font-bold uppercase tracking-widest hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-450 disabled:border-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                      <span>Arbitrating...</span>
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="w-4 h-4" />
                      <span>Deconstruct Dilemma</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sidebar history manager */}
            <HistoryList
              history={history}
              currentReportId={activeReport?.id || null}
              onSelect={handleSelectHistoryReport}
              onDelete={handleDeleteHistoryReport}
              onLoadDemo={handleLoadDemoDecision}
            />

          </div>

          {/* Right Column (Analysis Dashboard Output) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* If app is waiting/loading for backend report */}
            {loading ? (
              <div id="loading-card" className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center min-h-[480px] space-y-6">
                <div className="relative flex items-center justify-center w-16 h-16">
                  <div className="absolute inset-0 border border-slate-200 rounded-full animate-ping opacity-30"></div>
                  <div className="absolute w-10 h-10 border border-t-slate-900 border-l-slate-900 border-r-transparent border-b-transparent rounded-full animate-spin"></div>
                  <Scale className="w-4.5 h-4.5 text-slate-800 relative animate-pulse" />
                </div>
                
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest">Arbitration in progress</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto italic font-sans px-4">
                    {loadingStages[loadingStage]}
                  </p>
                </div>

                {/* Progress bar simulation for aesthetic */}
                <div className="w-full max-w-xs h-1 bg-slate-100 rounded-full overflow-hidden border border-slate-200 relative">
                  <div 
                    className="h-full bg-slate-900 transition-all duration-700"
                    style={{ width: `${((loadingStage + 1) / loadingStages.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            ) : activeReport ? (
              
              /* Active output dashboard content block */
              <div id="active-decision-board" className="space-y-6 animate-fade-in">
                
                {/* Board overview card */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 relative overflow-hidden">
                  <div className="flex gap-2.5 items-start">
                    <div className="p-2 bg-slate-100 border border-slate-200 rounded text-slate-800 shrink-0">
                      <Scale className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono font-bold tracking-widest text-slate-400 uppercase block">Cognitive Dilemma Docket</span>
                      <h2 className="text-base md:text-lg font-bold tracking-tight text-slate-900 leading-tight mt-1">
                        {activeReport.title}
                      </h2>
                      {activeReport.description && (
                        <p className="text-xs text-slate-500 mt-2 font-sans italic leading-relaxed">
                          "{activeReport.description}"
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg text-xs text-slate-650 pt-3 relative">
                    <CornerDownRight className="w-4 h-4 text-slate-450 absolute left-4 top-3.5" />
                    <div className="pl-6 font-sans leading-relaxed">
                      {activeReport.overview}
                    </div>
                  </div>
                </div>

                {/* Dashboard Tabs Segment Controller with micro-motion */}
                <div id="segment-ctrl" className="flex overflow-x-auto whitespace-nowrap bg-slate-200/60 border border-slate-200 p-1 rounded-lg gap-1">
                  
                  <button
                    id="tab-verdict"
                    onClick={() => setActiveTab("verdict")}
                    className={`flex-1 py-1.5 px-3 rounded-md text-[11px] font-bold tracking-wide transition uppercase ${
                      activeTab === "verdict" 
                        ? "bg-white text-slate-900 shadow-xs border border-slate-205" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    AI Verdict
                  </button>

                  <button
                    id="tab-proscons"
                    onClick={() => setActiveTab("proscons")}
                    className={`flex-1 py-1.5 px-3 rounded-md text-[11px] font-bold tracking-wide transition uppercase ${
                      activeTab === "proscons" 
                        ? "bg-white text-slate-900 shadow-xs border border-slate-205" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Pros vs Cons
                  </button>

                  <button
                    id="tab-swot"
                    onClick={() => setActiveTab("swot")}
                    className={`flex-1 py-1.5 px-3 rounded-md text-[11px] font-bold tracking-wide transition uppercase ${
                      activeTab === "swot" 
                        ? "bg-white text-slate-900 shadow-xs border border-slate-205" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    SWOT Matrix
                  </button>

                  <button
                    id="tab-comparison"
                    onClick={() => setActiveTab("comparison")}
                    className={`flex-1 py-1.5 px-3 rounded-md text-[11px] font-bold tracking-wide transition uppercase ${
                      activeTab === "comparison" 
                        ? "bg-white text-slate-900 shadow-xs border border-slate-205" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Comparison Table
                  </button>

                  <button
                    id="tab-fate"
                    onClick={() => setActiveTab("fate")}
                    className={`flex-1 py-1.5 px-3 rounded-md text-[11px] font-bold tracking-wide transition uppercase relative ${
                      activeTab === "fate" 
                        ? "bg-white text-slate-900 shadow-xs border border-slate-205" 
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Fate's Break
                    <span className="absolute top-1.5 right-2 w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse"></span>
                  </button>

                </div>

                {/* Sub-panels display selection mapping */}
                <div id="tab-panels" className="animate-fade-in-up duration-300">
                  {activeTab === "verdict" && (
                    <VerdictView report={activeReport} dynamicRecommendation={dynamicRec} />
                  )}

                  {activeTab === "proscons" && (
                    <ProsConsView report={activeReport} onUpdateReport={handleUpdateReport} />
                  )}

                  {activeTab === "swot" && (
                    <SwotView report={activeReport} />
                  )}

                  {activeTab === "comparison" && (
                    <ComparisonView report={activeReport} />
                  )}

                  {activeTab === "fate" && (
                    <FatesDecisionView report={activeReport} />
                  )}
                </div>

              </div>
            ) : (
              
              /* Fallback splash screen */
              <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center min-h-[400px]">
                <Scale className="w-10 h-10 text-slate-300 mb-3" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Empty Workbench</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  Specify a core dilemma on the left workspace, or click Demo Dilemma to generate realistic sandbox parameters.
                </p>
              </div>
            )}

          </div>

        </div>

      </main>

      <footer className="mt-16 border-t border-slate-200 bg-white/60 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4 font-mono">
          <div>
            <span>© 2026 The Tiebreaker. Designed with high-contrast minimalism.</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-slate-700 transition cursor-help">Terms</span>
            <span className="hover:text-slate-705 transition cursor-help">Privacy</span>
            <span className="hover:text-slate-705 transition cursor-help">Disclaimer</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
