import { 
  User, 
  Device, 
  WipeJob, 
  Certificate, 
  DashboardStats, 
  CreateJobRequest,
  GenerateCertificateRequest,
  ApproveCertificateRequest,
  ApiResponse 
} from './types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error)
      throw error
    }
  }

  // Authentication
  async verifyToken(token: string): Promise<{ access_token: string; user: User }> {
    return this.request('/api/auth/verify-token', {
      method: 'POST',
      body: JSON.stringify({ token })
    })
  }

  async generateOTP(email: string): Promise<{ message: string }> {
    return this.request('/api/auth/generate-otp', {
      method: 'POST',
      body: JSON.stringify({ email })
    })
  }

  async verifyOTP(email: string, otp: string): Promise<{ token: string }> {
    return this.request('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp })
    })
  }

  // Devices
  async getDevices(params?: {
    skip?: number;
    limit?: number;
    search?: string;
    device_type?: string;
    status?: string;
  }): Promise<Device[]> {
    const searchParams = new URLSearchParams()
    if (params?.skip) searchParams.set('skip', params.skip.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.search) searchParams.set('search', params.search)
    if (params?.device_type) searchParams.set('device_type', params.device_type)
    if (params?.status) searchParams.set('status', params.status)

    const query = searchParams.toString()
    return this.request(`/api/devices${query ? `?${query}` : ''}`)
  }

  async getDevice(deviceId: string): Promise<Device> {
    return this.request(`/api/devices/${deviceId}`)
  }

  async createDevice(device: {
    device_id?: string;
    type: string;
    serial_number: string;
    asset_tag: string;
  }): Promise<Device> {
    return this.request('/api/devices', {
      method: 'POST',
      body: JSON.stringify(device)
    })
  }

  // Jobs
  async getJobs(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    officer_id?: string;
  }): Promise<WipeJob[]> {
    const searchParams = new URLSearchParams()
    if (params?.skip) searchParams.set('skip', params.skip.toString())
    if (params?.limit) searchParams.set('limit', params.limit.toString())
    if (params?.status) searchParams.set('status', params.status)
    if (params?.officer_id) searchParams.set('officer_id', params.officer_id)

    const query = searchParams.toString()
    return this.request(`/api/jobs${query ? `?${query}` : ''}`)
  }

  async getJob(jobId: string): Promise<WipeJob> {
    return this.request(`/api/jobs/${jobId}`)
  }

  async createJob(job: CreateJobRequest): Promise<WipeJob> {
    return this.request('/api/jobs/create', {
      method: 'POST',
      body: JSON.stringify(job)
    })
  }

  async abortJob(jobId: string): Promise<{ message: string }> {
    return this.request(`/api/jobs/${jobId}/abort`, {
      method: 'POST'
    })
  }

  // Certificates
  async generateCertificate(cert: GenerateCertificateRequest): Promise<Certificate> {
    return this.request('/api/certificates/generate', {
      method: 'POST',
      body: JSON.stringify(cert)
    })
  }

  async getCertificate(certId: string): Promise<Certificate> {
    return this.request(`/api/certificates/${certId}`)
  }

  async verifyCertificate(certId: string): Promise<{
    cert_id: string;
    verified: boolean;
    approved: boolean;
    created_at: string;
  }> {
    return this.request(`/api/certificates/${certId}/verify`, {
      method: 'POST'
    })
  }

  async approveCertificate(certId: string, approval: ApproveCertificateRequest): Promise<{ message: string }> {
    return this.request(`/api/certificates/${certId}/approve`, {
      method: 'POST',
      body: JSON.stringify(approval)
    })
  }

  async downloadCertificatePDF(certId: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/api/certificates/${certId}/pdf`)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    return response.blob()
  }

  // Analytics
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request('/api/analytics/stats')
  }

  async getLLMSummary(): Promise<{
    summary: string;
    data_points: unknown;
    generated_at: string;
  }> {
    return this.request('/api/reports/summary')
  }

  // Job streaming
  createJobStream(jobId: string): EventSource {
    return new EventSource(`${this.baseUrl}/api/jobs/${jobId}/stream`)
  }
}

export const apiClient = new ApiClient()
export default apiClient
