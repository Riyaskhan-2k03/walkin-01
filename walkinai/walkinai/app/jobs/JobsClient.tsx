"use client";

import { useState, useEffect, useMemo } from "react";
import JobCard from "@/components/JobCard";
import { calculateMatch } from "@/lib/matching";
import type { Job } from "@/types";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "tech", label: "Tech" },
  { key: "bpo", label: "BPO / Support" },
  { key: "finance", label: "Finance" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default function JobsClient({ jobs }: { jobs: Job[] }) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [userSkills, setUserSkills] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("walkinai_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed.skills)) setUserSkills(parsed.skills);
      }
    } catch {
      // ignore
    }
  }, []);

  const filtered = useMemo(() => {
    let result = [...jobs];
    const today = new Date().toISOString().split("T")[0];

    if (filter === "today") result = result.filter((j) => j.walkin_date === today);
    else if (filter !== "all") result = result.filter((j) => j.category === filter);

    // Sort by match score if user has a resume on file
    if (userSkills.length) {
      result.sort(
        (a, b) =>
          calculateMatch(userSkills, b.skills) -
          calculateMatch(userSkills, a.skills)
      );
    }

    return result;
  }, [jobs, filter, userSkills]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold text-gray-900">Walk-in drives</h1>
        <span className="text-sm text-gray-400">{filtered.length} listings</span>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 flex-wrap mb-5">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${
              filter === key
                ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-medium"
                : "bg-white border-gray-200 text-gray-600 hover:border-gray-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {userSkills.length > 0 && (
        <p className="text-xs text-gray-400 mb-4">
          ✓ Sorted by match with your {userSkills.length} skills on file
        </p>
      )}

      {filtered.length > 0 ? (
        <div className="grid gap-3">
          {filtered.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              score={
                userSkills.length
                  ? calculateMatch(userSkills, job.skills)
                  : undefined
              }
              userSkills={userSkills}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400 border border-dashed border-gray-200 rounded-xl">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-sm">No walk-ins match this filter right now.</p>
        </div>
      )}
    </div>
  );
}
