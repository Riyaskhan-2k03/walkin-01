import Link from "next/link";
import { supabase } from "@/lib/supabase";
import JobCard from "@/components/JobCard";
import type { Job } from "@/types";

async function getTodaysJobs(): Promise<Job[]> {
  const today = new Date().toISOString().split("T")[0];
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("walkin_date", today)
    .order("company");

  if (error) {
    console.error("getTodaysJobs:", error.message);
    return [];
  }
  return data as Job[];
}

async function getStats() {
  const today = new Date().toISOString().split("T")[0];

  const [{ count: activeJobs }, { count: totalUsers }, { count: companies }] =
    await Promise.all([
      supabase
        .from("jobs")
        .select("*", { count: "exact", head: true })
        .gte("walkin_date", today),
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase
        .from("jobs")
        .select("company", { count: "exact", head: true })
        .gte("walkin_date", today),
    ]);

  return {
    activeJobs: activeJobs ?? 0,
    totalUsers: totalUsers ?? 0,
    companies: companies ?? 0,
  };
}

export default async function HomePage() {
  const [todaysJobs, stats] = await Promise.all([getTodaysJobs(), getStats()]);

  return (
    <div>
      {/* Hero */}
      <section className="text-center py-14 px-4">
        <h1 className="text-4xl font-semibold text-gray-900 leading-tight mb-3">
          Find walk-in drives that match{" "}
          <em className="not-italic text-emerald-600">your skills</em>
        </h1>
        <p className="text-gray-500 text-lg max-w-md mx-auto mb-8">
          Upload your resume once. We match you to nearby walk-in drives
          instantly — no cover letters, no waiting.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link
            href="/upload"
            className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Upload resume
          </Link>
          <Link
            href="/jobs"
            className="bg-white text-gray-700 border border-gray-200 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Browse all jobs
          </Link>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-10">
        {[
          { num: stats.activeJobs, label: "Active walk-ins" },
          { num: stats.totalUsers.toLocaleString(), label: "Resumes matched" },
          { num: stats.companies, label: "Companies hiring" },
        ].map(({ num, label }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-gray-100 p-4 text-center"
          >
            <p className="text-2xl font-semibold text-emerald-600">{num}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Today's walk-ins */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-medium text-gray-900">Today&apos;s walk-ins</h2>
        <Link href="/jobs" className="text-sm text-emerald-600 hover:underline">
          View all →
        </Link>
      </div>

      {todaysJobs.length > 0 ? (
        <div className="grid gap-3">
          {todaysJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400 border border-dashed border-gray-200 rounded-xl">
          <p className="text-3xl mb-2">📭</p>
          <p className="text-sm">No walk-ins today. Check back tomorrow.</p>
        </div>
      )}
    </div>
  );
}
