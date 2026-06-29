import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  TooltipItem,
} from 'chart.js';
import { useTheme } from '../../context/ThemeContext';
import { ExpenseData } from '../../types/api';

ChartJS.register(ArcElement, Tooltip, Legend);

interface ExpensePieChartProps {
  expenses: ExpenseData;
}

const colors = [
  'rgb(59, 130, 246)',
  'rgb(16, 185, 129)',
  'rgb(245, 158, 11)',
  'rgb(239, 68, 68)',
  'rgb(139, 92, 246)',
];

export function ExpensePieChart({ expenses }: ExpensePieChartProps) {
  const { isDark } = useTheme();

  const data = {
    labels: [
      'Housing',
      'Staples',
      'Insurance',
      'Taxes',
      'Discretionary',
    ],
    datasets: [
      {
        data: [
          expenses.Housing,
          expenses.Staples,
          expenses.Insurance,
          expenses.Taxes ?? 0,
          expenses.Discretionary_Spending ?? 0,
        ],
        backgroundColor: colors,
        borderColor: isDark ? '#1f2937' : '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          color: isDark ? '#d1d5db' : '#374151',
          padding: 12,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        callbacks: {
          label: (context: TooltipItem<'pie'>) => {
            const value = context.raw as number;
            return `${context.label}: ${formatCurrency(value)}`;
          },
        },
      },
    },
    maintainAspectRatio: true,
  };

  return <Pie data={data} options={options} />;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}
