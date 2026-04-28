"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SectionCard } from "@/components/section-card";
import { dinhDangTien } from "@/lib/utils";

const bangMau = ["#2563eb", "#0ea5e9", "#0f172a", "#14b8a6", "#64748b", "#a5b4fc"];

export function RevenueChart({
  data,
}: {
  data: Array<{ thang: string; doanhThu: number; loiNhuan: number }>;
}) {
  return (
    <SectionCard tieuDe="Doanh thu theo tháng" moTa="So sánh doanh thu và lợi nhuận tạm tính theo từng tháng.">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
          Doanh thu
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
          Lợi nhuận
        </div>
      </div>
      <div className="h-80 rounded-[24px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/40 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#dbeafe" vertical={false} />
            <XAxis dataKey="thang" stroke="#64748b" axisLine={false} tickLine={false} />
            <YAxis stroke="#64748b" axisLine={false} tickLine={false} tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
            <Tooltip
              cursor={{ fill: "rgba(37, 99, 235, 0.06)" }}
              contentStyle={{
                borderRadius: 16,
                border: "1px solid #dbeafe",
                boxShadow: "0 14px 30px rgba(15, 23, 42, 0.08)",
                background: "rgba(255,255,255,0.98)",
              }}
              formatter={(value) => dinhDangTien(Number(value ?? 0))}
            />
            <Bar dataKey="doanhThu" name="Doanh thu" radius={[10, 10, 0, 0]} fill="#2563eb" />
            <Bar dataKey="loiNhuan" name="Lợi nhuận" radius={[10, 10, 0, 0]} fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}

export function PlatformChart({
  data,
}: {
  data: Array<{ nenTang: string; soLuong: number }>;
}) {
  return (
    <SectionCard tieuDe="Phân bổ theo nền tảng" moTa="Tỷ trọng phân bổ proxy theo từng nền tảng đang sử dụng.">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="h-80 rounded-[24px] border border-slate-200/80 bg-gradient-to-b from-white to-blue-50/40 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="soLuong" nameKey="nenTang" innerRadius={72} outerRadius={108} paddingAngle={4}>
                {data.map((entry, index) => (
                  <Cell key={entry.nenTang} fill={bangMau[index % bangMau.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: "1px solid #dbeafe",
                  boxShadow: "0 14px 30px rgba(15, 23, 42, 0.08)",
                  background: "rgba(255,255,255,0.98)",
                }}
                formatter={(value, _, item) => [`${Number(value ?? 0)} bản ghi`, item.payload.nenTang]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={item.nenTang} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: bangMau[index % bangMau.length] }} />
                <span className="text-sm font-semibold text-slate-700">{item.nenTang}</span>
              </div>
              <span className="text-sm font-bold text-slate-950">{item.soLuong}</span>
            </div>
          ))}
        </div>
      </div>
    </SectionCard>
  );
}
