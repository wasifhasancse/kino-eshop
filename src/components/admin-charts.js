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
