import ResumeUpload from "@/components/ResumeUpload";

export const metadata = {
  title: "Upload Resume — WalkInAI",
};

export default function UploadPage() {
  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">
        Upload your resume
      </h1>
      <p className="text-gray-500 mb-6 text-sm">
        We extract your skills automatically and rank every upcoming walk-in by
        how well they match.
      </p>
      <div className="bg-white border border-gray-100 rounded-xl p-6">
        <ResumeUpload />
      </div>
    </div>
  );
}
