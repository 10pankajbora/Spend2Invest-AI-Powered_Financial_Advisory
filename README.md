# Spend2Invest - AI-Powered Financial Advisory Platform

A full-stack application that provides personalized financial advice, goal tracking, and health scoring using machine learning and large language models.

---

## ✨ Features

-   **Comprehensive Financial Analysis**: Input your income and expenses to receive a detailed breakdown of your financial health.
-   **Personalized Metrics**: Get key insights like your predicted saving rate, financial health score, and goal success probability.
-   **Goal-Oriented Planning**: Set financial goals and get an estimated timeline and feasibility status.
-   **AI-Powered Advisor**: Chat with an AI advisor (powered by Ollama) for dynamic, context-aware financial suggestions.
-   **Containerized Deployment**: Easily run the entire application stack (frontend and backend) using Docker Compose.

## 🏛️ Architecture

The application follows a client-server architecture:

-   **Frontend**: A React application built with Vite that serves as the user interface. It handles user input, displays financial dashboards, and communicates with the backend via REST APIs.
-   **Backend**: A FastAPI server that exposes endpoints for financial calculations, ML model inference, and AI-powered chat.

### Data Flow

1.  **User Input**: The user enters their financial data into the React frontend.
2.  **API Request**: The frontend sends a POST request with the data to the FastAPI backend.
3.  **Backend Processing**:
    -   The backend validates the input.
    -   It uses pre-trained Scikit-learn and XGBoost models to calculate metrics like financial health score and saving rate.
    -   For AI advice, it constructs a prompt and queries a locally running Ollama instance.
4.  **API Response**: The backend returns a JSON object containing the full financial analysis.
5.  **Display**: The frontend receives the JSON response and dynamically renders the dashboard components.

## 🛠️ Tech Stack

| Area       | Technologies                                           |
| :--------- | :----------------------------------------------------- |
| **Backend**  | Python, FastAPI, Uvicorn, Scikit-learn, XGBoost, Pandas|
| **Frontend** | React, TypeScript, Vite, Axios                         |
| **Deployment**| Docker, Docker Compose                                 |
| **AI/ML**    | Ollama (for LLM), Scikit-learn, XGBoost                |

## Project Structure
## 🖼️ Screenshots

```
project/
├── frontend/           # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/  # Dashboard components
│   │   ├── context/     # Theme context
│   │   ├── data/        # Mock data
│   │   ├── hooks/       # Custom hooks
│   │   ├── services/    # API service (Axios)
│   │   └── types/       # TypeScript types
│   ├── .env             # Environment variables
│   └── package.json
│
└── backend/
    ├── app/
    │   ├── __init__.py
    │   ├── main.py          # Main FastAPI app, CORS, and router setup
    │   ├── api/
    │   │   ├── __init__.py
    │   │   └── endpoints/
    │   │       ├── __init__.py
    │   │       ├── advisory.py     # Contains /financial-advisory and /ai-advisor endpoints
    │   │       └── health.py       # Contains the /health check endpoint
    │   ├── core/
    │   │   ├── __init__.py
    │   │   └── config.py           # For managing environment variables and settings
    │   ├── models/
    │   │   ├── __init__.py
    │   │   ├── pydantic_models.py  # Pydantic request/response schemas
    │   │   └── ml/
    │   │       ├── financial_health_model.pkl  # Your pre-trained financial health model
    │   │       └── saving_rate_model.joblib    # Your pre-trained saving rate model
    │   └── services/
    │       ├── __init__.py
    │       ├── advisory_service.py # Core logic for financial calculations
    │       └── ai_service.py       # Logic for interacting with the Ollama LLM
    │
    ├── tests/                      # Directory for your tests
    │   ├── __init__.py
    │   └── test_advisory_endpoint.py
    │
    ├── .env                        # Environment variables for the backend
    ├── Dockerfile                  # Docker configuration for the backend
    └── requirements.txt            # Python dependencies

```
*(Add screenshots of your application dashboard here)*

## Quick Start
## ⚙️ Installation

### Backend (FastAPI)
### Prerequisites

