import { User, Heart, Target, TrendingUp } from 'lucide-react';
import { FinancialAdvisoryResponse } from '../../types/api';
import { useTheme } from '../../context/ThemeContext';

interface FinancialOverviewCardsProps {
  data: FinancialAdvisoryResponse;
}

export function FinancialOverviewCards({ data }: FinancialOverviewCardsProps) {
  const { isDark } = useTheme();

  const cards = [
    {
      title: 'Persona',
      value: data.Persona,
      icon: User,
      color: 'rgb(59, 130, 246)',
      bgColor: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(59, 130, 246, 0.1)',
    },
    {
      title: 'Financial Health Score',
      value: data.Financial_Health_Score.toFixed(1),
      subtitle: 'out of 100',
      icon: Heart,
      color: 'rgb(16, 185, 129)',
      bgColor: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)',
    },
    {
      title: 'Confidence Score',
      value: `${data.Confidence_Score.toFixed(1)}%`,
      subtitle: 'model confidence',
      icon: TrendingUp,
      color: 'rgb(245, 158, 11)',
      bgColor: isDark ? 'rgba(245, 158, 11, 0.1)' : 'rgba(245, 158, 11, 0.1)',
    },
    {
      title: 'Goal Success Probability',
      value: `${data.Goal_Success_Probability.toFixed(1)}%`,
      subtitle: 'likelihood of achievement',
      icon: Target,
      color: 'rgb(139, 92, 246)',
      bgColor: isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.1)',
    },
  ];

  return (
    <div className="row g-4">
      {cards.map((card) => (
        <div key={card.title} className="col-12 col-sm-6 col-lg-3">
          <div
            className="card h-100 border-0 shadow-sm"
            style={{
              backgroundColor: isDark ? '#1f2937' : '#ffffff',
            }}
          >
            <div className="card-body d-flex align-items-center">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center me-3"
                style={{
                  backgroundColor: card.bgColor,
                  width: '48px',
                  height: '48px',
                }}
              >
                <card.icon size={24} style={{ color: card.color }} />
              </div>
              <div>
                <h6
                  className="mb-1"
                  style={{ color: isDark ? '#9ca3af' : '#6b7280', fontSize: '0.875rem' }}
                >
                  {card.title}
                </h6>
                <h4
                  className="mb-0 fw-bold"
                  style={{ color: isDark ? '#f3f4f6' : '#111827' }}
                >
                  {card.value}
                </h4>
                {card.subtitle && (
                  <small style={{ color: isDark ? '#6b7280' : '#9ca3af' }}>
                    {card.subtitle}
                  </small>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
