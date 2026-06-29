import { useState } from 'react';
import { Sun, Moon, Send, Loader2, AlertCircle, Download, ArrowUp, ArrowDown } from 'lucide-react';
import { ThemeProvider, useTheme } from '../../context/ThemeContext';
import { FinancialOverview } from './FinancialOverview';
import { FinancialHealthGauge } from './FinancialHealthGauge';
import { FinancialBehaviorRadar } from './FinancialBehaviorRadar';
import { ExpenseBreakdown } from './ExpenseBreakdown';
import { IncomeOverview } from './IncomeOverview';
import { GoalAnalysis } from './GoalAnalysis';
import { SavingsProjectionChart } from './SavingsProjectionChart';
import { SavingsProjectionTable } from './SavingsProjectionTable';
import { AIAdvisorPanel } from './AIAdvisorPanel';
import { AIAdvisorChat } from './AIAdvisorChat';
import { FinancialSimulator } from './FinancialSimulator';
import { IncomeData, ExpenseData, FinancialAdvisoryResponse, FinancialAdvisoryRequest, AIAdvice } from '../../types/api';
import { useFinancialAdvisory } from '../../hooks/useFinancialAdvisory';
import { financialApi } from '../../services/api';
import { ScenarioPlanner } from './ScenarioPlanner';
import { NetWorthForecast } from './NetWorthForecast';
import 'bootstrap/dist/css/bootstrap.min.css';

interface FormData {
  salary: string;
  investmentIncome: string;
  otherIncome: string;
  housing: string;
  staples: string;
  nutritionSupplements: string;
  clothing: string;
  insurance: string;
  convenienceConsumption: string;
  secondaryGoods: string;
  nonEssentialSpending: string;
  socialCultural: string;
  existingSavingsUsage: string;
  taxes: string;
  monthlySavingsGoal: string;
  goalTarget: string;
  goalMonths: string;
}

function buildFinancialRequest(formData: FormData): FinancialAdvisoryRequest {
  return {
    Salary: parseFloat(formData.salary) || 0,
    Investment_Income: parseFloat(formData.investmentIncome) || 0,
    Other_Income: parseFloat(formData.otherIncome) || 0,
    Housing: parseFloat(formData.housing) || 0,
    Staples: parseFloat(formData.staples) || 0,
    Nutrition_Supplements: parseFloat(formData.nutritionSupplements) || 0,
    Clothing: parseFloat(formData.clothing) || 0,
    Insurance: parseFloat(formData.insurance) || 0,
    Convenience_Consumption: parseFloat(formData.convenienceConsumption) || 0,
    Secondary_Goods: parseFloat(formData.secondaryGoods) || 0,
    Non_Essential_Spending: parseFloat(formData.nonEssentialSpending) || 0,
    Social_Cultural: parseFloat(formData.socialCultural) || 0,
    Existing_Savings_Usage: parseFloat(formData.existingSavingsUsage) || 0,
    Taxes: parseFloat(formData.taxes) || 0,
    Monthly_Savings_Goal: parseFloat(formData.monthlySavingsGoal) || 0,
    target_amount: parseFloat(formData.goalTarget) || 0,
    months: parseInt(formData.goalMonths) || 12,
  };
}

interface ScenarioResult {
  scenario: string;
  currentSaving: number;
  projectedSaving: number;
  difference: number;
  impact: string;
}

interface ChatTranscriptEntry {
  prompt: string;
  response: string;
}

