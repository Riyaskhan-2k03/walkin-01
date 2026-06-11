"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

interface ParsedResume {
  name: string;
  email: string;
  skills: string[];
}

interface ResumeUploadProps {
  onComplete?: (result: ParsedResume) => void;
}

export default function ResumeUpload({ onComplete }: ResumeUploadProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [dragging, setDragging] = useState(false);
  const [step, setStep] = useState<"idle" | "extracting" | "done" | "error">(
    "idle"
  );
  const [statusText, setStatusText] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const processFile = useCallback(
    async (file: File) => {
      if (!name.trim() || !email.trim()) {
        setErrorMsg("Enter your name and email before uploading.");
        return;
      }
      setErrorMsg("");
      setStep("extracting");

      const messages = [
        "Reading your resume…",
        "Extracting skills with AI…",
        "Ranking your matches…",
      ];
      let i = 0;
      setStatusText(messages[0]);
      const ticker = setInterval(() => {
        i = Math.min(i + 1, messages.length - 1);
        setStatusText(messages[i]);
      }, 1000);

      try {
        // Step 1 — extract skills
        const form = new FormData();
        form.append("resume", file);
        const extractRes = await fetch("/api/extract-skills", {
          method: "POST",
          body: form,
        });

        if (!extractRes.ok) {
          const { error } = await extractRes.json();
          throw new Error(error ?? "Skill extraction failed");
        }

        const { skills: extracted } = await extractRes.json();
        clearInterval(ticker);
        setStatusText("Saving your profile…");

        // Step 2 — save user + compute matches
        const matchRes = await fetch("/api/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, skills: extracted }),
        });

        if (!matchRes.ok) {
          const { error } = await matchRes.json();
          throw new Error(error ?? "Failed to save profile");
        }

        const { user_id } = await matchRes.json();

        // Persist to localStorage so pages can read it client-side
        localStorage.setItem(
          "walkinai_user",
          JSON.stringify({ user_id, name, email, skills: extracted })
        );

        setSkills(extracted);
        setStep("done");

        onComplete?.({ name, email, skills: extracted });
      } catch (err: unknown) {
        clearInterval(ticker);
        setStep("error");
        setErrorMsg(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    },
    [name, email, onComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  if (step === "done") {
    return (
      <div className="space-y-4">
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-medium text-sm">
              {name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-gray-900">{name}</p>
              <p className="text-sm text-gray-500">{email}</p>
            </div>
            <span className="ml-auto text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
              ✓ Resume saved
            </span>
          </div>

          <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">
            Skills detected ({skills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s) => (
              <span
                key={s}
                className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={() => router.push("/dashboard")}
          className="w-full bg-emerald-600 text-white py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
        >
          View my matches →
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Arjun Kumar"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {step === "extracting" ? (
        <div className="flex items-center gap-3 border border-gray-100 rounded-xl p-4 bg-gray-50">
          <span className="w-4 h-4 border-2 border-gray-200 border-t-emerald-500 rounded-full animate-spin flex-shrink-0" />
          <span className="text-sm text-gray-600">{statusText}</span>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? "border-emerald-400 bg-emerald-50"
              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
          }`}
        >
          <p className="text-3xl mb-2">📄</p>
          <p className="text-sm text-gray-700">
            <span className="font-medium">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-gray-400 mt-1">PDF or Word document</p>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.doc,.docx"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
