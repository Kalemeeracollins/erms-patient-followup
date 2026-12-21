export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-[#fff1d6] text-[#8a4b00]",
    COMPLETED: "bg-[#defbe6] text-[#0e6027]",
    MISSED: "bg-[#fff1f1] text-[#a2191f]",
    CANCELLED: "bg-[#e0e0e0] text-[#525252]",
    RESCHEDULED: "bg-[#e8e6ff] text-[#363463]",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${styles[status] ?? styles.CANCELLED}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status.toLowerCase().replaceAll("_", " ")}</span>;
}
