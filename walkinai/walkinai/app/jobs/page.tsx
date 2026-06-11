import { supabase } from "@/lib/supabase";
import JobsClient from "./JobsClient";
import type { Job } from "@/types";

export const metadata = { title: "Jobs — WalkInAI" };
export const revalidate = 60; // ISR — refresh every 60 seconds

async function getJobs(): Promise<Job[]> {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .gte("walkin_date", today)
    .order("walkin_date", { ascending: true });

  if (error) {
    console.error("getJobs:", error.message);
    return [];
  }
  return data as Job[];
}

export default async function JobsPage() {
  const jobs = await getJobs();
  return <JobsClient jobs={jobs} />;
}
