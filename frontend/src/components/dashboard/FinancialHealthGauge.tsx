import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

interface FinancialHealthGaugeProps {
  score: number;
}

export function FinancialHealthGauge({ score }: FinancialHealthGaugeProps) {
  const { isDark } = useTheme();

  const getScoreColor = (value: number) => {
    if (value >= 70) return '#10b981';
    if (value >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const gaugeColor = getScoreColor(score);

  const data = {
    datasets: [
      {
        data: [score, Math.max(0, 100 - score)],
        backgroundColor: [gaugeColor, isDark ? '#1f2937' : '#e5e7eb'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
        cutout: '78%',
      },
    ],
  };

  const options = {
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    maintainAspectRatio: false,
    responsive: true,
  };

  return (
    <div
      className="card h-100 border-0 shadow-sm"
      style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}
    >
      <div className="card-body d-flex flex-column align-items-center justify-content-center text-center">
        <div className="mb-3" style={{ color: isDark ? '#94a3b8' : '#6b7280', textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '0.78rem' }}>
          Financial Health Gauge
        </div>
        <div style={{ width: '80%', maxWidth: '320px', position: 'relative' }}>
          <Doughnut data={data} options={options} />
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -55%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}>
            <span style={{ fontSize: '2.25rem', fontWeight: 700, color: isDark ? '#f8fafc' : '#111827' }}>
              {score.toFixed(0)}
            </span>
            <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '0.9rem' }}>
              out of 100
            </span>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center w-100 mt-4" style={{ maxWidth: '360px' }}>
          <span style={{ color: '#ef4444', fontSize: '0.8rem' }}>0</span>
          <span style={{ color: '#f59e0b', fontSize: '0.8rem' }}>40</span>
          <span style={{ color: '#10b981', fontSize: '0.8rem' }}>70+</span>
        </div>
      </div>
    </div>
  );
}
