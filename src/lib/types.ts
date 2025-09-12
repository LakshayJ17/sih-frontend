export interface User {
  uid: string;
  email: string;
  role: 'officer' | 'supervisor';
  name: string;
  department: string;
  createdAt: string;
}

export interface Device {
  device_id: string;
  type: 'laptop' | 'desktop' | 'mobile' | 'storage';
  serial_number: string;
  asset_tag: string;
  status: 'active' | 'wiped' | 'pending';
  last_wiped?: string;
  created_at: string;
}

export interface WipeJob {
  job_id: string;
  device_id: string;
  policy: 'clear' | 'purge' | 'destroy';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'aborted';
  officer_id: string;
  supervisor_id: string;
  started_at?: string;
  completed_at?: string;
  logs: LogEntry[];
  hashes: HashEntry[];
  created_at: string;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  step?: string;
}

export interface HashEntry {
  pass: number;
  algorithm: 'sha256';
  hash: string;
  timestamp: string;
}

export interface Certificate {
  cert_id: string;
  job_id: string;
  device_id: string;
  signature: string;
  approved_by?: string;
  approved_at?: string;
  qr_url: string;
  public_url: string;
  created_at: string;
  approved: boolean;
}

export interface PolicyInfo {
  id: 'clear' | 'purge' | 'destroy';
  name: string;
  description: string;
  nist_reference: string;
  passes: number;
  enabled: boolean;
}

export const WIPE_POLICIES: PolicyInfo[] = [
  {
    id: 'clear',
    name: 'Clear (Basic Overwrite)',
    description: 'Single-pass overwrite with zeros. Suitable for non-sensitive data.',
    nist_reference: 'NIST 800-88 Rev. 1 - Clear',
    passes: 1,
    enabled: true
  },
  {
    id: 'purge',
    name: 'Purge (Cryptographic Erase)',
    description: 'Multi-pass overwrite with cryptographic erasure. Recommended for sensitive data.',
    nist_reference: 'NIST 800-88 Rev. 1 - Purge',
    passes: 3,
    enabled: true
  },
  {
    id: 'destroy',
    name: 'Destroy (Physical)',
    description: 'Physical destruction of storage media. Not applicable for digital wiping.',
    nist_reference: 'NIST 800-88 Rev. 1 - Destroy',
    passes: 0,
    enabled: false
  }
];

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface DashboardStats {
  total_wiped: number;
  pending_approval: number;
  failed_jobs: number;
  active_jobs: number;
  devices_count: number;
  recent_activity: number;
  policy_usage: Record<string, number>;
  device_types: Record<string, number>;
  last_updated: string;
}

export interface CreateJobRequest {
  device_id: string;
  device_type: string;
  serial_number: string;
  asset_tag: string;
  policy: 'clear' | 'purge';
  supervisor_id: string;
}

export interface UpdateJobStatusRequest {
  status: 'running' | 'completed' | 'failed' | 'aborted';
  logs?: LogEntry[];
  hashes?: HashEntry[];
  error_message?: string;
}

export interface GenerateCertificateRequest {
  job_id: string;
  device_id: string;
  policy: string;
  officer_name: string;
  hashes: HashEntry[];
}

export interface ApproveCertificateRequest {
  otp: string;
  supervisor_id: string;
}
