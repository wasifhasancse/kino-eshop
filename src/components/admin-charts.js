"use client";

import { useMemo } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const STATUS_COLORS = {
  Delivered: "#0b7a62",
  Shipped: "#2563eb",
  Processing: "#f5b800",
  Pending: "#64748b",
  Cancelled: "#be123c",
};

const BAR_COLORS = ["#0f172a", "#0b7a62", "#f5b800", "#2563eb", "#be123c", "#64748b", "#0d9488", "#d97706"];

const BASE_MONTHLY_SERIES = [
  { month: "Jun", revenue: 620, orders: 6 },
  { month: "Jul", revenue: 890, orders: 9 },
  { month: "Aug", revenue: 740, orders: 8 },
  { month: "Sep", revenue: 1120, orders: 11 },
  { month: "Oct", revenue: 1380, orders: 14 },
];

export function RevenueOrdersChart({ orders, money }) {
  const data = useMemo(() => {
    const novRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    return [
      ...BASE_MONTHLY_SERIES,
      { month: "Nov", revenue: Math.round(novRevenue), orders: orders.length },
    ];
  }, [orders]);

  return (
    <div style={{ width: "100%", height: 270 }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="kinoRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0b7a62" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#0b7a62" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e3db" vertical={false} />
          <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            yAxisId="left"
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`)}
          />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 10,
              color: "#ffffff",
              fontSize: 12.5,
            }}
            labelStyle={{ color: "#f5b800", fontWeight: 700, marginBottom: 4 }}
            formatter={(val, name) =>
              name === "Revenue" ? [money(Number(val)), "Revenue"] : [val, "Orders"]
            }
          />
          <Legend wrapperStyle={{ fontSize: 12.5 }} />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#0b7a62"
            strokeWidth={2.5}
            fill="url(#kinoRevFill)"
          />
          <Bar
            yAxisId="right"
            dataKey="orders"
            name="Orders"
            fill="#f5b800"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrderStatusDonut({ orders }) {
  const data = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name] || "#64748b",
    }));
  }, [orders]);

  return (
    <div style={{ width: "100%", height: 270 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
