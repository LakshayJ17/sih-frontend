'use client'

import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/lib/store'
import { apiClient } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { 
  ArrowLeft, 
  Shield, 
  CheckCircle, 
  XCircle,
  Clock,
  Eye,
  Download,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'

export default function ApprovalsPage() {
  const { user } = useAuthStore()
  const [otp, setOtp] = useState('')
  const [selectedCert, setSelectedCert] = useState<string | null>(null)
  const [showOtpModal, setShowOtpModal] = useState(false)

  // Mock certificates data for demo
  const { data: certificates, isLoading } = useQuery({
    queryKey: ['certificates-pending'],
    queryFn: async () => {
      // Mock data for demo
      return [
        {
          cert_id: 'GE-2024-ABC123',
          job_id: 'JOB-001',
          device_id: 'DEV-001',
          created_at: new Date().toISOString(),
          approved: false,
          device_info: {
            type: 'laptop',
            serial_number: 'SN123456789',
            asset_tag: 'AT-001'
          }
        },
        {
          cert_id: 'GE-2024-DEF456',
          job_id: 'JOB-002',
          device_id: 'DEV-002',
          created_at: new Date(Date.now() - 3600000).toISOString(),
          approved: false,
          device_info: {
            type: 'desktop',
            serial_number: 'SN987654321',
            asset_tag: 'AT-002'
          }
        }
      ]
    }
  })

  const approveMutation = useMutation({
    mutationFn: ({ certId, otp }: { certId: string; otp: string }) =>
      apiClient.approveCertificate(certId, { otp, supervisor_id: user?.uid || '' }),
    onSuccess: () => {
      setShowOtpModal(false)
      setOtp('')
      setSelectedCert(null)
      // Refresh certificates
    }
  })

  const handleApprove = (certId: string) => {
    setSelectedCert(certId)
    setShowOtpModal(true)
  }

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedCert && otp) {
      approveMutation.mutate({ certId: selectedCert, otp })
    }
  }

  const handleBulkApprove = () => {
    // Mock bulk approval
    console.log('Bulk approval triggered')
  }

  if (user?.role !== 'supervisor') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">Only supervisors can access this page.</p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link href="/dashboard" className="mr-4">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Certificate Approvals</h1>
                <p className="text-sm text-gray-600">Review and approve data erasure certificates</p>
              </div>
            </div>
            <div className="ml-auto">
              <Button onClick={handleBulkApprove} variant="outline">
                <CheckCircle className="h-4 w-4 mr-2" />
                Bulk Approve
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-yellow-600 mr-4" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Approval</p>
                  <p className="text-2xl font-bold text-gray-900">{certificates?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-600 mr-4" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Approved Today</p>
                  <p className="text-2xl font-bold text-gray-900">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-red-600 mr-4" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Rejected Today</p>
                  <p className="text-2xl font-bold text-gray-900">2</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Certificates List */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Certificates</CardTitle>
            <CardDescription>
              Review and approve data erasure certificates
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : certificates && certificates.length > 0 ? (
              <div className="space-y-4">
                {certificates.map((cert) => (
                  <div key={cert.cert_id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Shield className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{cert.cert_id}</h3>
                          <p className="text-sm text-gray-600">
                            Device: {cert.device_id} • {cert.device_info.type} • {cert.device_info.asset_tag}
                          </p>
                          <p className="text-xs text-gray-500">
                            Created: {formatDate(cert.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                          Pending
                        </Badge>
                        <Link href={`/certificate/${cert.cert_id}`} target="_blank">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(cert.cert_id)}
                          disabled={approveMutation.isPending}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No pending certificates</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Enter OTP</CardTitle>
              <CardDescription>
                Enter the 6-digit OTP to approve certificate {selectedCert}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleOtpSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    OTP Code
                  </label>
                  <Input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                    required
                    className="text-center text-lg tracking-widest"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowOtpModal(false)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={otp.length !== 6 || approveMutation.isPending}
                    className="flex-1"
                  >
                    {approveMutation.isPending ? 'Approving...' : 'Approve'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
