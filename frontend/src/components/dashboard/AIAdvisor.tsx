import { Sparkles, Lightbulb } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface AIAdvisorProps {
  advice: string;
}

export function AIAdvisor({ advice }: AIAdvisorProps) {
  const { isDark } = useTheme();

  return (
    <div
      className="card border-0 shadow-sm"
      style={{
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
      }}
    >
      <div className="card-body">
        <div className="d-flex align-items-center mb-4">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center me-2"
            style={{
              background: 'linear-gradient(135deg, rgb(59, 130, 246), rgb(139, 92, 246))',
              width: '40px',
              height: '40px',
            }}
          >
            <Sparkles size={20} style={{ color: '#ffffff' }} />
          </div>
          <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f3f4f6' : '#111827' }}>
            AI Advisor
          </h5>
        </div>

        <div
          className="p-4 rounded position-relative"
          style={{
            background: isDark
              ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))'
              : 'linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(139, 92, 246, 0.05))',
            borderLeft: '4px solid',
            borderImage: 'linear-gradient(to bottom, rgb(59, 130, 246), rgb(139, 92, 246)) 1',
          }}
        >
          <Lightbulb
            size={24}
            className="position-absolute"
            style={{
              top: '12px',
              right: '12px',
              color: 'rgba(59, 130, 246, 0.3)',
            }}
          />
          <p
            className="mb-0"
            style={{
              color: isDark ? '#e5e7eb' : '#374151',
              lineHeight: 1.7,
              fontSize: '0.95rem',
            }}
          >
            {advice}
          </p>
        </div>
      </div>
    </div>
  );
}
