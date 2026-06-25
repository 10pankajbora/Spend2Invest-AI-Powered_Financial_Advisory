# Frontend-Backend Integration Guide for Spend2Invest

## Architecture Overview

### Backend (FastAPI)
- **Framework**: FastAPI (Python)
- **Port**: 8000 (default)
- **Location**: `/backend/app.py`

### Frontend (React + TypeScript + Vite)
- **Framework**: React with TypeScript
- **Port**: 5173 (Vite default)
- **Location**: `/frontend/`

---

## API Endpoints

### 1. **Health Check**
- **Endpoint**: `GET /health`
- **Purpose**: Verify backend is running
- **Response**: `{ "status": "healthy", "service": "spend2invest-api" }`

### 2. **Financial Advisory**
- **Endpoint**: `POST /financial-advisory`
- **Purpose**: Calculate financial metrics and advisory
- **Request Body**:
```json
{
  "income": {
    "Salary": 100000,
    "Investment_Income": 10000,
    "Other_Income": 5000
  },
  "expenses": {
    "Staples": 15000,
    "Nutrition_Supplements": 2000,
    "Housing": 25000,
    "Clothing": 5000,
    "Insurance": 8000,
    "Convenience_Consumption": 6000,
    "Secondary_Goods": 4000,
    "Non_Essential_Spending": 8000,
    "Social_Cultural": 5000
  },
  "goal_target": 600000,
  "goal_months": 12
}
```

- **Response**:
```json
{
  "Persona": "High|Medium|Low",
  "Predicted_Saving_Rate": 0.25,
  "Financial_Health_Score": 72.5,
  "Confidence_Score": 84.05,
  "Goal_Success_Probability": 85.5,
  "Goal": {
    "Target_Amount": 600000,
    "Months": 12,
    "Feasibility_Status": "Achievable"
  },
  "Deduction_Plan": {
    "Message": "Your current savings rate is sufficient..."
  },
  "Goal_Projection": {
    "Estimated_Monthly_Saving": 50000,
    "Estimated_Total_Saving_In_Given_Time": 600000,
    "Estimated_Time_To_Reach_Goal": "1 years 0 months"
  },
  "Saving_Projection_Table": [
    {"Month": 1, "Current_Path": 50000, "Adjusted_Path": 50000}
  ]
}
```

### 3. **AI Advisor** (Requires Ollama)
- **Endpoint**: `POST /ai-advisor`
- **Purpose**: Get AI-generated financial advice
- **Requires**: Ollama running on `http://localhost:11434`
- **Request Body**:
```json
{
  "user_input": "How can I improve my savings?",
  "persona": "Medium",
  "predicted_saving_rate": 0.25,
  "financial_health_score": 72.5,
  "goal_success_probability": 85.5,
  "goal_target": 600000,
  "goal_months": 12,
  "goal_feasibility": "Achievable",
  "estimated_monthly_saving": 50000,
  "estimated_time_to_goal": "1 years 0 months",
  "deduction_plan": "Your current savings rate is sufficient..."
}
```

- **Response**:
```json
{
  "AI_Advice": "Based on your financial profile..."
}
```

---

## Frontend Integration Points

### 1. **API Service** (`src/services/api.ts`)
- Configured with axios
- Base URL: `http://localhost:8000`
- Handles all API calls with error interceptors
- Methods:
  - `financialApi.getAdvisory(data)` - Calls `/financial-advisory`
  - `financialApi.getAIAdvice(data)` - Calls `/ai-advisor`
  - `financialApi.healthCheck()` - Calls `/health`

### 2. **Custom Hook** (`src/hooks/useFinancialAdvisory.ts`)
- Manages financial advisory data fetching
- Handles loading and error states
- Extracts and stores income/expense data
- Usage in DashboardPage component

### 3. **API Types** (`src/types/api.ts`)
- TypeScript interfaces for all request/response data
- Ensures type safety

