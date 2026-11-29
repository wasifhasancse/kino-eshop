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
            innerRadius={56}
            outerRadius={86}
            paddingAngle={3}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "none",
              borderRadius: 10,
              color: "#ffffff",
              fontSize: 12.5,
            }}
            formatter={(val, name) => [`${val} order(s)`, name]}
          />
          <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 12.5 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryInventoryChart({ products, categories, money }) {
  const data = useMemo(() => {
    return categories
      .map((cat) => {
        const items = products.filter((p) => p.category === cat.slug);
        const inventoryValue = items.reduce((s, p) => s + p.price * Math.max(1, p.stock), 0);
        return {
          name: cat.name.length > 12 ? `${cat.name.slice(0, 11)}…` : cat.name,
          fullName: cat.name,
          value: Math.round(inventoryValue),
          count: items.length,
        };
      })
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.value - a.value);
  }, [products, categories]);

  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e3db" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`)}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={92}
            tick={{ fill: "#334155", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "none",
              borderRadius: 10,
              color: "#ffffff",
              fontSize: 12.5,
            }}
            formatter={(val, _name, item) => [
              `${money(Number(val))} (${item.payload.count} items)`,
              item.payload.fullName,
            ]}
          />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
            {data.map((entry, idx) => (
              <Cell key={entry.fullName} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PaymentMethodsChart({ orders }) {
  const data = useMemo(() => {
    const counts = {};
    orders.forEach((o) => {
      const short = String(o.payment || "Other")
        .replace(" Mobile Banking", "")
        .replace("Credit or Debit ", "")
        .replace("Direct ", "");
      counts[short] = (counts[short] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [orders]);

  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e3db" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#334155", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "none",
              borderRadius: 10,
              color: "#ffffff",
              fontSize: 12.5,
            }}
            formatter={(val) => [`${val} order(s)`, "Count"]}
          />
          <Bar dataKey="count" fill="#0f172a" radius={[6, 6, 0, 0]} barSize={32}>
            {data.map((entry, idx) => (
              <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
