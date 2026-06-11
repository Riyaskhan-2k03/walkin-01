import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";
import pdf from "pdf-parse";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("resume") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and Word documents are supported" },
        { status: 415 }
      );
    }

    // Convert file to Buffer for pdf-parse
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let rawText = "";

    if (file.type === "application/pdf") {
      const parsed = await pdf(buffer);
      rawText = parsed.text;
    } else {
      // For .doc/.docx, extract what text we can from the buffer
      // In production, use mammoth: import mammoth from "mammoth"
      // const result = await mammoth.extractRawText({ buffer });
      // rawText = result.value;
      rawText = buffer.toString("utf-8").replace(/[^\x20-\x7E\n]/g, " ");
    }

    if (!rawText.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from this file. Try a text-based PDF." },
        { status: 422 }
      );
    }

    // Truncate to ~3000 tokens worth of text to stay within limits
    const truncated = rawText.slice(0, 12000);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: `You extract a candidate's professional skills from resume text.
Return ONLY a JSON object in this exact shape — no markdown, no explanation:
{
  "skills": ["Skill 1", "Skill 2", ...]
}
Rules:
- Include technical skills (languages, frameworks, tools, platforms)
- Include soft skills only if clearly stated (e.g. "Leadership", "Communication")
- Normalise capitalisation: "javascript" → "JavaScript", "ms excel" → "MS Excel"
- Maximum 20 skills
- If no skills found, return { "skills": [] }`,
        },
        {
          role: "user",
          content: `Extract skills from this resume:\n\n${truncated}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "{}";

    let parsed: { skills?: string[] };
    try {
      parsed = JSON.parse(content);
    } catch {
      // OpenAI occasionally wraps in markdown fences despite instructions
      const cleaned = content.replace(/```json|```/g, "").trim();
      parsed = JSON.parse(cleaned);
    }

    const skills: string[] = Array.isArray(parsed.skills) ? parsed.skills : [];

    return NextResponse.json({ skills, raw_text: truncated });
  } catch (err) {
    console.error("[extract-skills]", err);
    return NextResponse.json(
      { error: "Failed to process resume. Please try again." },
      { status: 500 }
    );
  }
}
