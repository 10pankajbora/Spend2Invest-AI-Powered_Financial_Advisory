import { User, Heart, TrendingUp, Target, Wallet } from 'lucide-react';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface FinancialOverviewProps {
  data: FinancialAdvisoryResponse;
}

const personaColors = {
  Low: { border: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', text: '#ef4444' },
  Medium: { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', text: '#f59e0b' },
  High: { border: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', text: '#10b981' },
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
}

export function FinancialOverview({ data }: FinancialOverviewProps) {
  const { isDark } = useTheme();

  const cards = [
    {
      title: 'Persona',
      value: data.Persona,
      subtitle: 'Investor profile',
      icon: User,
      accent: personaColors[data.Persona],
      extra: true,
    },
    {
      title: 'Financial Health',
      value: data.Financial_Health_Score.toFixed(1),
      subtitle: 'Out of 100',
      icon: Heart,
      accent: { border: '#10b981', bg: 'rgba(16, 185, 129, 0.12)', text: '#10b981' },
    },
    {
      title: 'Confidence Score',
      value: `${data.Confidence_Score.toFixed(1)}%`,
      subtitle: 'Model Confidence',
      icon: TrendingUp,
      accent: { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', text: '#f59e0b' },
    },
    {
      title: 'Goal Success',
      value: `${data.Goal_Success_Probability.toFixed(1)}%`,
      subtitle: 'Likelihood of Achievement',
      icon: Target,
      accent: { border: '#3b82f6', bg: 'rgba(59, 130, 246, 0.12)', text: '#3b82f6' },
    },
    {
      title: "Actual Surplus",
      value: formatCurrency((data.Goal_Projection as any).Actual_Monthly_Surplus),
      subtitle: 'Monthly cash flow',
      icon: Wallet,
      accent: { border: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)', text: '#8b5cf6' },
    },
    {
      title: "AI Saving",
      value: formatCurrency(data.Goal_Projection.Estimated_Monthly_Saving),
      subtitle: 'Sustainable savings',
      icon: TrendingUp,
      accent: { border: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)', text: '#06b6d4' },
    }
  ];

  return (
    <div className="row g-4">
      {cards.map((card) => (
        <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
          <div
            className="card h-100 border-0 shadow-sm"
            style={{
              backgroundColor: isDark ? '#111827' : '#ffffff',
              borderRadius: '24px',
            }}
          >
            <div className="card-body d-flex flex-column justify-content-between h-100">
              <div className="d-flex align-items-start justify-content-between gap-3">
                <div>
                  <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
                    {card.title}
                  </p>
                  <h3 className="mb-1 fw-bold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
                    {card.value}
                  </h3>
                  <p className="mb-0" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                    {card.subtitle}
                  </p>
                </div>
                <div
                  className="rounded-pill d-flex align-items-center justify-content-center"
                  style={{
                    width: '52px',
                    height: '52px',
                    border: `1px solid ${card.accent.border}`,
                    backgroundColor: card.accent.bg,
                  }}
                >
                  <card.icon size={22} style={{ color: card.accent.border }} />
                </div>
              </div>
              {card.extra && (
                <div className="mt-4">
                  <span
                    className="badge"
                    style={{
                      backgroundColor: card.accent.bg,
                      color: card.accent.text,
                      padding: '0.65rem 0.9rem',
                      borderRadius: '999px',
                      fontWeight: 700,
                    }}
                  >
                    {data.Persona} risk profile
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
