// Request Types

export interface FinancialAdvisoryRequest {
  Salary: number;
  Investment_Income: number;
  Other_Income: number;
  Housing: number;
  Staples: number;
  Nutrition_Supplements: number;
  Clothing: number;
  Convenience_Consumption: number;
  Secondary_Goods: number;
  Non_Essential_Spending: number;
  Social_Cultural: number;
  Existing_Savings_Usage: number;
  Taxes: number;
  Insurance: number;
  Monthly_Savings_Goal: number;
  target_amount: number;
  months: number;
}

export interface ChatTranscriptEntry {
  prompt: string;
  response: string;
}

export interface DashboardReportRequest {
  analysis_result: FinancialAdvisoryResponse;
  input_data: FinancialAdvisoryRequest;
  chat_history?: ChatTranscriptEntry[];
}

// Keep for backward compatibility with local calculations
export interface IncomeData {
  Salary: number;
  Investment_Income: number;
  Other_Income: number;
}

export interface ExpenseData {
  Staples: number;
  Nutrition_Supplements: number;
  Housing: number;
  Clothing: number;
  Insurance: number;
  Convenience_Consumption: number;
  Secondary_Goods: number;
  Non_Essential_Spending: number;
  Social_Cultural: number;
  Taxes?: number;
  Discretionary_Spending?: number;
}

// Response Types

export interface Goal {
  Target_Amount: number;
  Months: number;
  Feasibility_Status: string;
}

export interface DeductionPlan {
  Message: string;
}

export interface GoalProjection {

  Actual_Monthly_Surplus: number;

  Estimated_Monthly_Saving: number;

  Behavioral_Gap: number;

  Estimated_Total_Saving_In_Given_Time: number;

  Estimated_Time_To_Reach_Goal: string;
}

export interface ProjectionRow {
  Month: number;
  Current_Path: number;
  Adjusted_Path: number;
}

export interface FinancialAdvisoryResponse {
  Persona: 'Low' | 'Medium' | 'High';
  Predicted_Saving_Rate: number;
  Financial_Health_Score: number;
  Confidence_Score: number;
  Goal_Success_Probability: number;
  Goal: Goal;
  Deduction_Plan: DeductionPlan;
  Goal_Projection: GoalProjection;
  Saving_Projection_Table: ProjectionRow[];
  AI_Advice?: AIAdvice;
  Net_Worth_Forecast?: NetWorthForecast;
}


// Error Types

export interface ApiError {
  detail: string;
}


export interface ChatRequest {
  question: string;
  financial_context: FinancialAdvisoryResponse;
}

export interface ChatResponse {
  response: string;
}

export interface SimulationRequest {
  Salary: number;
  Investment_Income: number;
  Other_Income: number;
  Housing: number;
  Staples: number;
  Nutrition_Supplements: number;
  Clothing: number;
  Convenience_Consumption: number;
  Secondary_Goods: number;
  Non_Essential_Spending: number;
  Social_Cultural: number;
  Existing_Savings_Usage: number;
  Taxes: number;
  Insurance: number;
  target_amount: number;
  months: number;
  salary_change: number;
  housing_change: number;
  investment_change: number;
  non_essential_change: number;
}

export interface SimulationMetrics {
  health_score: number;
  success_probability: number;
  monthly_saving: number;
  time_to_goal: string;
}

export interface SimulationDelta {
  health_score: number;
  success_probability: number;
  monthly_saving: number;
}

export interface NetWorthForecast {
  "1_year": number;
  "3_year": number;
  "5_year": number;
}

// AI Advisor Types

export interface AIAdvisorRequest {
  user_input: string;
  persona: 'Low' | 'Medium' | 'High';
  predicted_saving_rate: number;
  financial_health_score: number;
  goal_success_probability: number;
  goal_target: number;
  goal_months: number;
  goal_feasibility: string;
  estimated_monthly_saving: number;
  estimated_time_to_goal: string;
  deduction_plan: string;
}
export interface AIAdvice {
  summary: string;

  spending_advice: string[];

  savings_advice: string[];

  risk_assessment: string;

  investment_suggestion: string[];

  priority: string;

  overall_rating: string;

  confidence: string;
}

export type AIAdvisorResponse = AIAdvice;

export interface SimulationResponse {
  before: SimulationMetrics;
  after: SimulationMetrics;

  improvement_score: number;

  goal_gap_before: number;
  goal_gap_after: number;

  impact_level: string;

  insight: string;

  delta: SimulationDelta;
}