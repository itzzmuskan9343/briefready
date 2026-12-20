export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';

export type RequirementCategory =
  | 'Deliverable'
  | 'Feature'
  | 'Timeline'
  | 'Content'
  | 'Budget'
  | 'Constraint'
  | 'Responsibility'
  | 'Definition of Done';

export interface RequirementItem {
  id: string;
  category: RequirementCategory;
  title: string;
  status: RequirementStatus;
  quote?: string; // Exact phrase from the pasted request (for confirmed/unclear)
  note: string;   // Explanation or what needs clarification
}

export interface VagueTermFlag {
  term: string;
  quote: string;
  risk: string;
  question: string;
}

export interface ClientQuestion {
  id: string;
  priority: 'High' | 'Medium' | 'Low';
  category: RequirementCategory;
  question: string;
  reason: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  status: 'confirmed' | 'tbc'; // tbc = To be confirmed
  checked: boolean;
}

export interface BriefAnalysis {
  originalRequest: string;
  summaryTitle: string;
  requirements: RequirementItem[];
  vagueTerms: VagueTermFlag[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
  editableBrief: string;
  analyzedAt: string;
}
