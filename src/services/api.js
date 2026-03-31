import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const getModelInfo = () => axios.get(`${API_BASE_URL}/model-info`);
export const uploadTrafficCsv = (formData) =>
  axios.post(`${API_BASE_URL}/upload-traffic`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const explainAlert = (windowId) =>
  axios.post(`${API_BASE_URL}/explain-alert`, { window_id: windowId });
export const getGlobalSummary = () => axios.get(`${API_BASE_URL}/xai/global-summary`);
export const getXaiQualitySummary = () => axios.get(`${API_BASE_URL}/xai/quality-summary`);
export const getForensicSummary = () => axios.get(`${API_BASE_URL}/forensic/summary`);
export const getForensicCases = (limit = 25) =>
  axios.get(`${API_BASE_URL}/forensic/cases?limit=${limit}`);
