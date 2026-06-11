"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import JobCard from "@/components/JobCard";
import { calculateMatch } from "@/lib/matching";
import type { Job } from "@/types";

interface StoredUser {
  user_id: string;
  name: string;
  email: string;
  skills: string[];
}

interface ScoredJob extends Job {
  score: number;
}

export default function DashboardPage() {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [jobs, setJobs] = useState<ScoredJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const stored = localStorage.getItem("walkinai_user");
        if (!stored) { setLoading(false); return; }

        const parsedUser: StoredUser = JSON.parse(stored);
        setUser(parsedUser);

        const today = new Date().toISOString().split("T")[0];
        const res = await fetch(
          `/api/match?user_id=${parsedUser.user_id}&from=${today}`
        );

        if (res.ok) {
          const { matches } = await res.json();
          const scored: ScoredJob[] = (matches as { job: Job; score: number }[])
            .filter((m) => m.job)
            .map((m) => ({ ...m.job, score: m.score }))
            .sort((a, b) => b.score - a.score);
          setJobs(scored);
        } else {
          // Fallback: calculate scores locally from the skills we have stored
          const allJobsRes = await fetch("/api/jobs");
          if (allJobsRes.ok) {
            const allJobs: Job[] = await allJobsRes.json();
            const scored = allJobs
              .map((j) => ({
                ...j,
                score: calculateMatch(parsedUser.skills, j.skills),
              }))
              .sort((a, b) => b.score - a.score);
            setJobs(scored);
          }
        }
      } catch (err) {
        console.error("dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-400 py-12 justify-center">
        <span className="w-4 h-4 border-2 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        Loading your dashboard…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">📄</p>
        <h2 className="text-xl font-medium text-gray-900 mb-2">
          No resume yet
        </h2>
        <p className="text-gray-500 mb-6 text-sm">
          Upload your resume to see personalised match scores.
        </p>
        <Link
          href="/upload"
          className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
        >
          Upload resume
        </Link>
      </div>
    );
  }

  const topScore = jobs[0]?.score ?? 0;
  const goodMatches = jobs.filter((j) => j.score >= 40).length;

  return (
    <div>
      {/* Profile header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm">
          {user.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{user.name}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
        <Link
          href="/upload"
          className="ml-auto text-sm text-emerald-600 hover:underline"
        >
          Update resume
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { num: goodMatches, label: "Strong matches" },
          { num: `${topScore}%`, label: "Top match score" },
          { num: user.skills.length, label: "Skills on file" },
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

      {/* Skills */}
      <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6">
        <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-3">
          Your skills
        </p>
        <div className="flex flex-wrap gap-1.5">
          {user.skills.map((s) => (
            <span
              key={s}
              className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Top matches */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-medium text-gray-900">Your top matches</h2>
        <Link href="/jobs" className="text-sm text-emerald-600 hover:underline">
          All jobs →
        </Link>
      </div>

      {jobs.length > 0 ? (
        <div className="grid gap-3">
          {jobs.slice(0, 6).map((job) => (
            <JobCard
              key={job.id}
              job={job}
              score={job.score}
              userSkills={user.skills}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400 border border-dashed border-gray-200 rounded-xl">
          <p className="text-sm">No walk-ins available right now. Check back soon.</p>
        </div>
      )}
    </div>
  );
}
