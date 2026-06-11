export interface User {
  id: string;
  name: string;
  email: string;
  resume_url: string | null;
  skills: string[];
  created_at?: string;
}

export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  venue: string;
  walkin_date: string; // ISO date string e.g. "2026-06-11"
  walkin_time: string; // e.g. "9 AM – 2 PM"
  skills: string[];
  category: "tech" | "bpo" | "finance" | "operations" | "other";
  description?: string;
}

export interface Match {
  id: string;
  user_id: string;
  job_id: string;
  score: number;
  job?: Job;
}

export interface ResumeParseResult {
  skills: string[];
  raw_text: string;
}
