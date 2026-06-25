import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';

ChartJS.register(ArcElement, Tooltip, Legend);

interface FinancialGaugeProps {
  score: number;
}

export function FinancialGauge({ score }: FinancialGaugeProps) {
  const { isDark } = useTheme();

  const getScoreColor = (value: number) => {
    if (value >= 80) return '#10b981';
    if (value >= 60) return '#f59e0b';
    if (value >= 40) return '#f97316';
    return '#ef4444';
  };

  const data = {
    datasets: [
      {
        data: [score, 100 - score],
        backgroundColor: [getScoreColor(score), isDark ? '#374151' : '#e5e7eb'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
        cutout: '75%',
      },
    ],
  };

  const options = {
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    maintainAspectRatio: true,
    responsive: true,
  };

  return (
    <div className="gauge-container">
      <div className="gauge-chart">
        <Doughnut data={data} options={options} />
        <div className="gauge-value" style={{ color: getScoreColor(score) }}>
          {score.toFixed(1)}
        </div>
      </div>
      <div className="gauge-labels">
        <span>0</span>
        <span>50</span>
        <span>100</span>
      </div>
    </div>
  );
}
