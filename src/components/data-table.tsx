import { EmptyState } from "@/components/empty-state";

export function DataTable({
  tieuDe,
  moTa,
  headers,
  rows,
}: {
  tieuDe: string;
  moTa: string;
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 shadow-[0_24px_60px_rgba(15,23,42,0.07)]">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-xl font-black tracking-[-0.02em] text-slate-950">{tieuDe}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{moTa}</p>
        </div>
        <div className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
          Hiển thị {rows.length} bản ghi
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-6">
          <EmptyState moTa="Không tìm thấy kết quả phù hợp với bộ lọc hiện tại." tieuDe="Không có bản ghi phù hợp" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50/90">
                <tr>
                  {headers.map((header) => (
                    <th key={header} className="px-6 py-4 text-left text-[11px] font-black uppercase tracking-[0.24em] text-slate-500">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white/80">
                {rows.map((row, index) => (
                  <tr key={index} className="align-top border-t border-slate-100 transition hover:bg-blue-50/40">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-4 text-sm text-slate-700">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>Trang 1 / 1</p>
            <div className="flex items-center gap-2">
              <button className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-slate-400">Trang trước</button>
              <button className="rounded-2xl border border-blue-700 bg-blue-600 px-4 py-2 font-medium text-white shadow-[0_10px_20px_rgba(37,99,235,0.18)]">Trang sau</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