---

## Setup Instructions

### Step 1: Environment Configuration
✅ **Already done**: `.env.local` file created with:
```
VITE_API_BASE_URL=http://localhost:8000
```

### Step 2: Start Backend
```bash
cd backend
/usr/local/bin/python3 -m uvicorn app:app --reload
```
- Backend will run on: `http://localhost:8000`
- API docs available at: `http://localhost:8000/docs`

### Step 3: Start Frontend
```bash
cd frontend
npm run dev
```
- Frontend will run on: `http://localhost:5173`

### Step 4: Test Integration
1. Open `http://localhost:5173` in browser
2. Fill in the financial form
3. Click "Get Advisory" button
4. Check that:
   - Dashboard displays financial metrics
   - No CORS errors in browser console
   - Backend receives requests (check terminal)

---

## CORS Configuration
✅ **Already configured** in backend (`app.py`):
```python
CORSMiddleware with:
- allow_origins: ["*"]
- allow_credentials: True
- allow_methods: ["*"]
- allow_headers: ["*"]
```
This allows frontend on `localhost:5173` to communicate with backend on `localhost:8000`

---

## Frontend Data Flow

1. **User Form Submission** (DashboardPage.tsx)
   - Collects income, expenses, goals
   - Calls `fetchData()` from `useFinancialAdvisory` hook

2. **API Call** (api.ts)
   - `financialApi.getAdvisory(request)`
   - Sends POST to `/financial-advisory`

3. **Backend Processing** (app.py)
   - Receives request in `get_financial_advisory()`
   - Calls `calculate_financial_metrics()`
   - Returns FinancialAdvisoryResponse

4. **Frontend Display**
   - Hook stores response data in state
   - Components render financial metrics:
     - FinancialOverviewCards
     - FinancialHealthGauge
     - ExpenseBreakdown
     - SavingsProjection
     - AIAdvisor (if enabled)

---

## Common Issues & Solutions

### Issue: "Unable to connect to backend"
**Solution**: 
- Ensure backend is running on port 8000
- Check `VITE_API_BASE_URL` in `.env.local`
- Check browser console for exact error

### Issue: CORS errors
**Solution**: 
- Ensure CORSMiddleware is enabled (already is)
- Check backend is allowing requests from frontend origin
- Clear browser cache and restart dev server

### Issue: AI Advisor not working
**Solution**:
- Requires Ollama to be installed and running
- Start Ollama: `ollama serve`
- Default URL is `http://localhost:11434`
- Pull a model: `ollama pull mistral` (or your preferred model)

### Issue: Slow responses
**Solution**:
- API timeout set to 30 seconds (in api.ts)
- Check backend calculation performance
- Monitor network tab in DevTools

---

## Files to Watch

| File | Purpose |
|------|---------|
| `backend/app.py` | Main API endpoints and logic |
| `frontend/.env.local` | Backend URL configuration |
| `frontend/src/services/api.ts` | API client and methods |
| `frontend/src/hooks/useFinancialAdvisory.ts` | Data fetching logic |
| `frontend/src/types/api.ts` | TypeScript interfaces |
| `frontend/src/components/dashboard/DashboardPage.tsx` | Main component |

---

## Next Steps

1. ✅ Backend dependencies installed
2. ✅ Frontend dependencies installed  
3. ✅ Environment variables configured
4. **TODO**: Start backend server
5. **TODO**: Start frontend dev server
6. **TODO**: Test form submission
7. **TODO**: Verify data displays correctly

Ready to start servers? Run these commands in separate terminals:

**Terminal 1 (Backend)**:
```bash
cd "/Users/pankajbora/Downloads/project 2/backend"
/usr/local/bin/python3 -m uvicorn app:app --reload
```

**Terminal 2 (Frontend)**:
```bash
cd "/Users/pankajbora/Downloads/project 2/frontend"
npm run dev
```
