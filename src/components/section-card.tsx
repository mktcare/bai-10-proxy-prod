export function SectionCard({
  tieuDe,
  moTa,
  children,
}: {
  tieuDe: string;
  moTa?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 p-6 shadow-[0_20px_55px_rgba(15,23,42,0.07)]">
      <div className="border-b border-slate-100 pb-4">
        <h3 className="text-xl font-black tracking-[-0.02em] text-slate-950">{tieuDe}</h3>
        {moTa ? <p className="mt-2 text-sm leading-6 text-slate-600">{moTa}</p> : null}
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}
