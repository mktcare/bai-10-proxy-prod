import { Inbox } from "lucide-react";

export function EmptyState({
  tieuDe = "Chưa có dữ liệu",
  moTa = "Hãy thêm dữ liệu mới hoặc điều chỉnh bộ lọc để tiếp tục.",
}: {
  tieuDe?: string;
  moTa?: string;
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-gradient-to-b from-blue-50/60 to-white px-6 text-center">
      <div className="rounded-full border border-blue-100 bg-blue-50 p-4 text-blue-600">
        <Inbox className="h-7 w-7" />
      </div>
      <h3 className="mt-5 text-xl font-black tracking-[-0.02em] text-slate-900">{tieuDe}</h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-slate-500">{moTa}</p>
    </div>
  );
}
