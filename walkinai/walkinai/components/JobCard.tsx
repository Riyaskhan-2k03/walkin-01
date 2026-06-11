"use client";

import Link from "next/link";
import type { Job } from "@/types";
import { matchedSkills, missingSkills } from "@/lib/matching";

interface JobCardProps {
  job: Job;
  score?: number | null;
  userSkills?: string[];
  href?: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function badgeStyle(score: number): string {
  if (score >= 70) return "bg-emerald-50 text-emerald-800 border-emerald-200";
  if (score >= 40) return "bg-amber-50 text-amber-800 border-amber-200";
  return "bg-gray-100 text-gray-600 border-gray-200";
}

export default function JobCard({
  job,
  score,
  userSkills = [],
  href,
}: JobCardProps) {
  const matched = userSkills.length ? matchedSkills(userSkills, job.skills) : [];
  const missing = userSkills.length ? missingSkills(userSkills, job.skills) : [];

  const card = (
    <div className="bg-white border border-gray-100 rounded-xl p-4 hover:border-gray-300 transition-colors cursor-pointer">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-500 mb-0.5">{job.company}</p>
          <h3 className="font-medium text-gray-900 truncate">{job.role}</h3>
        </div>
        {score != null && (
          <span
            className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-lg border ${badgeStyle(
              score
            )}`}
          >
            {score}% match
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
        <span>📍 {job.location}</span>
        <span>🗓 {formatDate(job.walkin_date)}</span>
        <span>🕘 {job.walkin_time}</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {job.skills.map((skill) => {
          const isMatched = matched
            .map((s) => s.toLowerCase())
            .includes(skill.toLowerCase());
          const isMissing =
            userSkills.length > 0 &&
            missing.map((s) => s.toLowerCase()).includes(skill.toLowerCase());
          return (
            <span
              key={skill}
              className={`text-xs px-2.5 py-0.5 rounded-full border ${
                isMatched
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : isMissing
                  ? "bg-gray-50 text-gray-400 border-gray-200"
                  : "bg-gray-50 text-gray-600 border-gray-200"
              }`}
            >
              {skill}
            </span>
          );
        })}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{card}</Link>;
  }

  return card;
}
