import {
  Sparkles,
  Lightbulb,
  Shield,
  Wallet,
  PiggyBank,
  TrendingUp,
  Star,
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

import { AIAdvice } from "../../types/api";

interface AIAdvisorPanelProps {
  advice: AIAdvice;
}

export function AIAdvisorPanel({
  advice,
}: AIAdvisorPanelProps) {
  const { isDark } = useTheme();

  const cardStyle = {
    backgroundColor: isDark ? "#111827" : "#ffffff",
    borderRadius: "24px",
    border: `1px solid ${isDark ? "#334155" : "#e5e7eb"}`,
  };

  const innerCard = {
    background: isDark
      ? "#1e293b"
      : "#f8fafc",
    borderRadius: "18px",
    padding: "18px",
    height: "100%",
  };

  return (
    <div
      className="card border-0 shadow-sm"
      style={cardStyle}
    >
      <div className="card-body p-4">

        {/* Header */}

        <div className="d-flex justify-content-between align-items-center mb-4">

          <div className="d-flex align-items-center gap-3">

            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: 56,
                height: 56,
                background:
                  "linear-gradient(135deg,#3b82f6,#8b5cf6)"
              }}
            >
              <Sparkles
                color="white"
                size={26}
              />
            </div>

            <div>

              <small
                style={{
                  color: isDark
                    ? "#94a3b8"
                    : "#64748b",
                }}
              >
                AI FINANCIAL ADVISOR
              </small>

              <h4
                className="fw-bold mb-0"
                style={{
                  color: isDark
                    ? "#fff"
                    : "#111827",
                }}
              >
                Personalized Recommendations
              </h4>

            </div>

          </div>

          <Lightbulb
            size={30}
            color="#3b82f6"
          />

        </div>

        {/* Top Metrics */}

        <div className="row g-3 mb-4">

          <div className="col-md-4">

            <div style={innerCard}>

              <small>Priority</small>

              <h5 className="fw-bold mt-2">
                {advice.priority || "N/A"}
              </h5>

            </div>

          </div>

          <div className="col-md-4">

            <div style={innerCard}>

              <small>Overall Rating</small>

              <h5 className="fw-bold mt-2">

                <Star
                  size={18}
                  color="#f59e0b"
                />

                {" "}
                {advice.overall_rating || "N/A"}

              </h5>

            </div>

          </div>

          <div className="col-md-4">

            <div style={innerCard}>

              <small>Confidence</small>

              <h5 className="fw-bold mt-2">
                {advice.confidence || "N/A"}
              </h5>

            </div>

          </div>

        </div>

        {/* Summary */}

        <div
          className="mb-4"
          style={innerCard}
        >

          <h5
            className="fw-bold mb-3"
            style={{
              color: "#3b82f6",
            }}
          >
            Financial Summary
          </h5>

          <p
            className="mb-0"
            style={{
              lineHeight: 1.8,
            }}
          >
            {advice.summary || "No summary available."}
          </p>

        </div>

        <div className="row g-4">

          <div className="col-md-6">

            <div style={innerCard}>

              <h5
                className="fw-bold mb-3"
                style={{
                  color: "#10b981",
                }}
              >
                <Wallet size={18} />

                {" "}
                Spending Advice

              </h5>

              <ul>

                {advice.spending_advice?.length > 0 ? (
                  advice.spending_advice.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))
                ) : (
                  <li>No spending advice available.</li>
                )}
              </ul>

            </div>

          </div>

          <div className="col-md-6">

            <div style={innerCard}>

              <h5
                className="fw-bold mb-3"
                style={{
                  color: "#3b82f6",
                }}
              >
                <PiggyBank
                  size={18}
                />

                {" "}
                Savings Advice

              </h5>

              <ul>

                {advice.savings_advice?.length > 0 ? (
                  advice.savings_advice.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))
                ) : (
                  <li>No savings advice available.</li>
                )}
              </ul>

            </div>

          </div>

          <div className="col-md-6">

            <div style={innerCard}>

              <h5
                className="fw-bold mb-3"
                style={{
                  color: "#ef4444",
                }}
              >
                <Shield
                  size={18}
                />

                {" "}
                Risk Assessment

              </h5>

              <p>
                {advice.risk_assessment || "No risk assessment available."}
              </p>

            </div>

          </div>

          <div className="col-md-6">

            <div style={innerCard}>

              <h5
                className="fw-bold mb-3"
                style={{
                  color: "#8b5cf6",
                }}
              >
                <TrendingUp
                  size={18}
                />

                {" "}
                Investment Suggestions

              </h5>

              <ul>

                {advice.investment_suggestion?.length > 0 ? (
                  advice.investment_suggestion.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))
                ) : (
                  <li>No investment suggestions available.</li>
                )}
              </ul>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}