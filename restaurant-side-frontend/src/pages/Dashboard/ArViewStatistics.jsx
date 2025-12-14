import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { socket } from "../../utils/socket";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { TrendingUp } from "lucide-react";

/* ---------------- Helpers ---------------- */
const getDayLabel = (date) =>
  new Date(date).toLocaleDateString("en-IN", { weekday: "short" });

export default function ARViewStatistics({ restaurantId }) {
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [totalWeekClicks, setTotalWeekClicks] = useState(0);

  /* ---------------- Last 7 days ---------------- */
  const getLast7Days = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(
        d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
      );
    }
    return dates;
  };

  /* ---------------- Fetch stats ---------------- */
  const fetchWeeklyStats = async () => {
    if (!restaurantId) return;
    try {
      const res = await axios.get(
        `https://dishpop-user-side-backend.onrender.com/api/ar/stats/${restaurantId}`
      );
      const data = res.data.stats || [];

      const last7Days = getLast7Days();

      const chartData = last7Days.map((date) => {
        const totalClicks = data
          .filter((s) => s.date === date)
          .reduce((sum, s) => sum + s.clicks, 0);

        return {
          date,
          day: getDayLabel(date),
          clicks: totalClicks,
        };
      });

      setWeeklyStats(chartData);
      setTotalWeekClicks(chartData.reduce((sum, d) => sum + d.clicks, 0));
    } catch (err) {
      console.error("Failed to fetch weekly AR stats:", err);
    }
  };

  useEffect(() => {
    fetchWeeklyStats();
  }, [restaurantId]);

  /* ---------------- Live socket update ---------------- */
  useEffect(() => {
    socket.on("ar-updated", (data) => {
      if (data.restaurantId === restaurantId) {
        const today = new Date().toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        });

        setWeeklyStats((prev) =>
          prev.map((d) =>
            d.date === today ? { ...d, clicks: d.clicks + 1 } : d
          )
        );

        setTotalWeekClicks((prev) => prev + 1);
      }
    });

    return () => socket.off("ar-updated");
  }, [restaurantId]);

  /* ---------------- Highlight max ---------------- */
  const maxClicks = useMemo(
    () => Math.max(...weeklyStats.map((d) => d.clicks), 0),
    [weeklyStats]
  );

  return (
    <div className="relative bg-[#0D1017] border border-[#1F2532] rounded-2xl p-6 shadow-[0_0_25px_-10px_rgba(0,0,0,0.6)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            AR Views (Last 7 Days)
          </h2>
          <p className="text-[11px] text-gray-500 mt-1">
            Day-wise AR interactions
          </p>
        </div>

        <div className="text-xs text-blue-400 font-medium">
          {totalWeekClicks} views this week
        </div>
      </div>

      {/* Chart */}
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyStats}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
            barCategoryGap="12%"   // ✅ REDUCED GAP BETWEEN DAYS
            barGap={2}             // ✅ SMALL GAP BETWEEN BARS
          >
            {/* Gradient (UNCHANGED THEME) */}
            <defs>
              <linearGradient id="blueBarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#1F2937"
              strokeDasharray="3 6"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              tick={{ fontSize: 12, fill: "#9CA3AF" }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "#6B7280" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />

            <Tooltip
              cursor={{ fill: "rgba(59,130,246,0.12)" }}
              contentStyle={{
                backgroundColor: "#0D1017",
                border: "1px solid #1F2532",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(v) => [`${v}`, "AR Views"]}
            />

            <Bar
              dataKey="clicks"
              barSize={48}                 // ✅ BROADER BARS
              radius={[12, 12, 0, 0]}
              animationDuration={1000}
            >
              {weeklyStats.map((entry, index) => (
                <Cell
                  key={index}
                  fill={
                    entry.clicks === maxClicks
                      ? "url(#blueBarGradient)"
                      : "rgba(96,165,250,0.35)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
