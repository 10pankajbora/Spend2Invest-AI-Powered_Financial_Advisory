import { Activity, Radar } from 'lucide-react';
import { FinancialGauge, FinancialRadar } from '../charts';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface FinancialHealthSectionProps {
  data: FinancialAdvisoryResponse;
}

export function FinancialHealthSection({ data }: FinancialHealthSectionProps) {
  const { isDark } = useTheme();

  return (
    <div className="row g-4">
      <div className="col-md-6">
        <div
          className="card h-100 border-0 shadow-sm"
          style={{ backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
        >
          <div className="card-body">
            <div className="d-flex align-items-center mb-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center me-2"
                style={{
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                  width: '40px',
                  height: '40px',
                }}
              >
                <Activity size={20} style={{ color: 'rgb(16, 185, 129)' }} />
              </div>
              <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
                Financial Health Gauge
              </h5>
            </div>
            <div className="d-flex justify-content-center">
              <FinancialGauge score={data.Financial_Health_Score} />
            </div>
          </div>
        </div>
      </div>

      <div className="col-md-6">
        <div
          className="card h-100 border-0 shadow-sm"
          style={{ backgroundColor: isDark ? '#1f2937' : '#ffffff' }}
        >
          <div className="card-body">
            <div className="d-flex align-items-center mb-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center me-2"
                style={{
                  backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                  width: '40px',
                  height: '40px',
                }}
              >
                <Radar size={20} style={{ color: 'rgb(59, 130, 246)' }} />
              </div>
              <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
                Financial Behaviour
              </h5>
            </div>
            <div style={{ maxHeight: '250px' }}>
              <FinancialRadar persona={data.Persona} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