```bash
cd backend
pip install -r requirements.txt
python app.py
```
-   Node.js (v18 or higher)
-   Python (v3.11 or higher)
-   Ollama (Optional, for the AI Advisor feature)

Backend runs on http://localhost:8000
### Local Setup

### Frontend (React)
1.  **Clone the repository**

```bash
cd frontend
npm install
npm run dev
```
2.  **Start the Backend** (in a new terminal):
    ```bash
    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --reload
    ```
    The backend will run on `http://localhost:8000`.

Frontend runs on http://localhost:5173
3.  **Start the Frontend** (in another terminal):
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
    The frontend will run on `http://localhost:5173`.

## API Endpoint
## 🐳 Docker Setup

**POST** `/api/financial-advisory`
This is the easiest way to get the entire application running.

### Request Body
### Prerequisites

-   Docker and Docker Compose

### Running with Docker Compose

1.  **Build and run the containers:**
    ```sh
    docker-compose up --build
    ```

2.  **Access the application:**
    -   **Frontend**: http://localhost:5173
    -   **Backend API Docs**: http://localhost:8000/docs

## 📖 API Endpoints

The backend exposes the following endpoints, documented via Swagger UI at `http://localhost:8000/docs`.

### `POST /financial-advisory`

Calculates financial metrics and provides advisory based on user's financial data.

**Request Body:**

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
  "income": { "Salary": 100000, "Investment_Income": 10000, "Other_Income": 5000 },
  "expenses": { "Staples": 15000, "Housing": 25000, ... },
  "goal_target": 600000,
  "goal_months": 12
}
```

### Response
**Response Body:**

```json
{
  "Persona": "Medium",
  "Persona": "High|Medium|Low",
  "Predicted_Saving_Rate": 0.25,
  "Financial_Health_Score": 55.0,
  "Confidence_Score": 84.05,
  "Goal_Success_Probability": 75.0,
  "Goal": {
    "Target_Amount": 600000,
    "Months": 12,
    "Feasibility_Status": "Achievable with Adjustment"
  },
  "Deduction_Plan": {
    "Message": "Reduce non-essential spending by..."
  },
  "Goal_Projection": {
    "Estimated_Monthly_Saving": 22000,
    "Estimated_Total_Saving_In_Given_Time": 264000,
    "Estimated_Time_To_Reach_Goal": "2 years 3 months"
  },
  "Saving_Projection_Table": [...]
  "Financial_Health_Score": 72.5,
  ...
}
```

## Input Fields
### `POST /ai-advisor`

### Income
- **Salary** - Monthly salary income
- **Investment_Income** - Monthly investment returns
- **Other_Income** - Other monthly income sources
Provides AI-generated financial advice based on the user's current financial snapshot. **Requires Ollama to be running locally.**

### Essential Expenses
- **Staples** - Basic food and groceries
- **Nutrition_Supplements** - Health supplements
- **Housing** - Rent/mortgage
- **Clothing** - Clothing expenses
- **Insurance** - Insurance premiums
**Request Body:**

### Non-Essential Expenses
- **Convenience_Consumption** - Convenience purchases
- **Secondary_Goods** - Secondary market purchases
- **Non_Essential_Spending** - Discretionary spending
- **Social_Cultural** - Social and cultural activities
```json
{
  "user_input": "How can I improve my savings?",
  "persona": "Medium",
  "financial_health_score": 72.5,
  ...
}
```

### Financial Goal
- **Target_Amount** - Goal savings amount
- **Months** - Timeline to achieve goal
**Response Body:**

```json
{
  "AI_Advice": "Based on your financial profile, a great way to improve your savings is..."
}
```

## 🚀 Future Enhancements

-   [ ] **User Authentication**: Implement user accounts to save and track financial history.
-   [ ] **Database Integration**: Store user data and financial snapshots in a database like PostgreSQL or MongoDB.
-   [ ] **Historical Charting**: Add charts to visualize financial health and savings over time.
-   [ ] **Multi-Model Support**: Allow users to select different LLMs for the AI advisor.
# Spend2Invest-AI-Powered_Financial_Advisory
