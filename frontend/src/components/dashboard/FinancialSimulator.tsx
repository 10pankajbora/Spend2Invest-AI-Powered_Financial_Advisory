import { FormEvent, useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  ChartData,
  ChartOptions,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { ArrowRight, Gauge, Loader2, Rocket, Target, Timer, Wallet, Lightbulb, ArrowUp, Banknote, Activity } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { financialApi } from '../../services/api';
import {
  FinancialAdvisoryRequest,
  SimulationRequest,
  SimulationResponse,
} from '../../types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface FinancialSimulatorProps {
  baseData: FinancialAdvisoryRequest;
}

type ChangeValues = Pick<
  SimulationRequest,
  'salary_change' | 'housing_change' | 'investment_change' | 'non_essential_change'
>;

interface ComparisonCardProps {
  title: string;
  before: string;
  after: string;
  icon: typeof Gauge;
  isDark: boolean;
}

const defaultChanges: ChangeValues = {
  salary_change: 10,
  housing_change: -10,
  investment_change: 10,
  non_essential_change: -20,
};

const changeInputs: Array<{ key: keyof ChangeValues; label: string }> = [
  { key: 'salary_change', label: 'Salary Change %' },
  { key: 'housing_change', label: 'Housing Change %' },
  { key: 'investment_change', label: 'Investment Income Change %' },
  { key: 'non_essential_change', label: 'Non Essential Spending Change %' },
];

function formatNumber(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits }).format(value);
}

