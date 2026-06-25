import { LineChart, Table } from 'lucide-react';
import { SavingsProjectionChart } from '../charts';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface SavingsProjectionProps {
  data: FinancialAdvisoryResponse;
}

export function SavingsProjection({ data }: SavingsProjectionProps) {
  const { isDark } = useTheme();

  return (
    <div
      className="card border-0 shadow-sm"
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
            <LineChart size={20} style={{ color: 'rgb(16, 185, 129)' }} />
          </div>
          <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
            Savings Projection
          </h5>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <div style={{ height: '300px' }}>
              <SavingsProjectionChart
                data={data.Saving_Projection_Table}
                goalAmount={data.Goal.Target_Amount}
              />
            </div>
          </div>

          <div className="col-lg-5">
            <div className="d-flex align-items-center mb-3">
              <Table size={16} className="me-2" style={{ color: 'rgb(59, 130, 246)' }} />
              <h6 className="mb-0" style={{ color: isDark ? '#d1d5db' : '#374151' }}>
                Monthly Breakdown
              </h6>
            </div>
            <div
              className="table-responsive"
              style={{ maxHeight: '260px', overflowY: 'auto' }}
            >
              <table className="table table-sm mb-0">
                <thead style={{ position: 'sticky', top: 0 }}>
                  <tr
                    style={{
                      backgroundColor: isDark ? '#1f2937' : '#f9fafb',
                    }}
                  >
                    <th style={{ color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>
                      Month
                    </th>
                    <th style={{ color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>
                      Current
                    </th>
                    <th style={{ color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>
                      Adjusted
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.Saving_Projection_Table.map((row) => (
                    <tr key={row.Month}>
                      <td style={{ color: isDark ? '#d1d5db' : '#374151' }}>
                        Month {row.Month}
                      </td>
                      <td style={{ color: 'rgb(239, 68, 68)' }}>
                        {formatCurrency(row.Current_Path)}
                      </td>
                      <td style={{ color: 'rgb(16, 185, 129)' }}>
                        {formatCurrency(row.Adjusted_Path)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
