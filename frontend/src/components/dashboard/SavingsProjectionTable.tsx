import { Table } from 'lucide-react';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface SavingsProjectionTableProps {
  data: FinancialAdvisoryResponse['Saving_Projection_Table'];
  goalAmount: number;
}

export function SavingsProjectionTable({ data, goalAmount }: SavingsProjectionTableProps) {
  const { isDark } = useTheme();
  let cumulativeCurrent = 0;
  let cumulativeAdjusted = 0;
  const goalReachedMonth = data.find((row) => {
    cumulativeCurrent += row.Current_Path;
    cumulativeAdjusted += row.Adjusted_Path;
    return cumulativeAdjusted >= goalAmount;
  })?.Month;

  cumulativeCurrent = 0;
  cumulativeAdjusted = 0;

  return (
    <div className="card h-100 border-0 shadow-sm" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}>
      <div className="card-body d-flex flex-column h-100">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
              Monthly Breakdown
            </p>
            <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              Goal Achievement Table
            </h5>
          </div>
          <Table size={20} style={{ color: 'rgb(59, 130, 246)' }} />
        </div>

        <div className="table-responsive" style={{ overflowY: 'auto', maxHeight: '370px' }}>
          <table className="table table-borderless mb-0" style={{ minWidth: '100%' }}>
            <thead style={{ position: 'sticky', top: 0, backgroundColor: isDark ? '#111827' : '#ffffff', zIndex: 1 }}>
              <tr>
                <th style={{ color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 700 }}>Month</th>
                <th style={{ color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 700 }}>Current Path</th>
                <th style={{ color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 700 }}>Adjusted Path</th>
                <th style={{ color: isDark ? '#94a3b8' : '#6b7280', fontWeight: 700 }}>Target</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => {
                const isReached = row.Month === goalReachedMonth;
                return (
                  <tr key={row.Month} style={{ backgroundColor: isReached ? (isDark ? 'rgba(16, 185, 129, 0.12)' : 'rgba(16, 185, 129, 0.12)') : 'transparent' }}>
                    <td style={{ color: isDark ? '#e2e8f0' : '#1f2937', fontWeight: 600 }}>Month {row.Month}</td>
                    <td style={{ color: 'rgb(239, 68, 68)', fontWeight: 600 }}>{formatCurrency(row.Current_Path)}</td>
                    <td style={{ color: 'rgb(16, 185, 129)', fontWeight: 600 }}>{formatCurrency(row.Adjusted_Path)}</td>
                    <td style={{ color: 'rgb(59, 130, 246)', fontWeight: 600 }}>{formatCurrency(goalAmount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function formatCurrency(value: number): string {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}