function ComparisonCard({ title, before, after, icon: Icon, isDark }: ComparisonCardProps) {
  return (
    <div
      className="h-100 rounded-4 p-3"
      style={{
        backgroundColor: isDark ? '#0f172a' : '#f8fafc',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
      }}
    >
      <div className="d-flex align-items-center gap-2 mb-3">
        <Icon size={18} style={{ color: '#3b82f6' }} />
        <span className="small fw-semibold text-uppercase" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
          {title}
        </span>
      </div>
      <div className="d-flex align-items-center justify-content-between gap-2">
        <span className="fw-semibold" style={{ color: isDark ? '#cbd5e1' : '#475569' }}>{before}</span>
        <ArrowRight size={18} style={{ color: '#8b5cf6', flexShrink: 0 }} />
        <span className="fw-bold text-end" style={{ color: '#10b981' }}>{after}</span>
      </div>
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  icon: React.ElementType;
  iconColor: string;
  gradient: string;
  children: React.ReactNode;
  isDark: boolean;
}

function SummaryCard({ title, icon: Icon, gradient, children, isDark }: SummaryCardProps) {
  return (
    <div className="summary-card h-100 rounded-4 p-3 p-lg-4" style={{ background: isDark ? '#0f172a' : '#f8fafc', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}` }}>
      <div className="d-flex align-items-center gap-2 mb-3">
        <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: 32, height: 32, background: `linear-gradient(135deg, ${gradient})` }}>
          <Icon size={16} color="#ffffff" />
        </div>
        <h6 className="mb-0 fw-bold" style={{ fontSize: '1rem', color: isDark ? '#e2e8f0' : '#334155' }}>
          {title}
        </h6>
      </div>
      {children}
    </div>
  );
}

export function FinancialSimulator({ baseData }: FinancialSimulatorProps) {
  const { isDark } = useTheme();
  const [changes, setChanges] = useState<ChangeValues>(defaultChanges);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chartData = useMemo<ChartData<'bar'> | null>(() => {
    if (!result) return null;
    return {
      labels: ['Health Score', 'Goal Success', 'Monthly Saving'],
      datasets: [
        {
          label: 'Before',
          data: [
            result.before.health_score,
            result.before.success_probability,
            result.before.monthly_saving,
          ],
          backgroundColor: 'rgba(239, 68, 68, 0.75)',
          borderColor: '#ef4444',
          borderWidth: 1,
          borderRadius: 8,
        },
        {
          label: 'After',
          data: [
            result.after.health_score,
            result.after.success_probability,
            result.after.monthly_saving,
          ],
          backgroundColor: 'rgba(16, 185, 129, 0.78)',
          borderColor: '#10b981',
          borderWidth: 1,
          borderRadius: 8,
        },
      ],
    };
  }, [result]);

  const chartOptions = useMemo<ChartOptions<'bar'>>(() => ({
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: isDark ? '#e2e8f0' : '#334155', usePointStyle: true },
      },
      tooltip: {
        callbacks: {
          label: context => `${context.dataset.label}: ${formatNumber(Number(context.raw))}`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.2)' },
        ticks: {
          color: isDark ? '#94a3b8' : '#64748b',
          callback: value => formatNumber(Number(value), 0),
        },
      },
      y: {
        grid: { display: false },
        ticks: { color: isDark ? '#cbd5e1' : '#475569' },
      },
    },
  }), [isDark]);

  const buildRequest = (): SimulationRequest => ({
    Salary: baseData.Salary,
    Investment_Income: baseData.Investment_Income,
    Other_Income: baseData.Other_Income,
    Housing: baseData.Housing,
    Staples: baseData.Staples,
    Nutrition_Supplements: baseData.Nutrition_Supplements,
    Clothing: baseData.Clothing,
    Convenience_Consumption: baseData.Convenience_Consumption,
    Secondary_Goods: baseData.Secondary_Goods,
    Non_Essential_Spending: baseData.Non_Essential_Spending,
    Social_Cultural: baseData.Social_Cultural,
    Existing_Savings_Usage: baseData.Existing_Savings_Usage,
    Taxes: baseData.Taxes,
    Insurance: baseData.Insurance,
    target_amount: baseData.target_amount,
    months: baseData.months,
    ...changes,
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      setResult(await financialApi.simulate(buildRequest()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run the simulation.');
    } finally {
      setIsLoading(false);
    }
  };

  const improvementLabel = result
    ? `${result.improvement_score >= 0 ? '+' : ''}${formatNumber(result.improvement_score)} Points`
    : '';

  const impactColor = result?.impact_level === "High" ? "#10b981" : result?.impact_level === "Moderate" ? "#f59e0b" : "#ef4444";

  return (
    <div
      className="card border-0 shadow-sm"
      style={{
        backgroundColor: isDark ? '#111827' : '#ffffff',
        borderRadius: '24px',
        border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
      }}
    >
      <style>{`
        .summary-card { transition: transform 0.25s ease, box-shadow 0.25s ease; }
        .summary-card:hover { transform: translateY(-4px); box-shadow: 0 8px 25px ${isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.08)'}; }
      `}</style>

      <div className="card-body p-4">
        <div className="d-flex align-items-center gap-3 mb-4">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 52, height: 52, background: 'rgba(139, 92, 246, 0.14)' }}
          >
            <Rocket size={25} style={{ color: '#8b5cf6' }} />
          </div>
          <div>
            <p className="mb-1 small text-uppercase" style={{ letterSpacing: '0.12em', color: isDark ? '#94a3b8' : '#6b7280' }}>
              What-if analysis
            </p>
            <h4 className="mb-0 fw-bold" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
              🚀 Financial Simulator
            </h4>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            {changeInputs.map(input => (
              <div className="col-12 col-sm-6 col-xl-3" key={input.key}>
                <label className="form-label fw-semibold" htmlFor={input.key} style={{ color: isDark ? '#cbd5e1' : '#374151' }}>
                  {input.label}
                </label>
                <input
                  id={input.key}
                  type="number"
                  min={-100}
                  max={1000}
                  step="1"
                  required
                  className="form-control rounded-3"
                  value={changes[input.key]}
                  onChange={event => {
                    setChanges(current => ({ ...current, [input.key]: Number(event.target.value) }));
                    setResult(null);
                  }}
                  style={{
                    color: isDark ? '#f8fafc' : '#111827',
                    backgroundColor: isDark ? '#0f172a' : '#f8fafc',
                    borderColor: isDark ? '#334155' : '#dbeafe',
                  }}
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn mt-4 rounded-pill d-inline-flex align-items-center gap-2"
            style={{
              color: '#ffffff',
              border: 0,
              padding: '11px 22px',
              background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
            }}
          >
            {isLoading ? <Loader2 size={19} className="spin" /> : <Rocket size={19} />}
            {isLoading ? 'Running Simulation...' : 'Run Simulation'}
          </button>
        </form>

        {error && <div className="alert alert-danger mt-4 mb-0" role="alert">{error}</div>}

        {result && chartData && (
          <div className="mt-5">
            {/* BEFORE VS AFTER KPI CARDS */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6 col-xl-3">
                <ComparisonCard title="Health Score" before={formatNumber(result.before.health_score)} after={formatNumber(result.after.health_score)} icon={Gauge} isDark={isDark} />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <ComparisonCard title="Goal Success" before={`${formatNumber(result.before.success_probability)}%`} after={`${formatNumber(result.after.success_probability)}%`} icon={Target} isDark={isDark} />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <ComparisonCard title="Monthly Saving" before={`₹${formatNumber(result.before.monthly_saving)}`} after={`₹${formatNumber(result.after.monthly_saving)}`} icon={Wallet} isDark={isDark} />
              </div>
              <div className="col-12 col-sm-6 col-xl-3">
                <ComparisonCard title="Time To Goal" before={result.before.time_to_goal} after={result.after.time_to_goal} icon={Timer} isDark={isDark} />
              </div>
            </div>

            {/* FULL WIDTH BAR CHART */}
            <div className="rounded-4 p-3 mb-4" style={{ minHeight: 330, backgroundColor: isDark ? '#0f172a' : '#f8fafc', border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}` }}>
              <h6 className="fw-semibold mb-3" style={{ color: isDark ? '#f8fafc' : '#111827' }}>Before vs After</h6>
              <div style={{ height: 270 }}><Bar data={chartData} options={chartOptions} /></div>
            </div>

            {/* AI FINANCIAL INSIGHT */}
            {result.insight && (
              <div
                className="rounded-4 p-3 mb-4 d-flex align-items-center gap-3"
                style={{
                  background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1), rgba(124, 58, 237, 0.1))',
                  border: `1px solid ${isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(124, 58, 237, 0.2)'}`,
                  minHeight: '90px',
                  maxHeight: '110px'
                }}
              >
                <Lightbulb size={24} style={{ color: '#3b82f6', flexShrink: 0 }} />
                <p className="mb-0" style={{ color: isDark ? '#bfdbfe' : '#1e3a8a', fontSize: '0.9rem' }}>
                  <strong>AI Insight:</strong>{' '}
                  {result.insight}
                </p>
              </div>
            )}

            {/* SUMMARY METRICS GRID */}
            <div className="row g-3 g-lg-4">
              <div className="col-12 col-md-6">
                <SummaryCard title="Financial Improvement" icon={Rocket} iconColor="#fff" gradient="rgb(16, 185, 129), rgb(5, 150, 105)" isDark={isDark}>
                  <h3 className="fw-bold mb-1" style={{ fontSize: 28, color: isDark ? '#f8fafc' : '#111827' }}>{improvementLabel}</h3>
                  <span className="fw-semibold" style={{ color: impactColor }}>{result.impact_level} Impact</span>
                </SummaryCard>
              </div>
              <div className="col-12 col-md-6">
                <SummaryCard title="Goal Gap" icon={Target} iconColor="#fff" gradient="rgb(245, 158, 11), rgb(217, 119, 6)" isDark={isDark}>
                  <div className="d-flex justify-content-between align-items-baseline">
                    <div>
                      <span className="small" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Before</span>
                      <p className="fw-semibold mb-0" style={{ color: '#ef4444' }}>₹{formatNumber(result.goal_gap_before)}</p>
                    </div>
                    <ArrowRight size={18} style={{ color: '#8b5cf6' }} />
                    <div>
                      <span className="small" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>After</span>
                      <p className="fw-semibold mb-0" style={{ color: '#10b981' }}>₹{formatNumber(result.goal_gap_after)}</p>
                    </div>
                  </div>
                </SummaryCard>
              </div>
              <div className="col-12 col-md-6">
                <SummaryCard title="Health Improvement" icon={Activity} iconColor="#fff" gradient="rgb(236, 72, 153), rgb(219, 39, 119)" isDark={isDark}>
                  <h3 className="fw-bold mb-1" style={{ fontSize: 28, color: isDark ? '#f8fafc' : '#111827' }}>
                    +{formatNumber(result.delta.health_score)}
                  </h3>
                  <span className="fw-semibold" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Points Increase</span>
                </SummaryCard>
              </div>
              <div className="col-12 col-md-6">
                <SummaryCard title="Saving Gain" icon={Banknote} iconColor="#fff" gradient="rgb(14, 165, 233), rgb(2, 132, 199)" isDark={isDark}>
                  <h3 className="fw-bold mb-1 d-flex align-items-center gap-2" style={{ fontSize: 28, color: result.delta.monthly_saving > 0 ? '#10b981' : '#ef4444' }}>
                    <ArrowUp size={22} />
                    ₹{formatNumber(result.delta.monthly_saving)}
                  </h3>
                  <span className="fw-semibold" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>Per Month</span>
                </SummaryCard>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
