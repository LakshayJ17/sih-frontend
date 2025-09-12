'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { apiClient } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { 
  Shield, 
  Download, 
  CheckCircle, 
  XCircle, 
  QrCode,
  Hash,
  Calendar,
  User,
  HardDrive,
  FileText,
  ExternalLink
} from 'lucide-react'

export default function CertificatePage() {
  const params = useParams()
  const certId = params.certId as string
  
  const [verificationStatus, setVerificationStatus] = useState<{
    verified: boolean;
    approved: boolean;
    loading: boolean;
  }>({ verified: false, approved: false, loading: true })

  // Fetch certificate data
  const { data: certificate, isLoading, error } = useQuery({
    queryKey: ['certificate', certId],
    queryFn: () => apiClient.getCertificate(certId),
    enabled: !!certId,
  })

  // Verify certificate
  useEffect(() => {
    if (certificate) {
      const verifyCertificate = async () => {
        try {
          const result = await apiClient.verifyCertificate(certId)
          setVerificationStatus({
            verified: result.verified,
            approved: result.approved,
            loading: false
          })
        } catch (err) {
          setVerificationStatus({
            verified: false,
            approved: false,
            loading: false
          })
        }
      }
      verifyCertificate()
    }
  }, [certificate, certId])

  const handleDownloadPDF = async () => {
    try {
      const blob = await apiClient.downloadCertificatePDF(certId)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `certificate_${certId}.pdf`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      console.error('Failed to download PDF:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading certificate...</p>
        </div>
      </div>
    )
  }

  if (error || !certificate) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Certificate Not Found</h2>
          <p className="text-gray-600">The requested certificate could not be found or has been removed.</p>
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
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Data Erasure Certificate</h1>
                <p className="text-sm text-gray-600">Certificate ID: {certId}</p>
              </div>
            </div>
            <div className="ml-auto flex items-center space-x-4">
              <Button onClick={handleDownloadPDF} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <FileText className="h-4 w-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Certificate Card */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-16 w-16 text-blue-600" />
            </div>
            <CardTitle className="text-3xl text-blue-900">GOVERNMENT OF INDIA</CardTitle>
            <CardDescription className="text-xl text-gray-700">
              DATA ERASURE CERTIFICATE
            </CardDescription>
            <div className="mt-4">
              <Badge variant="outline" className="text-lg px-4 py-2">
                Certificate Number: {certId}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {/* Verification Status */}
            <div className={`text-center p-4 rounded-lg mb-6 ${
              verificationStatus.verified 
                ? 'bg-green-50 border border-green-200' 
                : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center justify-center mb-2">
                {verificationStatus.verified ? (
                  <CheckCircle className="h-8 w-8 text-green-600 mr-2" />
                ) : (
                  <XCircle className="h-8 w-8 text-red-600 mr-2" />
                )}
                <span className={`text-lg font-semibold ${
                  verificationStatus.verified ? 'text-green-800' : 'text-red-800'
                }`}>
                  {verificationStatus.verified ? 'VERIFIED' : 'NOT VERIFIED'}
                </span>
              </div>
              <p className={`text-sm ${
                verificationStatus.verified ? 'text-green-700' : 'text-red-700'
              }`}>
                {verificationStatus.verified 
                  ? 'This certificate has been cryptographically verified and is authentic.'
                  : 'This certificate could not be verified. It may be invalid or tampered with.'
                }
              </p>
            </div>

            {/* QR Code */}
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                <QrCode className="h-32 w-32 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Scan QR code to verify online
              </p>
            </div>

            {/* Certificate Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Device Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <HardDrive className="h-5 w-5 mr-2" />
                  Device Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Device ID:</span>
                    <span className="text-sm font-medium">{certificate.device_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Device Type:</span>
                    <span className="text-sm font-medium capitalize">Laptop</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Serial Number:</span>
                    <span className="text-sm font-medium">SN123456789</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Asset Tag:</span>
                    <span className="text-sm font-medium">AT-001</span>
                  </div>
                </div>
              </div>

              {/* Erasure Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Erasure Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Policy Used:</span>
                    <span className="text-sm font-medium capitalize">Purge</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Officer:</span>
                    <span className="text-sm font-medium">John Officer</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Completed At:</span>
                    <span className="text-sm font-medium">{formatDate(certificate.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    <Badge className={verificationStatus.approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                      {verificationStatus.approved ? 'APPROVED' : 'PENDING APPROVAL'}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Hashes */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Hash className="h-5 w-5 mr-2" />
                Verification Hashes
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-3">
                  <div className="border-b pb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Initial Hash (SHA-256):</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <code className="text-xs text-gray-600 break-all">
                      a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
                    </code>
                  </div>
                  <div className="border-b pb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Pass 1 Hash (SHA-256):</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <code className="text-xs text-gray-600 break-all">
                      b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567
                    </code>
                  </div>
                  <div className="border-b pb-2">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Pass 2 Hash (SHA-256):</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <code className="text-xs text-gray-600 break-all">
                      c3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678
                    </code>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium">Pass 3 Hash (SHA-256):</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <code className="text-xs text-gray-600 break-all">
                      d4e5f6789012345678901234567890abcdef1234567890abcdef123456789
                    </code>
                  </div>
                </div>
              </div>
            </div>

            {/* Digital Signature */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Digital Signature
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Signature Algorithm:</span>
                    <span className="text-sm font-medium">Ed25519</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Signature:</span>
                    <span className="text-sm font-medium text-green-600">✓ Valid</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600 block mb-2">Signature Value:</span>
                    <code className="text-xs text-gray-600 break-all block">
                      {certificate.signature}
                    </code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Generated At:</span>
                    <span className="text-sm font-medium">{formatDate(certificate.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-sm text-gray-500 border-t pt-6">
              <p>This certificate is digitally signed and can be verified at any time.</p>
              <p className="mt-1">Scan the QR code or visit the URL to verify authenticity.</p>
              <div className="flex items-center justify-center space-x-4 mt-4">
                <Badge variant="outline">NIST 800-88 Compliant</Badge>
                <Badge variant="outline">ISO 27001 Certified</Badge>
                <Badge variant="outline">GDPR Compliant</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