function DashboardContent() {
  const { isDark, toggleTheme } = useTheme();
  const [showDashboard, setShowDashboard] = useState(false);
  const { data: apiData, income: storedIncome, expenses: storedExpenses, isLoading, error, fetchData, reset } = useFinancialAdvisory();
  const [localData, setLocalData] = useState<{ financial: FinancialAdvisoryResponse; income: IncomeData; expenses: ExpenseData; advice: AIAdvice;} | null>(null);
  const [scenarioResult, setScenarioResult] = useState<ScenarioResult | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [chatTranscript, setChatTranscript] = useState<ChatTranscriptEntry[]>([]);

  const clearScenario = () => {
    setScenarioResult(null);
  };

  // Add this inside DashboardContent, before the return statement


  // Intercept backend API data to ensure the savings path accumulates over time
  const formattedApiData = apiData
  ? {
      ...apiData,

      Saving_Projection_Table:
        apiData.Saving_Projection_Table.map(
          (row, i, arr) => {

            const isFlat =
              arr.length > 1 &&
              arr[0].Current_Path === arr[1].Current_Path;

            return {
              ...row,
              Current_Path: isFlat
                ? row.Current_Path * (i + 1)
                : row.Current_Path,

              Adjusted_Path: isFlat
                ? row.Adjusted_Path * (i + 1)
                : row.Adjusted_Path,
            };
          }
        ),

      Net_Worth_Forecast:
        (apiData as any).Net_Worth_Forecast?.forecast ||
        (apiData as any).Net_Worth_Forecast,
    }
  : null;

  // Use backend's AI_Advice (from Ollama) if available, otherwise fall back to local generation
  const dashboardData =
  formattedApiData && storedIncome && storedExpenses
    ? {
        financial: formattedApiData as FinancialAdvisoryResponse,
        income: storedIncome,
        expenses: storedExpenses,
        advice: formattedApiData.AI_Advice ?? null,
      }
    : localData;

  const aiAdvice: AIAdvice =
    dashboardData?.financial.AI_Advice ??
    dashboardData?.advice ?? {
      summary: "AI advice is currently unavailable.",
      spending_advice: ["No spending advice available at the moment."],
      savings_advice: [],
      risk_assessment: "",
      investment_suggestion: [],
      priority: "N/A",
      overall_rating: "N/A",
      confidence: "N/A",
    };


  const [formData, setFormData] = useState<FormData>({
    salary: '50000',
    investmentIncome: '2000',
    otherIncome: '1000',
    housing: '12000',
    staples: '8000',
    nutritionSupplements: '1000',
    clothing: '2000',
    insurance: '3000',
    convenienceConsumption: '2000',
    secondaryGoods: '1500',
    nonEssentialSpending: '3000',
    socialCultural: '2000',
    existingSavingsUsage: '0',
    taxes: '3000',
    monthlySavingsGoal: '10000',
    goalTarget: '120000',
    goalMonths: '12',
  });

  const calculateLocalDashboard = async (income: IncomeData, expenses: ExpenseData, goalTarget: number, goalMonths: number) => {
    const totalIncome = income.Salary + income.Investment_Income + income.Other_Income;
    const totalExpenses = expenses.Housing + expenses.Staples + expenses.Nutrition_Supplements + expenses.Clothing + expenses.Insurance + expenses.Convenience_Consumption + expenses.Secondary_Goods + expenses.Non_Essential_Spending + expenses.Social_Cultural + parseFloat(formData.taxes);
    const actualMonthlySurplus = totalIncome - totalExpenses;
    const monthlySaving = Math.max(0, totalIncome - totalExpenses);
    const savingRate = totalIncome > 0 ? monthlySaving / totalIncome : 0;
    let healthScore = 30;
    if (savingRate >= 0.4) healthScore = 85 + Math.min((savingRate - 0.4) * 40, 15);
    else if (savingRate >= 0.3) healthScore = 70 + (savingRate - 0.3) * 50;
    else if (savingRate >= 0.2) healthScore = 55;
    else if (savingRate >= 0.1) healthScore = 40;
    healthScore = Math.round(Math.min(100, Math.max(0, healthScore)) * 10) / 10;

    let persona: 'Low' | 'Medium' | 'High' = 'Medium';
    if (savingRate >= 0.4 && healthScore >= 80) persona = 'High';
    else if (savingRate < 0.2 || healthScore < 50) persona = 'Low';

    const requiredMonthlySaving = goalTarget / Math.max(1, goalMonths);
    const feasible = monthlySaving >= requiredMonthlySaving;
    const successProbability = feasible ? 90 : Math.max(15, Math.min(85, (monthlySaving / requiredMonthlySaving) * 80));
    const timeToGoal = monthlySaving > 0 ? Math.ceil(goalTarget / monthlySaving) : goalMonths;
    const years = Math.floor(timeToGoal / 12);
    const months = timeToGoal % 12;
    const timeToGoalStr = years > 0 ? `${years} years ${months} months` : `${months} months`;
    const shortfall = requiredMonthlySaving - monthlySaving;
    const deductionMsg = shortfall > 0
      ? `Reduce non-essential spending by ${formatNumber(Math.min(shortfall, expenses.Non_Essential_Spending + expenses.Social_Cultural))} per month to improve your savings runway.`
      : 'Your current savings rate is sufficient to meet the goal within the given timeline.';
    const projectionTable = Array.from({ length: goalMonths }, (_, i) => ({
      Month: i + 1,
      Current_Path: monthlySaving * (i + 1),
      Adjusted_Path: Math.max(monthlySaving, requiredMonthlySaving) * (i + 1)
    }));

    const netWorthForecast = {
      "1_year": monthlySaving * 12,
      "3_year": monthlySaving * 36,
      "5_year": monthlySaving * 60,
    };


    const financial: FinancialAdvisoryResponse = {
      Persona: persona,
      Predicted_Saving_Rate: savingRate,
      Financial_Health_Score: healthScore,
      Confidence_Score: 84.05,
      Goal_Success_Probability: Math.round(successProbability * 10) / 10,
      Goal: { Target_Amount: goalTarget, Months: goalMonths, Feasibility_Status: feasible ? 'Easily Achievable' : 'Achievable with Adjustment' },
      Deduction_Plan: { Message: deductionMsg},
      Goal_Projection: { Actual_Monthly_Surplus: actualMonthlySurplus, Behavioral_Gap: actualMonthlySurplus - monthlySaving, Estimated_Monthly_Saving: monthlySaving, Estimated_Total_Saving_In_Given_Time: monthlySaving * goalMonths, Estimated_Time_To_Reach_Goal: timeToGoalStr },
      Saving_Projection_Table: projectionTable,
      Net_Worth_Forecast: netWorthForecast,
    };

    return {
      financial,
      income,
      expenses,
      advice: {
          summary:
              "Financial analysis generated locally.",

          spending_advice: [
              financial.Deduction_Plan.Message
          ],

          savings_advice: [
              `Estimated monthly saving ₹${financial.Goal_Projection.Estimated_Monthly_Saving.toLocaleString()}`
          ],

          risk_assessment:
              "Backend AI recommendation unavailable.",

          investment_suggestion: [
              "Maintain emergency fund.",
              "Invest surplus monthly."
          ],

          priority: "Medium",

          overall_rating: "Good",

          confidence: "Local"
      }
  }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChatTranscript([]);
    const request = buildFinancialRequest(formData);

    const income: IncomeData = { Salary: request.Salary, Investment_Income: request.Investment_Income, Other_Income: request.Other_Income };
    const expenses: ExpenseData = { Housing: request.Housing, Staples: request.Staples, Nutrition_Supplements: request.Nutrition_Supplements, Clothing: request.Clothing, Insurance: request.Insurance, Convenience_Consumption: request.Convenience_Consumption, Secondary_Goods: request.Secondary_Goods, Non_Essential_Spending: request.Non_Essential_Spending, Social_Cultural: request.Social_Cultural };

    try {
      await fetchData(request);
    } catch {
      const localResult = await calculateLocalDashboard(income, expenses, request.target_amount, request.months);
      setLocalData(localResult);
    }

    setShowDashboard(true);
  };

  const handleReset = () => {
    setShowDashboard(false);
    reset();
    setLocalData(null);
    setScenarioResult(null);
    setChatTranscript([]);
  };

  const downloadReport = async () => {
    if (!dashboardData) {
      alert("Dashboard data is not available. Please generate an analysis first.");
      return;
    }

    setIsDownloading(true);
    try {
      const reportPayload = {
        analysis_result: dashboardData.financial,
        input_data: buildFinancialRequest(formData),
        chat_history: chatTranscript,
      };

      const pdfBlob = await financialApi.generateReport(reportPayload);

      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Spend2Invest_Report.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error('Error downloading report:', error);
      const errorMessage = error.message || 'Failed to download report. Please try again.';
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const runScenario = (scenarioId: string) => {
    const baseData = buildFinancialRequest(formData);
    const income =
      baseData.Salary +
      baseData.Investment_Income +
      baseData.Other_Income;

    const expenses =
      baseData.Housing +
      baseData.Staples +
      baseData.Nutrition_Supplements +
      baseData.Clothing +
      baseData.Convenience_Consumption +
      baseData.Secondary_Goods +
      baseData.Non_Essential_Spending +
      baseData.Social_Cultural +
      baseData.Taxes +
      baseData.Insurance;

    let monthlySaving = income - expenses;
    let newSaving = monthlySaving;

    switch (scenarioId) {
      case "salary_hike":
        newSaving += baseData.Salary * 0.20;
        break;
      case "job_loss":
        newSaving -= baseData.Salary;
        break;
      case "home_loan":
        newSaving -= 15000;
        break;
      case "buy_car":
        newSaving -= 8000;
        break;
      case "increase_sip":
        newSaving -= 5000;
        break;
      case "retirement":
        newSaving += 10000;
        break;
      default:
        break;
    }

    const difference = newSaving - monthlySaving;

    setScenarioResult({
      scenario: scenarioId,
      currentSaving: monthlySaving,
      projectedSaving: newSaving,
      difference,
      impact:
        difference > 10000
          ? "High"
          : difference > 0 ? "Moderate" : "Negative"
    });
  };

  const inputStyle = {
    backgroundColor: isDark ? '#111827' : '#f8fafc',
    color: isDark ? '#e2e8f0' : '#111827',
    borderColor: isDark ? '#334155' : '#e5e7eb',
  };

  // const labelStyle = {
  //   color: isDark ? '#94a3b8' : '#475569',
  //   minWidth: '160px',
  // };

  // const sectionHeaderStyle = {
  //   color: isDark ? '#cbd5e1' : '#475569',
  //   borderBottom: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
  //   paddingBottom: '10px',
  //   marginBottom: '22px',
  // };

  return (
    <div style={{ backgroundColor: isDark ? '#0b1120' : '#f8fafc', minHeight: '100vh', transition: 'background-color 0.3s ease' }}>
      <header style={{ paddingTop: '28px', paddingBottom: '28px', background: isDark ? 'linear-gradient(135deg, #090b14 0%, #111827 100%)' : 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)' }}>
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
            <div>
              <p className="mb-2 small text-uppercase" style={{ letterSpacing: '0.18em', color: isDark ? '#94a3b8' : '#6b7280' }}>
                Premium Fintech Insights
              </p>
              <h1 className="fw-bold mb-2" style={{ fontSize: '2.4rem', lineHeight: 1.05, color: isDark ? '#f8fafc' : '#111827' }}>
                Spend2Invest Dashboard
              </h1>
              <p className="mb-0" style={{ color: isDark ? '#94a3b8' : '#6b7280', maxWidth: '680px' }}>
                Investor-grade financial intelligence for personalised savings projections, risk-aware planning, and goal success tracking.
              </p>
            </div>
            <button className="btn rounded-pill" onClick={toggleTheme} style={{ backgroundColor: isDark ? '#1f2937' : '#ffffff', border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`, color: isDark ? '#f8fafc' : '#111827', minWidth: '60px', minHeight: '60px' }}>
              {isDark ? <Sun size={22} /> : <Moon size={22} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container py-4">
        {!showDashboard && (
          <div className="card border-0 shadow-sm" style={{ backgroundColor: isDark ? '#111827' : '#ffffff', borderRadius: '24px' }}>
            <div className="card-body p-4">
              <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-3 mb-4">
                <div>
                  <h2 className="fw-bold mb-2" style={{ color: isDark ? '#f8fafc' : '#111827' }}>
                    Build your personalised investment plan
                  </h2>
                  <p className="mb-0" style={{ color: isDark ? '#94a3b8' : '#475569' }}>
                    Enter your financial details below to generate a premium advisory dashboard with goal projections and actionable recommendations.
                  </p>
                </div>
                <div className="rounded-pill px-4 py-2" style={{ backgroundColor: isDark ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.1)', color: 'rgb(59, 130, 246)', fontWeight: 700 }}>
                  Financial AI Advisory
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  {[
                    { label: 'Salary', key: 'salary' },
                    { label: 'Investment Income', key: 'investmentIncome' },
                    { label: 'Other Income', key: 'otherIncome' },
                    { label: 'Housing', key: 'housing' },
                    { label: 'Staples', key: 'staples' },
                    { label: 'Nutrition Supplements', key: 'nutritionSupplements' },
                    { label: 'Clothing', key: 'clothing' },
                    { label: 'Insurance', key: 'insurance' },
                    { label: 'Convenience Consumption', key: 'convenienceConsumption' },
                    { label: 'Secondary Goods', key: 'secondaryGoods' },
                    { label: 'Non-Essential Spending', key: 'nonEssentialSpending' },
                    { label: 'Social Cultural', key: 'socialCultural' },
                    { label: 'Existing Savings Usage', key: 'existingSavingsUsage' },
                    { label: 'Taxes', key: 'taxes' },
                    { label: 'Monthly Savings Goal', key: 'monthlySavingsGoal' },
                    { label: 'Target Amount', key: 'goalTarget' },
                    { label: 'Goal Timeline (months)', key: 'goalMonths' },
                  ].map((field) => (
                    <div className="col-12 col-md-6 col-xl-4" key={field.key}>
                      <label className="form-label fw-semibold mb-2" style={{ color: isDark ? '#e2e8f0' : '#334155' }}>
                        {field.label}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text" style={{ backgroundColor: isDark ? '#0f172a' : '#f3f4f6', color: isDark ? '#94a3b8' : '#6b7280', borderColor: isDark ? '#334155' : '#e5e7eb' }}>
                          {field.key === 'goalMonths' ? '#' : '₹'}
                        </span>
                        <input
                          type="number"
                          className="form-control"
                          value={(formData as any)[field.key]}
                          onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                          style={{ ...inputStyle, borderColor: isDark ? '#334155' : '#e5e7eb' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="d-flex justify-content-end mt-4">
                  <button
                    type="submit"
                    className="btn rounded-pill d-flex align-items-center gap-2"
                    disabled={isLoading}
                    style={{ background: 'linear-gradient(135deg, rgb(16, 185, 129), rgb(59, 130, 246))', color: '#ffffff', border: 'none', padding: '14px 30px', fontSize: '1rem' }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={18} className="spin" /> Analyzing...
                      </>
                    ) : (
                      <>
                        <Send size={18} /> Get Financial Advice
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="text-center">
              <Loader2 size={48} className="spin" style={{ color: 'rgb(59, 130, 246)' }} />
              <p className="mt-3" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                Generating premium financial analysis...
              </p>
            </div>
          </div>
        )}

        {error && !dashboardData && (
          <div className="alert alert-warning d-flex align-items-center gap-2 mb-4" role="alert">
            <AlertCircle size={20} />
            <div>
              <strong>Note:</strong> Using local calculation because the backend is unavailable. {error}
            </div>
          </div>
        )}

        {showDashboard && dashboardData && !isLoading && (
          <>
            <section className="mb-4">
              <FinancialOverview data={dashboardData.financial} />
            </section>

            <section className="mb-4">
              <div className="row g-4">
                <div className="col-12 col-xl-5">
                  <FinancialHealthGauge score={dashboardData.financial.Financial_Health_Score} />
                </div>
                <div className="col-12 col-xl-7">
                  <FinancialBehaviorRadar persona={dashboardData.financial.Persona} />
                </div>
              </div>
            </section>

            <section className="mb-4">
              <div className="row g-4">
                <div className="col-12 col-xl-6">
                  <IncomeOverview income={dashboardData.income} />
                </div>
                <div className="col-12 col-xl-6">
                  <ExpenseBreakdown expenses={dashboardData.expenses} />
                </div>
              </div>
            </section>

            <section className="mb-4">
              <GoalAnalysis data={dashboardData.financial} />
            </section>

            <section className="mb-4">
              <div className="row g-4">
                <div className="col-12 col-xl-7">
                  <SavingsProjectionChart data={dashboardData.financial.Saving_Projection_Table} goalAmount={dashboardData.financial.Goal.Target_Amount} />
                </div>
                <div className="col-12 col-xl-5">
                  <SavingsProjectionTable data={dashboardData.financial.Saving_Projection_Table} goalAmount={dashboardData.financial.Goal.Target_Amount} />
                </div>
              </div>
            </section>

            <section className="mb-5">

              <NetWorthForecast
                forecast={
                  dashboardData.financial.Net_Worth_Forecast || {
                    "1_year": 0,
                    "3_year": 0,
                    "5_year": 0
                  }
                }
              />
            </section>

            {/* Financial Simulator */}

            <section className="mb-5">
              <FinancialSimulator
                baseData={buildFinancialRequest(formData)}
              />
            </section>

            {/* Scenario Planner */}

            <section className="mb-5 mt-5 pt-4">
              <ScenarioPlanner
                baseData={buildFinancialRequest(formData)}
                runScenario={runScenario}
                result={scenarioResult}
              />
            </section>

            {scenarioResult && (
              <div
                className="mt-5 p-4 rounded-4"
                style={{
                  backgroundColor: isDark
                    ? "#0f172a"
                    : "#f8fafc"
                }}
              >
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h5
                    className="fw-bold mb-0"
                    style={{
                      color: isDark
                        ? "#f8fafc"
                        : "#111827"
                    }}
                  >
                    Scenario Impact Analysis
                  </h5>
                  <button onClick={clearScenario} className="btn btn-sm btn-outline-danger rounded-pill">
                    Clear
                  </button>
                </div>
                <div className="row">
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6>Current Saving</h6>
                      <h4>₹{scenarioResult.currentSaving.toLocaleString()}</h4>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6>Projected Saving</h6>
                      <h4>₹{scenarioResult.projectedSaving.toLocaleString()}</h4>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center">
                      <h6>Impact</h6>
                      <h4 style={{ color: scenarioResult.difference > 0 ? "#10b981" : "#ef4444" }}>
                        {scenarioResult.difference > 0 ? <ArrowUp /> : <ArrowDown />}
                        ₹{Math.abs(scenarioResult.difference).toLocaleString()}
                      </h4>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <span
                    className="badge rounded-pill px-4 py-2"
                    style={{
                      backgroundColor:
                        scenarioResult.impact === "High"
                          ? "#10b981"
                          : scenarioResult.impact === "Moderate"
                            ? "#f59e0b"
                            : "#ef4444"
                    }}
                  >
                    {scenarioResult.impact} Impact
                  </span>
                </div>
              </div>
            )}

            {/* AI Advisor */}

            <section className="mb-5">
              <AIAdvisorPanel advice={aiAdvice} />
            </section>

            <section className="mt-5 mb-5">
              <AIAdvisorChat
                financialContext={dashboardData.financial}
                onTranscriptChange={setChatTranscript}
              />
            </section>

            <div className="text-center mb-4">
              <div className="d-flex justify-content-center gap-3 flex-wrap">
                <button onClick={handleReset} className="btn btn-outline-secondary rounded-pill" style={{ color: isDark ? '#cbd5e1' : '#475569', borderColor: isDark ? '#334155' : '#e5e7eb', padding: '12px 28px' }} >
                  Start New Analysis
                </button>
                <button onClick={downloadReport} disabled={isDownloading} className="btn rounded-pill d-flex align-items-center gap-2" style={{ background: 'linear-gradient(135deg, rgb(16, 185, 129), rgb(59, 130, 246))', color: '#ffffff', border: 'none', padding: '12px 28px' }}>
                  {isDownloading ? (
                    <>
                      <Loader2 size={18} className="spin" /> Generating Report...
                    </>
                  ) : (
                    <>
                      <Download size={18} /> Download Full Report
                    </>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="py-4 text-center" style={{ backgroundColor: isDark ? '#090b14' : '#eff6ff', color: isDark ? '#6b7280' : '#64748b' }}>
        <p className="mb-0 small">Powered by AI | Spend2Invest Financial Advisory Platform</p>
      </footer>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .form-control:focus { box-shadow: none; }
      `}</style>
    </div>
  );
}


function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
}


  // Make the check more resilient to LLM formatting variations.
  // Instead of exact matches, look for the core concepts.
  // const requiredHeaders = [
  //   /Financial Summary/i,
  //   /Spending Advice/i,
  //   /Savings Advice/i,
  //   /Risk Assessment/i,
  //   /Investment Suggestion/i,
  // ];

  // return requiredHeaders.every(headerRegex => headerRegex.test(advice));



export function DashboardPage() {
  return (
    <ThemeProvider>
      <DashboardContent />
    </ThemeProvider>
  );
}
