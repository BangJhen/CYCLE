const TONE_MAP = {
  Published: "bg-ok-bg text-ok-ink",
  Approved: "bg-ok-bg text-ok-ink",
  Active: "bg-ok-bg text-ok-ink",
  Granted: "bg-ok-bg text-ok-ink",
  Normal: "bg-ok-bg text-ok-ink",
  Pending_Review: "bg-warn-bg text-warn-ink",
  Pending: "bg-warn-bg text-warn-ink",
  Revision_Needed: "bg-err-bg text-err-ink",
  Rejected: "bg-err-bg text-err-ink",
  Revoked: "bg-err-bg text-err-ink",
  Polimenore: "bg-err-bg text-err-ink",
  Oligomenore: "bg-warn-bg text-warn-ink",
  Draft: "bg-neutral-bg text-neutral-ink",
  Archived: "bg-neutral-bg text-neutral-ink",
};

export default function StatusBadge({ status, label, className = "" }) {
  const tone = TONE_MAP[status] || "bg-rose-soft text-rose-primary";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-bold tracking-wide ${tone} ${className}`}
    >
      {label || status}
    </span>
  );
}
