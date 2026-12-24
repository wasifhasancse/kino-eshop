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
import { CURRENCIES } from "../lib/catalog";

const STATUS_COLORS = {
  Delivered: "#0b7a62",
  Shipped: "#2563eb",
  Processing: "#f5b800",
  Pending: "#64748b",
  Cancelled: "#be123c",
};

const TIER_COLORS = {
  Platinum: "#0f172a",
  Gold: "#f5b800",
  Silver: "#2563eb",
  Member: "#94a3b8",
};

const RATING_COLORS = {
  5: "#0b7a62",
  4: "#0d9488",
  3: "#f5b800",
  2: "#f97316",
  1: "#be123c",
};

const BAR_COLORS = [
  "#0f172a",
  "#0b7a62",
  "#f5b800",
  "#2563eb",
  "#be123c",
  "#64748b",
  "#0d9488",
  "#d97706",
];

const BASE_MONTHLY_VALUES = [
  { revenue: 620, orders: 6 },
  { revenue: 890, orders: 9 },
  { revenue: 740, orders: 8 },
  { revenue: 1120, orders: 11 },
  { revenue: 1380, orders: 14 },
];

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getRecentMonths(count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - idx), 1);
    return MONTH_NAMES[d.getMonth()];
  });
}

function formatCompactMoney(usdValue, currency = "BDT") {
  const meta = CURRENCIES[currency] || CURRENCIES.BDT;
  const converted = usdValue * meta.rate;
  if (converted >= 1000000) return `${meta.symbol}${(converted / 1000000).toFixed(1)}M`;
  if (converted >= 1000) return `${meta.symbol}${Math.round(converted / 1000)}k`;
  return `${meta.symbol}${Math.round(converted)}`;
}

function KinoTooltip({ active, payload, label, valueFormatter, labelFormatter }) {
  if (!active || !payload || payload.length === 0) return null;
  const heading = labelFormatter ? labelFormatter(label, payload) : label;
  return (
    <div className="kino-chart-tooltip">
      {heading ? <div className="kino-chart-tooltip-label">{heading}</div> : null}
      {payload.map((entry, idx) => {
        const dotColor =
          entry.color === "#0b7a62"
            ? "#34d399"
            : entry.color === "#0f172a"
              ? "#93c5fd"
              : entry.color || "#f5b800";
        const [displayVal, displayName] = valueFormatter
          ? valueFormatter(entry.value, entry.name, entry)
          : [entry.value, entry.name];
        return (
          <div className="kino-chart-tooltip-row" key={`${entry.name}-${idx}`}>
            <span className="kino-chart-tooltip-name">
              <span
                className="kino-chart-tooltip-dot"
                style={{ backgroundColor: dotColor }}
              />
              <span>{displayName}</span>
            </span>
            <strong className="kino-chart-tooltip-val">{displayVal}</strong>
          </div>
        );
      })}
    </div>
  );
}

export function RevenueOrdersChart({ orders, money, currency = "BDT" }) {
  const data = useMemo(() => {
    const months = getRecentMonths(6);
    const currentRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return months.map((month, idx) => {
      if (idx < BASE_MONTHLY_VALUES.length) {
        return { month, ...BASE_MONTHLY_VALUES[idx] };
      }
      return {
        month,
        revenue: Math.round(currentRevenue),
        orders: orders.length,
      };
    });
  }, [orders]);

  return (
    <div className="chart-body" style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 18, right: 8, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id="kinoRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0b7a62" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#0b7a62" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e6de" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            dy={6}
          />
          <YAxis
            yAxisId="left"
            width={58}
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCompactMoney(Number(v), currency)}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            width={28}
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ stroke: "#cbd5e1", strokeDasharray: "3 3" }}
            content={
              <KinoTooltip
                valueFormatter={(val, name) =>
                  name === "Revenue" ? [money(Number(val)), "Revenue"] : [`${val}`, "Orders"]
                }
              />
            }
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ fontSize: 12.5, paddingTop: 10 }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#0b7a62"
            strokeWidth={2.5}
            fill="url(#kinoRevFill)"
            activeDot={{ r: 5, fill: "#0b7a62", stroke: "#ffffff", strokeWidth: 2 }}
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
    <div className="chart-body">
      <div className="donut-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
              cornerRadius={5}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              content={
                <KinoTooltip
                  labelFormatter={() => "Order Status"}
                  valueFormatter={(val, name) => [`${val} order(s)`, name]}
                />
              }
            />
            <Legend
              verticalAlign="bottom"
              height={34}
              iconType="circle"
              wrapperStyle={{ fontSize: 12.5, paddingTop: 6 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <strong>{orders.length}</strong>
          <span>{orders.length === 1 ? "Order" : "Orders"}</span>
        </div>
      </div>
    </div>
  );
}

