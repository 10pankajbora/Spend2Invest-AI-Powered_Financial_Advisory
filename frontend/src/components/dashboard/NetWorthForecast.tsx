import {
  TrendingUp
} from "lucide-react";

import { useTheme } from "../../context/ThemeContext";

interface Props {
  forecast: {
    "1_year": number;
    "3_year": number;
    "5_year": number;
  };
}

export function NetWorthForecast({
  forecast
}: Props) {

  const { isDark } = useTheme();

  const cards = [
    {
      title: "1 Year",
      value: forecast["1_year"]
    },
    {
      title: "3 Years",
      value: forecast["3_year"]
    },
    {
      title: "5 Years",
      value: forecast["5_year"]
    }
  ];

  return (
    <div
      className="card border-0 shadow-sm"
      style={{
        backgroundColor:
          isDark
            ? "#111827"
            : "#ffffff",

        borderRadius: "24px"
      }}
    >
      <div className="card-body">

        <div className="d-flex align-items-center mb-4">

          <TrendingUp
            size={32}
            color="#10b981"
          />

          <div className="ms-3">

            <h4 className="fw-bold mb-0">
              Net Worth Forecast
            </h4>

            <small>
              Wealth Projection
            </small>

          </div>

        </div>

        <div className="row">

          {cards.map(card => (

            <div
              key={card.title}
              className="col-md-4"
            >

              <div
                className="p-4 rounded-4 text-center"
                style={{
                  background:
                    isDark
                      ? "#1f2937"
                      : "#f8fafc"
                }}
              >

                <h6>
                  {card.title}
                </h6>

                <h3
                  className="fw-bold"
                  style={{
                    color:"#10b981"
                  }}
                >
                  ₹
                  {card.value.toLocaleString()}
                </h3>

              </div>

            </div>

          ))}

        </div>

      </div>
    </div>
  );
}