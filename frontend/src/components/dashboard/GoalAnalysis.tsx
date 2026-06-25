import { Target, Clock, CheckCircle2, AlertTriangle, TrendingUp, Lightbulb } from 'lucide-react';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface GoalAnalysisProps {
  data: FinancialAdvisoryResponse;
}

function MetricCard({ title, value, icon: Icon }: { title: string, value: string, icon?: React.ElementType }) {
  const { isDark } = useTheme();
  return (
    <div className="p-3 rounded h-100" style={{ backgroundColor: isDark ? '#0f172a' : '#f8fafc' }}>
      <div className="d-flex align-items-center gap-2 mb-2">
        {Icon && <Icon size={18} style={{ color: 'rgb(59, 130, 246)' }} />}
        <span className="text-uppercase small fw-semibold" style={{ color: isDark ? '#94a3b8' : '#6b7280', letterSpacing: '0.12em' }}>
          {title}
        </span>
      </div>
      <p
        className="mb-0 fw-bold"
        style={{ color: isDark ? '#f8fafc' : '#111827', fontSize: '1.05rem' }}
      >
        {value}
      </p>
    </div>
  );
}

export function GoalAnalysis({ data }: GoalAnalysisProps) {
  const { isDark } = useTheme();
  const status = data.Goal.Feasibility_Status;
  const isEasy = status.toLowerCase().includes('easily');
  const isAdjust = status.toLowerCase().includes('adjustment');
  const badgeColor = isEasy ? 'rgb(16, 185, 129)' : isAdjust ? 'rgb(245, 158, 11)' : 'rgb(239, 68, 68)';
  const badgeBg = isEasy ? 'rgba(16, 185, 129, 0.12)' : isAdjust ? 'rgba(245, 158, 11, 0.12)' : 'rgba(239, 68, 68, 0.12)';

  return (
    <div className="card border-0 shadow-sm" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}>
      <div className="card-body">
        <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-3 mb-4">
          <div>
            <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
              Goal Analysis
            </p>
            <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              Goal Readiness Snapshot
            </h5>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="rounded-pill px-3 py-2 fw-semibold" style={{ backgroundColor: badgeBg, color: badgeColor }}>
              {status}
            </span>
            {isEasy ? (
              <CheckCircle2 size={20} style={{ color: badgeColor }} />
            ) : (
              <AlertTriangle size={20} style={{ color: badgeColor }} />
            )}
          </div>
        </div>

        <div className="row g-3 mb-4">
          {[
            { label: 'Target Amount', value: formatCurrency(data.Goal.Target_Amount), icon: Target },
            { label: 'Timeline', value: `${data.Goal.Months} Months`, icon: Clock },
            { label: 'Success Probability', value: `${data.Goal_Success_Probability.toFixed(1)}%`, icon: TrendingUp },
          ].map((item) => (
            <div key={item.label} className="col-12 col-md-4">
              <MetricCard title={item.label} value={item.value} icon={item.icon} />
            </div>
          ))}
        </div>

        <div className="row g-3">
          <div className="col-md-3">
            <MetricCard
              title="Actual Surplus"
              value={formatCurrency(
                (data.Goal_Projection as any).Actual_Monthly_Surplus || 0
              )}
            />
          </div>

          <div className="col-md-3">
            <MetricCard
              title="AI Sustainable Saving"
              value={formatCurrency(
                data.Goal_Projection.Estimated_Monthly_Saving
              )}
            />
          </div>
          <div className="col-12 col-md-6">
            <MetricCard
              title="Time to Reach Goal"
              value={data.Goal_Projection.Estimated_Time_To_Reach_Goal}
            />
          </div>
        </div>

        <div
          className="alert alert-info mt-4 d-flex align-items-start gap-3"
          style={{
            backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.08)',
            borderColor: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.15)',
            color: isDark ? '#bfdbfe' : '#1e3a8a'
          }}
        >
          <Lightbulb size={22} style={{ color: 'rgb(59, 130, 246)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>AI Insight:</strong> Although you currently have a surplus of
            <strong className='mx-1'>{formatCurrency((data.Goal_Projection as any).Actual_Monthly_Surplus || 0)}</strong>
            available after expenses, your behavioral saving model predicts a more
            sustainable saving capacity of
            <strong className='mx-1'>{formatCurrency(
              data.Goal_Projection.Estimated_Monthly_Saving
            )}</strong>
            per month. This gap is often due to discretionary spending patterns.
          </div>
        </div>

        <div className="mt-4 p-4 rounded" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}` }}>
          <div className="d-flex align-items-start gap-3">
            <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '42px', height: '42px', backgroundColor: 'rgba(59, 130, 246, 0.12)' }}>
              <TrendingUp size={20} style={{ color: 'rgb(59, 130, 246)' }} />
            </div>
            <div>
              <p className="mb-2 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
                Deduction Plan
              </p>
              <p className="mb-0" style={{ color: isDark ? '#cbd5e1' : '#475569', lineHeight: 1.75 }}>
                {data.Deduction_Plan.Message}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}
