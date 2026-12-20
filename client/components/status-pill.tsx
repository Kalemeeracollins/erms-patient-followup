export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-[#fff4df] text-[#b36a00]",
    COMPLETED: "bg-[#e5f7ef] text-[#20845a]",
    MISSED: "bg-[#fff0ed] text-[#c45442]",
    CANCELLED: "bg-[#f0f3f5] text-[#667d8c]",
    RESCHEDULED: "bg-[#e9f1ff] text-[#3767b1]",
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${styles[status] ?? styles.CANCELLED}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status.toLowerCase().replaceAll("_", " ")}</span>;
}
