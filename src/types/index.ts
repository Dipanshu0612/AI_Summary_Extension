export interface CRMConfig {
  apiUrl: string;
  headers: Record<string, string>;
  cookies: string;
  teamMemberIds: string[];
  clientName: string;
  openAiApiKey: string;
  openAiModel: string;
}

export interface TimesheetEntry {
  date: string;
  user: string;
  comments: string;
  hours: number;
}

export interface GeneratedReport {
  content: string;
  date: string;
}
