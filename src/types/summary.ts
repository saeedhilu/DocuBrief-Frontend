export interface SummarySection {
  heading: string;
  content: string;
  pageRange: string;
}

export interface DocumentSummary {
  documentId: string;
  executiveSummary: string;
  keyTakeaways: string[];
  sections: SummarySection[];
  actionItems: string[];
  topics: string[];
  modelUsed: string;
  tokensUsed: number;
  processingTimeSeconds: number;
  generatedAt: string;
}
