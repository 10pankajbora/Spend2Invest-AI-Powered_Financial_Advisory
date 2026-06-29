import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface FinancialRadarProps {
  persona: 'Low' | 'Medium' | 'High';
}

const personaValues: Record<'Low' | 'Medium' | 'High', number[]> = {
  Low: [35, 42, 30, 33, 40],
  Medium: [60, 62, 55, 58, 60],
  High: [82, 80, 78, 84, 88],
};

export function FinancialBehaviorRadar({ persona }: FinancialRadarProps) {
  const { isDark } = useTheme();

  const data = {
    labels: [
      'Savings Discipline',
      'Investment Behaviour',
      'Expense Management',
      'Goal Planning',
      'Financial Stability',
    ],
    datasets: [
      {
        label: 'Behaviour Score',
        data: personaValues[persona],
        backgroundColor: 'rgba(59, 130, 246, 0.22)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 3,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#ffffff',
        pointHoverRadius: 6,
        fill: true,
      },
    ],
  };

  const options: ChartOptions<'radar'> = {
    maintainAspectRatio: false,
    responsive: true,
    scales: {
      r: {
        angleLines: { color: isDark ? '#334155' : '#e2e8f0' },
        grid: { color: isDark ? '#334155' : '#e2e8f0' },
        pointLabels: {
          color: isDark ? '#e2e8f0' : '#334155',
          font: { size: 13, weight: 'bold' },
        },
        ticks: {
          display: false,
        },
        min: 0,
        max: 100,
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#f8fafc' : '#111827',
        bodyColor: isDark ? '#e2e8f0' : '#334155',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        borderWidth: 1,
      },
    },
    layout: { padding: 10 },
  };

  return (
    <div
      className="card h-100 border-0 shadow-sm"
      style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}
    >
      <div className="card-body d-flex flex-column h-100">
        <div className="d-flex align-items-center justify-content-between mb-4">
          <div>
            <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
              Financial Behaviour
            </p>
            <h5 className="mb-0 fw-semibold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              Behaviour Radar
            </h5>
          </div>
          <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.12)', color: 'rgb(59, 130, 246)', fontWeight: 600 }}>
            {persona} Profile
          </span>
        </div>
        <div style={{ position: 'relative', flex: 1, minHeight: '320px' }}>
          <Radar data={data} options={options} />
        </div>
      </div>
    </div>
  );
}
