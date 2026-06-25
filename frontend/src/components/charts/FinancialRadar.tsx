import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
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
  Low: [30, 40, 25, 35, 45],
  Medium: [55, 60, 50, 55, 60],
  High: [80, 85, 75, 70, 85],
};

export function FinancialRadar({ persona }: FinancialRadarProps) {
  const { isDark } = useTheme();

  const data = {
    labels: [
      'Saving Discipline',
      'Spending Control',
      'Investment Potential',
      'Risk Awareness',
      'Financial Stability',
    ],
    datasets: [
      {
        label: 'Financial Behaviour',
        data: personaValues[persona],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(59, 130, 246)',
      },
    ],
  };

  const options = {
    scales: {
      r: {
        angleLines: {
          color: isDark ? '#374151' : '#e5e7eb',
        },
        grid: {
          color: isDark ? '#374151' : '#e5e7eb',
        },
        pointLabels: {
          color: isDark ? '#d1d5db' : '#374151',
          font: {
            size: 11,
          },
        },
        ticks: {
          backdropColor: 'transparent',
          color: isDark ? '#9ca3af' : '#6b7280',
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
    plugins: {
      legend: {
        display: false,
      },
    },
    maintainAspectRatio: true,
  };

  return <Radar data={data} options={options} />;
}
