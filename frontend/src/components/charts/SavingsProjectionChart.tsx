import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TooltipItem,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';
import { FinancialAdvisoryResponse } from '../../types/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface SavingsProjectionChartProps {
  data: FinancialAdvisoryResponse['Saving_Projection_Table'];
  goalAmount: number;
}

export function SavingsProjectionChart({ data, goalAmount }: SavingsProjectionChartProps) {
  const { isDark } = useTheme();

  const labels = data.map((d) => `Month ${d.Month}`);

  const cumulativeCurrent = data.reduce((acc: number[], d) => {
    acc.push((acc[acc.length - 1] || 0) + d.Current_Path);
    return acc;
  }, []);

  const cumulativeAdjusted = data.reduce((acc: number[], d) => {
    acc.push((acc[acc.length - 1] || 0) + d.Adjusted_Path);
    return acc;
  }, []);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Current Path',
        data: cumulativeCurrent,
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.3,
        fill: false,
      },
      {
        label: 'Adjusted Path',
        data: cumulativeAdjusted,
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        fill: false,
      },
      {
        label: 'Goal Target',
        data: data.map(() => goalAmount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderDash: [5, 5],
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: isDark ? '#d1d5db' : '#374151',
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: (context: TooltipItem<'line'>) => {
            const value = context.raw as number;
            const label = context.dataset.label || '';
            return `${label}: ${formatCurrency(value)}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: isDark ? '#9ca3af' : '#6b7280',
        },
        grid: {
          color: isDark ? '#374151' : '#f3f4f6',
        },
      },
      y: {
        ticks: {
          color: isDark ? '#9ca3af' : '#6b7280',
          callback: (value: string | number) => formatCurrency(Number(value)),
        },
        grid: {
          color: isDark ? '#374151' : '#f3f4f6',
        },
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

function formatCurrency(value: number): string {
  if (value >= 100000) {
    return `${(value / 100000).toFixed(1)}L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}