export function CategoryInventoryChart({ products, categories, money, currency = "BDT" }) {
  const data = useMemo(() => {
    return categories
      .map((cat) => {
        const items = products.filter((p) => p.category === cat.slug);
        const inventoryValue = items.reduce((s, p) => s + p.price * Math.max(1, p.stock), 0);
        return {
          name: cat.name.length > 13 ? `${cat.name.slice(0, 12)}…` : cat.name,
          fullName: cat.name,
          value: Math.round(inventoryValue),
          count: items.length,
        };
      })
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.value - a.value);
  }, [products, categories]);

  return (
    <div className="chart-body" style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 20, left: 6, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e6de" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => formatCompactMoney(Number(v), currency)}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={98}
            tick={{ fill: "#334155", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            content={
              <KinoTooltip
                labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullName || ""}
                valueFormatter={(val, _name, item) => [
                  `${money(Number(val))} (${item.payload.count} SKUs)`,
                  "Stock Value",
                ]}
              />
            }
          />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20}>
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
    <div className="chart-body" style={{ width: "100%", height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e6de" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#334155", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            dy={6}
          />
          <YAxis
            width={28}
            allowDecimals={false}
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            content={
              <KinoTooltip
                valueFormatter={(val) => [`${val} order(s)`, "Orders"]}
              />
            }
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={34}>
            {data.map((entry, idx) => (
              <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MembershipTierChart({ users }) {
  const customers = useMemo(() => users.filter((u) => u.role !== "admin"), [users]);
  const data = useMemo(() => {
    const order = ["Platinum", "Gold", "Silver", "Member"];
    const counts = { Platinum: 0, Gold: 0, Silver: 0, Member: 0 };
    customers.forEach((u) => {
      const t = String(u.tier || "Member");
      if (t.startsWith("Platinum")) counts.Platinum += 1;
      else if (t.startsWith("Gold")) counts.Gold += 1;
      else if (t.startsWith("Silver")) counts.Silver += 1;
      else counts.Member += 1;
    });
    return order
      .map((name) => ({ name, value: counts[name], color: TIER_COLORS[name] }))
      .filter((entry) => entry.value > 0);
  }, [customers]);

  return (
    <div className="chart-body" style={{ minHeight: 240 }}>
      <div className="donut-wrap" style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="44%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={3}
              cornerRadius={4}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              content={
                <KinoTooltip
                  labelFormatter={() => "Membership Tier"}
                  valueFormatter={(val, name) => [`${val} customer(s)`, name]}
                />
              }
            />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center" style={{ top: "44%" }}>
          <strong>{customers.length}</strong>
          <span>Members</span>
        </div>
      </div>
    </div>
  );
}

export function CouponPerformanceChart({ coupons }) {
  const data = useMemo(
    () =>
      [...coupons]
        .map((c) => ({
          code: c.code,
          uses: Number(c.usageCount) || 0,
          active: Boolean(c.active),
        }))
        .sort((a, b) => b.uses - a.uses)
        .slice(0, 6),
    [coupons]
  );

  return (
    <div className="chart-body" style={{ width: "100%", height: 240, minHeight: 240 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 20, left: 6, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e6de" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="code"
            width={78}
            tick={{ fill: "#0f172a", fontSize: 11.5, fontWeight: 700 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            content={
              <KinoTooltip
                labelFormatter={(lbl, payload) =>
                  `${lbl} · ${payload?.[0]?.payload?.active ? "Active" : "Paused"}`
                }
                valueFormatter={(val) => [`${val} uses`, "Redemptions"]}
              />
            }
          />
          <Bar dataKey="uses" radius={[0, 8, 8, 0]} barSize={18}>
            {data.map((entry) => (
              <Cell key={entry.code} fill={entry.active ? "#0b7a62" : "#94a3b8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ReviewRatingsChart({ reviews }) {
  const data = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      counts[star] += 1;
    });
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      label: `${star}★`,
      count: counts[star],
    }));
  }, [reviews]);

  return (
    <div className="chart-body" style={{ width: "100%", height: 240, minHeight: 240 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 14, right: 10, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8e6de" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#334155", fontSize: 12, fontWeight: 700 }}
            axisLine={false}
            tickLine={false}
            dy={4}
          />
          <YAxis
            width={26}
            allowDecimals={false}
            tick={{ fill: "#64748b", fontSize: 11.5 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(15, 23, 42, 0.04)" }}
            content={
              <KinoTooltip
                labelFormatter={(lbl) => `Rating: ${lbl}`}
                valueFormatter={(val) => [`${val} review(s)`, "Count"]}
              />
            }
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={28}>
            {data.map((entry) => (
              <Cell key={entry.star} fill={RATING_COLORS[entry.star]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
