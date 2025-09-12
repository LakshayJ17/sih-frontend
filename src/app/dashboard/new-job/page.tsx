'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/lib/store'
import { apiClient } from '@/lib/api'
import { WIPE_POLICIES, generateJobCommand } from '@/lib/utils'
import { 
  ArrowLeft, 
  Shield, 
  HardDrive, 
  Info, 
  Copy, 
  Check,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'

export default function NewJobPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [step, setStep] = useState<'device' | 'policy' | 'supervisor' | 'command'>('device')
  const [copied, setCopied] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    device_id: '',
    device_type: 'laptop',
    serial_number: '',
    asset_tag: '',
    policy: 'purge' as 'clear' | 'purge',
    supervisor_id: 'supervisor@demo.gov',
    job_id: ''
  })

  // Fetch supervisors
  const { data: supervisors } = useQuery({
    queryKey: ['supervisors'],
    queryFn: async () => {
      // Mock supervisors for demo
      return [
        { id: 'supervisor@demo.gov', name: 'Jane Supervisor', department: 'IT Security' }
      ]
    }
  })

  // Create job mutation
  const createJobMutation = useMutation({
    mutationFn: (data: typeof formData) => apiClient.createJob(data),
    onSuccess: (job) => {
      setFormData(prev => ({ ...prev, job_id: job.job_id }))
      setStep('command')
    },
    onError: (error: any) => {
      console.error('Failed to create job:', error)
    }
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleNext = () => {
    if (step === 'device') {
      if (!formData.device_id || !formData.serial_number || !formData.asset_tag) {
        return
      }
      setStep('policy')
    } else if (step === 'policy') {
      setStep('supervisor')
    } else if (step === 'supervisor') {
      createJobMutation.mutate(formData)
    }
  }

  const handleBack = () => {
    if (step === 'policy') {
      setStep('device')
    } else if (step === 'supervisor') {
      setStep('policy')
    } else if (step === 'command') {
      setStep('supervisor')
    }
  }

  const copyCommand = async () => {
    const command = generateJobCommand(formData.job_id || '', process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000')
    await navigator.clipboard.writeText(command)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const canProceed = () => {
    switch (step) {
      case 'device':
        return formData.device_id && formData.serial_number && formData.asset_tag
      case 'policy':
        return formData.policy
      case 'supervisor':
        return formData.supervisor_id
      default:
        return true
    }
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
              <h1 className="text-xl font-semibold text-gray-900">Create New Wipe Job</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { id: 'device', label: 'Device Info', icon: HardDrive },
              { id: 'policy', label: 'Wipe Policy', icon: Shield },
              { id: 'supervisor', label: 'Supervisor', icon: Info },
              { id: 'command', label: 'Agent Command', icon: Copy }
            ].map((stepInfo, index) => {
              const isActive = step === stepInfo.id
              const isCompleted = ['device', 'policy', 'supervisor', 'command'].indexOf(step) > index
              
              return (
                <div key={stepInfo.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isActive 
                      ? 'border-blue-600 bg-blue-600 text-white' 
                      : isCompleted 
                        ? 'border-green-600 bg-green-600 text-white'
                        : 'border-gray-300 bg-white text-gray-500'
                  }`}>
                    <stepInfo.icon className="h-5 w-5" />
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {stepInfo.label}
                  </span>
                  {index < 3 && (
                    <div className={`w-16 h-0.5 mx-4 ${
                      isCompleted ? 'bg-green-600' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>
                  {step === 'device' && 'Device Information'}
                  {step === 'policy' && 'Wipe Policy Selection'}
                  {step === 'supervisor' && 'Supervisor Assignment'}
                  {step === 'command' && 'Agent Command'}
                </CardTitle>
                <CardDescription>
                  {step === 'device' && 'Enter the device details for data erasure'}
                  {step === 'policy' && 'Select the appropriate NIST 800-88 compliant erasure policy'}
                  {step === 'supervisor' && 'Assign a supervisor for certificate approval'}
                  {step === 'command' && 'Copy and run this command to start the wipe process'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {step === 'device' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Device ID
                        </label>
                        <Input
                          value={formData.device_id}
                          onChange={(e) => handleInputChange('device_id', e.target.value)}
                          placeholder="DEV-001"
                          required
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Leave empty to auto-generate
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Device Type
                        </label>
                        <select
                          value={formData.device_type}
                          onChange={(e) => handleInputChange('device_type', e.target.value)}
                          className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="laptop">Laptop</option>
                          <option value="desktop">Desktop</option>
                          <option value="mobile">Mobile Device</option>
                          <option value="storage">Storage Device</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Serial Number
                        </label>
                        <Input
                          value={formData.serial_number}
                          onChange={(e) => handleInputChange('serial_number', e.target.value)}
                          placeholder="SN123456789"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Asset Tag
                        </label>
                        <Input
                          value={formData.asset_tag}
                          onChange={(e) => handleInputChange('asset_tag', e.target.value)}
                          placeholder="AT-001"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 'policy' && (
                  <div className="space-y-4">
                    {WIPE_POLICIES.map((policy) => (
                      <div
                        key={policy.id}
                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                          formData.policy === policy.id
                            ? 'border-blue-500 bg-blue-50'
                            : policy.enabled
                              ? 'border-gray-200 hover:border-gray-300'
                              : 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-50'
                        }`}
                        onClick={() => policy.enabled && handleInputChange('policy', policy.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-medium text-gray-900">{policy.name}</h3>
                              {policy.enabled ? (
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  Available
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="text-gray-500 border-gray-500">
                                  Not Applicable
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{policy.description}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              Reference: {policy.nist_reference}
                            </p>
                            {policy.passes > 0 && (
                              <p className="text-xs text-blue-600 mt-1">
                                {policy.passes} pass{policy.passes > 1 ? 'es' : ''} required
                              </p>
                            )}
                          </div>
                          <div className="ml-4">
                            <input
                              type="radio"
                              name="policy"
                              value={policy.id}
                              checked={formData.policy === policy.id}
                              onChange={() => policy.enabled && handleInputChange('policy', policy.id)}
                              disabled={!policy.enabled}
                              className="h-4 w-4 text-blue-600"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {step === 'supervisor' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Supervisor
                      </label>
                      <select
                        value={formData.supervisor_id}
                        onChange={(e) => handleInputChange('supervisor_id', e.target.value)}
                        className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {supervisors?.map((supervisor) => (
                          <option key={supervisor.id} value={supervisor.id}>
                            {supervisor.name} - {supervisor.department}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                        <div>
                          <h4 className="font-medium text-blue-900">Supervisor Responsibilities</h4>
                          <ul className="text-sm text-blue-800 mt-2 space-y-1">
                            <li>• Review and approve generated certificates</li>
                            <li>• Verify compliance with organizational policies</li>
                            <li>• Ensure proper documentation for audit trails</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 'command' && createJobMutation.data && (
                  <div className="space-y-4">
                    <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400">Terminal Command:</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={copyCommand}
                          className="text-xs"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                      <pre className="whitespace-pre-wrap">
                        {generateJobCommand(createJobMutation.data.job_id, process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000')}
                      </pre>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
                        <div>
                          <h4 className="font-medium text-yellow-900">Important Instructions</h4>
                          <ul className="text-sm text-yellow-800 mt-2 space-y-1">
                            <li>• Run this command on the target device</li>
                            <li>• Ensure the device has internet connectivity</li>
                            <li>• The wipe process will begin immediately</li>
                            <li>• Monitor progress in the dashboard</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Job Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Device ID:</span>
                  <span className="text-sm font-medium">{formData.device_id || 'Auto-generated'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Type:</span>
                  <span className="text-sm font-medium capitalize">{formData.device_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Serial:</span>
                  <span className="text-sm font-medium">{formData.serial_number || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Asset Tag:</span>
                  <span className="text-sm font-medium">{formData.asset_tag || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Policy:</span>
                  <span className="text-sm font-medium capitalize">{formData.policy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Supervisor:</span>
                  <span className="text-sm font-medium">
                    {supervisors?.find(s => s.id === formData.supervisor_id)?.name || 'Not selected'}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card>
              <CardContent className="p-6">
                <div className="flex space-x-2">
                  {step !== 'device' && (
                    <Button variant="outline" onClick={handleBack} className="flex-1">
                      Back
                    </Button>
                  )}
                  {step !== 'command' && (
                    <Button 
                      onClick={handleNext} 
                      disabled={!canProceed() || createJobMutation.isPending}
                      className="flex-1"
                    >
                      {createJobMutation.isPending ? 'Creating...' : 'Next'}
                    </Button>
                  )}
                  {step === 'command' && (
                    <Link href="/dashboard" className="flex-1">
                      <Button className="w-full">
                        View Dashboard
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
