import { AlertCircle, CheckCircle2, Info } from "lucide-react";

export default function FeedbackBanner({ message, tone = "success", className = "" }) {
  if (!message) return null;

  const styles = {
    success: "bg-ok-bg text-ok-ink border-[#bfead4]",
    error: "bg-err-bg text-err-ink border-[#f7c8ca]",
    warning: "bg-warn-bg text-warn-ink border-[#f2dca4]",
    info: "bg-fertile-bg text-fertile-ink border-[#c9ddff]",
  };

  const Icon =
    tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertCircle;

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-[13.5px] font-medium leading-snug ${
        styles[tone] || styles.info
      } ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} />
      <span>{message}</span>
    </div>
  );
}
