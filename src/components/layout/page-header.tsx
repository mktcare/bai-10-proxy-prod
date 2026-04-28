export function PageHeader({
  tieuDe,
  moTa,
  phuDe,
}: {
  tieuDe: string;
  moTa: string;
  phuDe?: string;
}) {
  return (
    <div className="overflow-hidden rounded-[32px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/50 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="max-w-4xl">
          {phuDe ? (
            <p className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.3em] text-blue-700">
              {phuDe}
            </p>
          ) : null}
          <h2 className="mt-4 text-[2.2rem] font-black tracking-[-0.04em] text-slate-950">{tieuDe}</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-slate-600">{moTa}</p>
        </div>

        <div className="rounded-[22px] border border-slate-200 bg-slate-50/90 px-5 py-4 text-sm font-medium text-slate-700">
          Dữ liệu mẫu vẫn hiển thị nếu bạn chưa cấu hình PostgreSQL.
        </div>
      </div>
    </div>
  );
}
