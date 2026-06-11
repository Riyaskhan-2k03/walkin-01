import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { calculateMatch } from "@/lib/matching";
import type { Job } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, skills, resume_url } = body as {
      name: string;
      email: string;
      skills: string[];
      resume_url?: string;
    };

    if (!name || !email || !skills?.length) {
      return NextResponse.json(
        { error: "name, email, and skills are required" },
        { status: 400 }
      );
    }

    // Upsert user (update skills if email already exists)
    const { data: user, error: userError } = await supabase
      .from("users")
      .upsert(
        { name, email, skills, resume_url: resume_url ?? null },
        { onConflict: "email" }
      )
      .select()
      .single();

    if (userError || !user) {
      console.error("[match] user upsert error:", userError);
      return NextResponse.json(
        { error: "Failed to save user profile" },
        { status: 500 }
      );
    }

    // Fetch all active jobs (from today onward)
    const today = new Date().toISOString().split("T")[0];
    const { data: jobs, error: jobsError } = await supabase
      .from("jobs")
      .select("*")
      .gte("walkin_date", today);

    if (jobsError) {
      console.error("[match] jobs fetch error:", jobsError);
      return NextResponse.json(
        { error: "Failed to fetch jobs" },
        { status: 500 }
      );
    }

    // Compute scores and upsert matches
    const matchRows = (jobs as Job[]).map((job) => ({
      user_id: user.id,
      job_id: job.id,
      score: calculateMatch(skills, job.skills),
    }));

    const { error: matchError } = await supabase
      .from("matches")
      .upsert(matchRows, { onConflict: "user_id,job_id" });

    if (matchError) {
      console.error("[match] match upsert error:", matchError);
      // Non-fatal — return results anyway
    }

    // Return sorted matches with full job data
    const enriched = matchRows
      .map((m) => ({
        ...m,
        job: (jobs as Job[]).find((j) => j.id === m.job_id),
      }))
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      user_id: user.id,
      matches: enriched,
    });
  } catch (err) {
    console.error("[match]", err);
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}
