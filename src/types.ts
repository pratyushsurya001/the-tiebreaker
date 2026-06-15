export interface ProConItem {
  id: string;
  title: string;
  text: string;
  score: number; // 1 to 5
}

export interface OptionAnalysis {
  name: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface ProsConsData {
  optionA: OptionAnalysis;
  optionB: OptionAnalysis;
}

export interface SwotItem {
  id: string;
  title: string;
  description: string;
  score: number; // 1 to 5
}

export interface SwotData {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface ComparisonCriterion {
  id: string;
  criterionName: string;
  description: string;
  optionAScore: number; // 1 to 10
  optionBScore: number; // 1 to 10
  optionAExplanation: string;
  optionBExplanation: string;
}

export interface VerdictData {
  recommendedOption: string;
  ratio: number; // 0 to 100
  logic: string;
  riskMitigation: string;
  nextSteps: string[];
  gutCheckQuestion: string;
}

export interface DecisionReport {
  id: string;
  title: string;
  description: string;
  optionA: string;
  optionB: string;
  timestamp: string;
  overview: string;
  pros_cons: ProsConsData;
  swot: SwotData;
  comparison: ComparisonCriterion[];
  verdict: VerdictData;
  customWeights?: Record<string, number>; // stores user-adjusted weight ratings (1 to 5) for pros/cons/SWOT
}
