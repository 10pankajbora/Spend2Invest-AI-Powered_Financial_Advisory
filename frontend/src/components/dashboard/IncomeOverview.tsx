import { IndianRupee, Briefcase, TrendingUp, Wallet } from 'lucide-react';
import { IncomeData } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface IncomeOverviewProps {
  income: IncomeData;
}

export function IncomeOverview({ income }: IncomeOverviewProps) {
  const { isDark } = useTheme();

  const items = [
    {
      label: 'Salary',
      value: income.Salary,
      icon: Briefcase,
      color: 'rgb(16, 185, 129)',
    },
    {
      label: 'Investment Income',
      value: income.Investment_Income,
      icon: TrendingUp,
      color: 'rgb(59, 130, 246)',
    },
    {
      label: 'Other Income',
      value: income.Other_Income,
      icon: Wallet,
      color: 'rgb(245, 158, 11)',
    },
  ];

  const total = income.Salary + income.Investment_Income + income.Other_Income;

  return (
    <div
      className="card h-100 border-0 shadow-sm"
      style={{ backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
    >
      <div className="card-body">
        <div className="d-flex align-items-center mb-4">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center me-2"
            style={{
              backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)',
              width: '40px',
              height: '40px',
            }}
          >
            <IndianRupee size={20} style={{ color: 'rgb(16, 185, 129)' }} />
          </div>
          <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
            Income
          </h5>
        </div>

        {items.map((item) => (
          <div key={item.label} className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center">
              <item.icon size={18} style={{ color: item.color }} className="me-2" />
              <span style={{ color: isDark ? '#d1d5db' : '#374151' }}>{item.label}</span>
            </div>
            <span className="fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
              {formatCurrency(item.value)}
            </span>
          </div>
        ))}

        <hr style={{ borderColor: isDark ? '#374151' : '#e5e7eb' }} />

        <div className="d-flex justify-content-between align-items-center">
          <span className="fw-semibold" style={{ color: isDark ? '#d1d5db' : '#374151' }}>
            Total Income
          </span>
          <span
            className="fw-bold"
            style={{ color: 'rgb(16, 185, 129)', fontSize: '1.1rem' }}
          >
            {formatCurrency(total)}
          </span>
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
