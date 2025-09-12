import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatRelativeTime(date: string | Date): string {
  const d = new Date(date)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return 'Just now'
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} hour${hours > 1 ? 's' : ''} ago`
  } else {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} day${days > 1 ? 's' : ''} ago`
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800'
    case 'running':
      return 'bg-blue-100 text-blue-800'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'failed':
      return 'bg-red-100 text-red-800'
    case 'aborted':
      return 'bg-gray-100 text-gray-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

export function getDeviceTypeIcon(type: string): string {
  switch (type) {
    case 'laptop':
      return '💻'
    case 'desktop':
      return '🖥️'
    case 'mobile':
      return '📱'
    case 'storage':
      return '💾'
    default:
      return '🔧'
  }
}

export const WIPE_POLICIES = [
  { id: 'clear', name: 'Clear', description: 'Basic data clearing (NIST 800-88 Clear)' },
  { id: 'purge', name: 'Purge', description: 'Secure data purging (NIST 800-88 Purge)' },
  { id: 'destroy', name: 'Destroy', description: 'Physical destruction (NIST 800-88 Destroy)' }
]

export function generateJobCommand(jobId: string, apiUrl: string): string {
  return `python3 wipe_agent.py --job-id ${jobId} --api-url ${apiUrl} --demo`
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text)
  } else {
    // Fallback for older browsers
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()
    document.execCommand('copy')
    document.body.removeChild(textArea)
    return Promise.resolve()
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validateOTP(otp: string): boolean {
  const otpRegex = /^\d{6}$/
  return otpRegex.test(otp)
}

export function generateDemoData() {
  return {
    users: [
      {
        uid: 'officer@demo.gov',
        email: 'officer@demo.gov',
        role: 'officer',
        name: 'John Officer',
        department: 'IT Security'
      },
      {
        uid: 'supervisor@demo.gov',
        email: 'supervisor@demo.gov',
        role: 'supervisor',
        name: 'Jane Supervisor',
        department: 'IT Security'
      }
    ],
    devices: [
      {
        device_id: 'DEV-001',
        type: 'laptop',
        serial_number: 'SN123456789',
        asset_tag: 'AT-001',
        status: 'active'
      },
      {
        device_id: 'DEV-002',
        type: 'desktop',
        serial_number: 'SN987654321',
        asset_tag: 'AT-002',
        status: 'active'
      },
      {
        device_id: 'DEV-003',
        type: 'mobile',
        serial_number: 'SN555666777',
        asset_tag: 'AT-003',
        status: 'wiped',
        last_wiped: new Date().toISOString()
      }
    ]
  }
}
