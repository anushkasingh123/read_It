import { API_BASE_URL, type JobStatus } from '@/lib/constants';

// Types
export interface Job {
  id: string;
  title: string;
  status: JobStatus;
  videoUrl?: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface JobDetail extends Job {
  notes?: string;
  transcript?: string;
  errorMessage?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  errorMessage?: string;
}

export interface UploadResponse {
  jobId: string;
  status: JobStatus;
}

export interface QuestionResponse {
  answer: string;
  sources?: Array<{
    text: string;
    page?: number;
  }>;
}

// API Client
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          errorMessage: data.errorMessage || `Error: ${response.statusText}`,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred';
      return {
        success: false,
        errorMessage: message,
      };
    }
  }

  async uploadVideo(file: File, title?: string): Promise<ApiResponse<UploadResponse>> {
    const formData = new FormData();
    formData.append('file', file);
    if (title) {
      formData.append('title', title);
    }

    try {
      const url = title
        ? `${this.baseUrl}/api/notes/upload?title=${encodeURIComponent(title)}`
        : `${this.baseUrl}/api/notes/upload`;

      const response = await fetch(url, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          errorMessage: data.errorMessage || data.message || `Error: ${response.statusText}`,
        };
      }

      const idVal = String(data.id ?? data.jobId ?? '');
      const normalizedData: UploadResponse = {
        ...data,
        id: idVal,
        jobId: idVal,
      };

      return {
        success: true,
        data: normalizedData,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload video';
      return {
        success: false,
        errorMessage: message,
      };
    }
  }

  async submitVideoLink(url: string, title?: string): Promise<ApiResponse<UploadResponse>> {
    const payload: Record<string, string> = { url, link: url };
    if (title) {
      payload.title = title;
    }

    const response = await this.request<UploadResponse>('/api/notes/link', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (response.success && response.data) {
      const idVal = String(response.data.id ?? response.data.jobId ?? '');
      response.data = {
        ...response.data,
        id: idVal,
        jobId: idVal,
      };
    }

    return response;
  }

  async getJob(id: string | number): Promise<ApiResponse<Job>> {
    const response = await this.request<Job>(`/api/notes/${id}`);
    if (response.success && response.data) {
      const idVal = String(response.data.id ?? response.data.jobId ?? id);
      response.data = {
        ...response.data,
        id: idVal,
        jobId: idVal,
      };
    }
    return response;
  }

  async getJobDetail(id: string | number): Promise<ApiResponse<JobDetail>> {
    const response = await this.request<JobDetail>(`/api/notes/${id}/detail`);
    if (response.success && response.data) {
      const idVal = String(response.data.id ?? response.data.jobId ?? id);
      response.data = {
        ...response.data,
        id: idVal,
        jobId: idVal,
      };
    }
    return response;
  }

  async getAllJobs(): Promise<ApiResponse<Job[]>> {
    const response = await this.request<Job[]>('/api/notes/all');
    if (response.success && Array.isArray(response.data)) {
      response.data = response.data.map((item) => {
        const idVal = String(item.id ?? item.jobId ?? '');
        return {
          ...item,
          id: idVal,
          jobId: idVal,
        };
      });
    }
    return response;
  }

  async askQuestion(id: string | number, question: string): Promise<ApiResponse<QuestionResponse>> {
    return this.request<QuestionResponse>(`/api/notes/${id}/ask`, {
      method: 'POST',
      body: JSON.stringify({ question, prompt: question }),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
