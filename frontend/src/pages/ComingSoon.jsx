import { useParams, useNavigate } from "react-router-dom";
import { Construction, ArrowLeft } from "lucide-react";

// Shown for sidebar sections that are not built yet. Each link works and
// explains its status instead of silently sending the user to the Dashboard.
export default function ComingSoon() {
  const { sectionName = "" } = useParams();
  const navigate = useNavigate();
  const title = sectionName
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ") || "This section";

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F0EF] text-[#548D87]">
        <Construction size={26} />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-[#35332E]">{title}</h1>

      <p className="mt-2 max-w-sm text-sm text-[#958675]">
        This section is not available yet. It is on the roadmap and will appear here once it is built.
      </p>

      <button
        type="button"
        onClick={() => navigate("/")}
        className="mt-6 flex items-center gap-2 rounded-xl bg-[#648DAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#527B9B]"
      >
        <ArrowLeft size={15} />
        Back to Dashboard
      </button>
    </div>
  );
}
