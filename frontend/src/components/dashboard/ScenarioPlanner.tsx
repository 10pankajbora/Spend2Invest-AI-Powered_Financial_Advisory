import {
  Rocket,
  AlertTriangle,
  Home,
  Car,
  TrendingUp,
  Umbrella,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { FinancialAdvisoryRequest } from "../../types/api";

interface ScenarioPlannerProps {
  runScenario: (scenarioId: string) => void;
  baseData: FinancialAdvisoryRequest;
  result?: any;
}

const scenarios = [
  {
    id: "salary_hike",
    title: "Salary Hike",
    description: "Increase salary by 20%",
    icon: Rocket,
    color: "#10b981"
  },
  {
    id: "job_loss",
    title: "Job Loss",
    description: "Lose salary income",
    icon: AlertTriangle,
    color: "#ef4444"
  },
  {
    id: "home_loan",
    title: "Home Loan",
    description: "Add ₹15,000 EMI",
    icon: Home,
    color: "#3b82f6"
  },
  {
    id: "buy_car",
    title: "Buy Car",
    description: "Add ₹8,000 EMI",
    icon: Car,
    color: "#f59e0b"
  },
  {
    id: "increase_sip",
    title: "Increase SIP",
    description: "Invest extra ₹5,000",
    icon: TrendingUp,
    color: "#8b5cf6"
  },
  {
    id: "retirement",
    title: "Retirement Goal",
    description: "Save aggressively",
    icon: Umbrella,
    color: "#06b6d4"
  }
];

export function ScenarioPlanner({
  runScenario,
  result
}: ScenarioPlannerProps) {
  const { isDark } = useTheme();

  return (
    <div
      className="card border-0 shadow-sm mt-5"
      style={{
        backgroundColor: isDark ? "#111827" : "#ffffff",
        borderRadius: "24px"
      }}
    >
      <div className="card-body p-4">

        <h3
          className="fw-bold mb-2"
          style={{
            color: isDark ? "#f8fafc" : "#111827"
          }}
        >
          🎯 Scenario Planner
        </h3>

        <p
          className="mb-4"
          style={{
            color: isDark ? "#94a3b8" : "#64748b"
          }}
        >
          Explore how future life events affect your finances.
        </p>

        <div className="row g-4">

          {scenarios.map((scenario) => {

            const isSelected = result && result.scenario === scenario.id;
            const Icon = scenario.icon;

            return (
              <div
                key={scenario.id}
                className="col-md-4"
              >
                <div
                  onClick={() => runScenario(scenario.id)}
                  className="h-100 p-4"
                  style={{
                    cursor: "pointer",
                    borderRadius: "20px",
                    backgroundColor: isSelected ? (isDark ? 'rgba(59, 130, 246, 0.15)' : '#eef2ff') : (isDark ? "#1f2937" : "#f8fafc"),
                    border: `2px solid ${isSelected ? '#3b82f6' : (isDark ? "#374151" : "#e5e7eb")}`,
                    transition: "0.3s"
                  }}
                >
                  <div
                    className="mb-3"
                    style={{
                      color: scenario.color
                    }}
                  >
                    <Icon size={36} />
                  </div>

                  <h5
                    className="fw-bold"
                    style={{
                      color: isDark
                        ? "#f8fafc"
                        : "#111827"
                    }}
                  >
                    {scenario.title}
                  </h5>

                  <p
                    style={{
                      color: isDark
                        ? "#94a3b8"
                        : "#64748b"
                    }}
                  >
                    {scenario.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}