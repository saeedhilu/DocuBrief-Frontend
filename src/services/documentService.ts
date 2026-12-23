import {
  DashboardStats,
  DocumentItem,
  DocumentStatusResponse,
  UploadDocumentPayload,
} from '../types/document';
import { apiRequest } from './api';

export const documentService = {
  async getDocuments(): Promise<DocumentItem[]> {
    return apiRequest<DocumentItem[]>('/documents/');
  },

  async getDocumentById(id: string): Promise<DocumentItem> {
    return apiRequest<DocumentItem>(`/documents/${id}/`);
  },

  async getDocumentStatus(id: string): Promise<DocumentStatusResponse> {
    return apiRequest<DocumentStatusResponse>(`/documents/${id}/status/`);
  },

  async uploadDocument(
    payload: UploadDocumentPayload,
    onProgress?: (percent: number) => void,
  ): Promise<DocumentItem> {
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
    return apiRequest<DocumentItem>(`/documents/${id}/retry/`, {
      method: 'POST',
    });
  },

  async deleteDocument(id: string): Promise<void> {
    return apiRequest<void>(`/documents/${id}/`, {
      method: 'DELETE',
    });
  },

  async getDocumentPdfBlob(id: string): Promise<Blob> {
    return apiRequest<Blob>(`/documents/${id}/download/`, {
      responseType: 'blob',
    });
  },

  async getDashboardStats(): Promise<DashboardStats> {
    return apiRequest<DashboardStats>('/documents/stats/');
  },
};
