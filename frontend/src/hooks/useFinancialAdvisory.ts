import { useState, useCallback } from 'react';
import financialApi from '../services/api';
import {
  FinancialAdvisoryRequest,
  FinancialAdvisoryResponse,
  IncomeData,
  ExpenseData,
} from '../types/api';

interface UseFinancialAdvisoryReturn {
  data: FinancialAdvisoryResponse | null;
  income: IncomeData | null;
  expenses: ExpenseData | null;
  isLoading: boolean;
  error: string | null;
  fetchData: (request: FinancialAdvisoryRequest) => Promise<void>;
  reset: () => void;
}

export function useFinancialAdvisory(): UseFinancialAdvisoryReturn {
  const [data, setData] = useState<FinancialAdvisoryResponse | null>(null);
  const [income, setIncome] = useState<IncomeData | null>(null);
  const [expenses, setExpenses] = useState<ExpenseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(
    async (request: FinancialAdvisoryRequest) => {
      setIsLoading(true);
      setError(null);

      // Extract income and expenses for local use
      const incomeData: IncomeData = {
        Salary: request.Salary,
        Investment_Income: request.Investment_Income,
        Other_Income: request.Other_Income,
      };
      const expenseData: ExpenseData = {
        Housing: request.Housing,
        Staples: request.Staples,
        Nutrition_Supplements: request.Nutrition_Supplements,
        Clothing: request.Clothing,
        Convenience_Consumption: request.Convenience_Consumption,
        Secondary_Goods: request.Secondary_Goods,
        Non_Essential_Spending: request.Non_Essential_Spending,
        Social_Cultural: request.Social_Cultural,
        Insurance: request.Insurance,
      };

      setIncome(incomeData);
      setExpenses(expenseData);

      try {
        const response = await financialApi.getAdvisory(request);
        setData(response);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to fetch financial advisory';
        setError(message);
        setData(null);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setData(null);
    setIncome(null);
    setExpenses(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return { data, income, expenses, isLoading, error, fetchData, reset };
}

export default useFinancialAdvisory;
