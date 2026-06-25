import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { useTheme } from "../../context/ThemeContext";
import { FinancialAdvisoryResponse } from "../../types/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
);

interface SavingsProjectionChartProps {
  data: FinancialAdvisoryResponse["Saving_Projection_Table"];
  goalAmount: number;
}

export function SavingsProjectionChart({ data, goalAmount }: SavingsProjectionChartProps) {
  const { isDark } = useTheme();

  if (!data || data.length === 0) return null;

  const labels = data.map((row) => `M${row.Month}`);
  const goalReachedMonth = data.find((row) => row.Adjusted_Path >= goalAmount)?.Month || null;
  const yMax = Math.max(...data.map((row) => Math.max(row.Current_Path, row.Adjusted_Path, goalAmount))) * 1.08;

  const chartData = {
    labels,
    datasets: [
      {
        label: "Current Path",
        data: data.map((row) => row.Current_Path),
        borderColor: "#ef4444",
        backgroundColor: "rgba(239, 68, 68, 0.16)",
        fill: true,
        tension: 0.36,
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#ef4444",
        pointBorderWidth: 2,
      },
      {
        label: "Adjusted Path",
        data: data.map((row) => row.Adjusted_Path),
        borderColor: "#10b981",
        backgroundColor: "rgba(16, 185, 129, 0.16)",
        fill: true,
        tension: 0.36,
        borderWidth: 3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: "#ffffff",
        pointBorderColor: "#10b981",
        pointBorderWidth: 2,
      },
      {
        label: "Goal Target",
        data: data.map(() => goalAmount),
        borderColor: "#3b82f6",
        borderDash: [10, 6],
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options: any = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index",
      intersect: false,
    },
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: isDark ? "#e2e8f0" : "#334155",
          usePointStyle: true,
          boxWidth: 10,
          padding: 18,
          font: { size: 12, weight: "500" },
        },
      },
      tooltip: {
        backgroundColor: isDark ? "#0f172a" : "#ffffff",
        titleColor: isDark ? "#f8fafc" : "#111827",
        bodyColor: isDark ? "#e2e8f0" : "#334155",
        borderColor: isDark ? "#334155" : "#e2e8f0",
        borderWidth: 1,
        padding: 14,
        callbacks: {
          label: (context: any) => {
            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
          },
        },
      },
    },
    layout: {
      padding: { top: 10, bottom: 6, left: 6, right: 6 },
    },
    scales: {
      x: {
        type: "category" as const,
        grid: {
          color: isDark ? "rgba(148, 163, 184, 0.18)" : "rgba(148, 163, 184, 0.22)",
          drawBorder: false,
        },
        ticks: {
          color: isDark ? "#94a3b8" : "#64748b",
          padding: 10,
          font: { size: 12, weight: "500" },
        },
        title: {
          display: true,
          text: "Months",
          color: isDark ? "#cbd5e1" : "#475569",
          font: { size: 13, weight: "600" },
        },
      },
      y: {
        type: "linear" as const,
        beginAtZero: true,
        max: yMax,
        grid: {
          color: isDark ? "rgba(148, 163, 184, 0.12)" : "rgba(148, 163, 184, 0.18)",
          drawBorder: false,
        },
        ticks: {
          color: isDark ? "#94a3b8" : "#64748b",
          padding: 10,
          font: { size: 12, weight: "500" },
          callback: (value: string | number) => formatAxisNumber(Number(value)),
        },
        title: {
          display: true,
          text: "Savings Amount (₹)",
          color: isDark ? "#cbd5e1" : "#475569",
          font: { size: 13, weight: "600" },
        },
      },
    },
  };

  return (
    <div
      className="card h-100 border-0"
      style={{
        backgroundColor: isDark ? "#0f172a" : "#ffffff",
        borderRadius: "26px",
        boxShadow: isDark
          ? "0 24px 60px rgba(15, 23, 42, 0.22)"
          : "0 24px 60px rgba(148, 163, 184, 0.16)",
        border: isDark ? "1px solid rgba(148, 163, 184, 0.12)" : "1px solid rgba(226, 232, 240, 0.9)",
      }}
    >
      <div className="card-body p-4">
        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <p
              className="mb-2 text-uppercase"
              style={{
                letterSpacing: "0.18em",
                fontSize: "0.72rem",
                color: isDark ? "#94a3b8" : "#6b7280",
              }}
            >
              Savings Projection
            </p>
            <h5
              className="mb-2 fw-bold"
              style={{ color: isDark ? "#f8fafc" : "#111827", fontSize: "1.25rem" }}
            >
              Current vs Adjusted Savings Path
            </h5>
            <p
              className="mb-0"
              style={{
                color: isDark ? "#cbd5e1" : "#64748b",
                fontSize: "0.94rem",
                maxWidth: "560px",
                lineHeight: 1.65,
              }}
            >
              Track your monthly savings progress against the target and identify the expected delivery month for your goal.
            </p>
          </div>

          <div className="d-flex flex-column align-items-start align-items-md-end gap-2">
            <span
              className="rounded-pill"
              style={{
                backgroundColor: isDark ? "rgba(59, 130, 246, 0.14)" : "rgba(59, 130, 246, 0.1)",
                color: isDark ? "#bfdbfe" : "#1d4ed8",
                fontWeight: 700,
                padding: "10px 16px",
              }}
            >
              Goal {formatCurrency(goalAmount)}
            </span>
            {goalReachedMonth && (
              <div
                className="rounded-pill px-3 py-2"
                style={{
                  backgroundColor: isDark ? "rgba(16, 185, 129, 0.14)" : "rgba(16, 185, 129, 0.12)",
                  color: isDark ? "#a7f3d0" : "#047857",
                  fontWeight: 600,
                }}
              >
                🎯 Target reachable by M{goalReachedMonth}
              </div>
            )}
          </div>
        </div>

        <div style={{ height: "430px" }}>
          <Line data={chartData} options={options as any} />
        </div>
      </div>
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatAxisNumber(value: number) {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }

  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }

  return `₹${value}`;
}
