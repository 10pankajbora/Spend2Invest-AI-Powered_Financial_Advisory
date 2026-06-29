import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  FinancialAdvisoryRequest,
  FinancialAdvisoryResponse,
  DashboardReportRequest,
  AIAdvisorRequest,
  AIAdvisorResponse,
  ChatRequest,
  ChatResponse,
  SimulationRequest,
  SimulationResponse,
  ApiError,
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // The backend may wait up to 180 seconds for Ollama to finish generating.
  timeout: 190000,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const message = error.response?.data?.detail || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const financialApi = {
  getAdvisory: async (data: FinancialAdvisoryRequest): Promise<FinancialAdvisoryResponse> => {
    const response = await apiClient.post<FinancialAdvisoryResponse>('/financial-advisory', data);
    return response.data;
  },

  getAIAdvice: async (data: AIAdvisorRequest): Promise<AIAdvisorResponse> => {
    const response = await apiClient.post<AIAdvisorResponse>('/ai-advisor', data);
    return response.data;
  },

  generateReport: async (data: DashboardReportRequest): Promise<Blob> => {
    const response = await apiClient.post('/generate-report', data, {
      responseType: 'blob',
    });
    return response.data;
  },

  chat: async (data: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post<ChatResponse>('/api/chat', data);
    return response.data;
  },

  simulate: async (data: SimulationRequest): Promise<SimulationResponse> => {
    const response = await apiClient.post<SimulationResponse>('/simulate', data);
    return response.data;
  },

  healthCheck: async (): Promise<boolean> => {
    try {
      await apiClient.get('/health');
      return true;
    } catch {
      return false;
    }
  },
};

export { apiClient };
export default financialApi;
