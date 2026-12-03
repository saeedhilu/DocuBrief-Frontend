import {
  DashboardStats,
  DocumentItem,
  DocumentStatusResponse,
  UploadDocumentPayload,
} from '../types/document';
import { USE_MOCK_API } from '../utils/constants';
import { apiRequest } from './api';
import { mockStore } from './mockStore';

export const documentService = {
  async getDocuments(): Promise<DocumentItem[]> {
    if (USE_MOCK_API) {
      return mockStore.getDocuments();
    }
    return apiRequest<DocumentItem[]>('/documents/');
  },

  async getDocumentById(id: string): Promise<DocumentItem> {
    if (USE_MOCK_API) {
      return mockStore.getDocumentById(id);
    }
    return apiRequest<DocumentItem>(`/documents/${id}/`);
  },

  async getDocumentStatus(id: string): Promise<DocumentStatusResponse> {
    if (USE_MOCK_API) {
      return mockStore.getDocumentStatus(id);
    }
    return apiRequest<DocumentStatusResponse>(`/documents/${id}/status/`);
  },

  async uploadDocument(
    payload: UploadDocumentPayload,
    onProgress?: (percent: number) => void,
  ): Promise<DocumentItem> {
    if (USE_MOCK_API) {
      return mockStore.uploadDocument(payload, onProgress);
    }
    const formData = new FormData();
    formData.append('file', payload.file);
    if (payload.title) formData.append('title', payload.title);
    formData.append('summary_style', payload.summaryStyle);
    formData.append('ocr_fallback', String(payload.ocrFallback));
    onProgress?.(40);
    const created = await apiRequest<DocumentItem>('/documents/', {
      method: 'POST',
      body: formData,
    });
    onProgress?.(100);
    return created;
  },

  async retryDocument(id: string): Promise<DocumentItem> {
    if (USE_MOCK_API) {
      return mockStore.retryDocument(id);
    }
    return apiRequest<DocumentItem>(`/documents/${id}/retry/`, {
      method: 'POST',
    });
  },

  async deleteDocument(id: string): Promise<void> {
    if (USE_MOCK_API) {
      return mockStore.deleteDocument(id);
    }
    return apiRequest<void>(`/documents/${id}/`, {
      method: 'DELETE',
    });
  },

  async getDocumentPdfBlob(id: string): Promise<Blob> {
    if (USE_MOCK_API) {
      return mockStore.getDocumentPdfBlob(id);
    }
    return apiRequest<Blob>(`/documents/${id}/download/`, {
      responseType: 'blob',
    });
  },

  async getDashboardStats(): Promise<DashboardStats> {
    if (USE_MOCK_API) {
      return mockStore.getDashboardStats();
    }
    return apiRequest<DashboardStats>('/documents/stats/');
  },
};
