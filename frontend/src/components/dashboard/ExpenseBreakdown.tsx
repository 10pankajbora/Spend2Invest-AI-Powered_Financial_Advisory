import { PieChart } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  TooltipItem,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';
import { ExpenseData } from '../../types/api';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ExpenseBreakdownProps {
  expenses: ExpenseData;
}

const categories = [
  { label: 'Housing', key: 'Housing' },
  { label: 'Staples', key: 'Staples' },
  { label: 'Nutrition Supplements', key: 'Nutrition_Supplements' },
  { label: 'Insurance', key: 'Insurance' },
  { label: 'Convenience Consumption', key: 'Convenience_Consumption' },
  { label: 'Secondary Goods', key: 'Secondary_Goods' },
  { label: 'Non-Essential Spending', key: 'Non_Essential_Spending' },
  { label: 'Social Cultural', key: 'Social_Cultural' },
];

const colors = [
  'rgb(59, 130, 246)',
  'rgb(16, 185, 129)',
  'rgb(245, 158, 11)',
  'rgb(239, 68, 68)',
  'rgb(139, 92, 246)',
  'rgb(236, 72, 153)',
  'rgb(20, 184, 166)',
  'rgb(249, 115, 22)',
];

export function ExpenseBreakdown({ expenses }: ExpenseBreakdownProps) {
  const { isDark } = useTheme();

  const values = categories.map((category) => (expenses as any)[category.key] || 0);
  const total = values.reduce((sum, value) => sum + value, 0);

  const data = {
    labels: categories.map((category) => category.label),
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: isDark ? '#111827' : '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: TooltipItem<'doughnut'>) => {
            const value = context.raw as number;
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
            return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
          },
        },
      },
    },
    maintainAspectRatio: false,
    responsive: true,
  };

  return (
    <div
      className="card h-100 border-0 shadow-sm"
      style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}
    >
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
              Expense Breakdown
            </p>
            <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              Spend Distribution
            </h5>
          </div>
          <div
            className="rounded-pill d-flex align-items-center justify-content-center px-3 py-2"
            style={{ backgroundColor: isDark ? '#111827' : '#f3f4f6', border: '1px solid', borderColor: isDark ? '#334155' : '#e5e7eb' }}
          >
            <PieChart size={18} style={{ color: 'rgb(59, 130, 246)' }} />
            <span className="ms-2 small" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
              Total ₹{formatNumber(total)}
            </span>
          </div>
        </div>

        <div className="row gy-4 align-items-center">
          <div className="col-12 col-xl-7" style={{ minHeight: '320px' }}>
            <div style={{ width: '100%', height: '100%', maxWidth: '400px', margin: '0 auto' }}>
              <Doughnut data={data} options={options} />
            </div>
          </div>
          <div className="col-12 col-xl-5">
            <div className="d-flex flex-column gap-3">
              {categories.map((category, index) => {
                const value = values[index];
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
                return (
                  <div key={category.key} className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center gap-3">
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '999px',
                          backgroundColor: colors[index],
                          display: 'inline-block',
                        }}
                      />
                      <div>
                        <p className="mb-1" style={{ marginBottom: '0.15rem', color: isDark ? '#f8fafc' : '#111827' }}>
                          {category.label}
                        </p>
                        <small style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                          {percentage}% of expenses
                        </small>
                      </div>
                    </div>
                    <div style={{ color: isDark ? '#f8fafc' : '#111827', fontWeight: 600 }}>
                      {formatCurrency(value)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  if (value >= 100000) {
    return `${Math.round(value / 1000)}K`;
  }
  return `${value}`;
}
