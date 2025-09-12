'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useAuthStore } from '@/lib/store'
import { apiClient } from '@/lib/api'
import { formatDate, getStatusColor } from '@/lib/utils'
import { 
  ArrowLeft, 
  Shield, 
  HardDrive, 
  Activity, 
  CheckCircle, 
  XCircle,
  Clock,
  AlertTriangle,
  Hash,
  Download,
  Eye
} from 'lucide-react'
import Link from 'next/link'

export default function JobMonitorPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const jobId = params.jobId as string
  
  const [logs, setLogs] = useState<any[]>([])
  const [eventSource, setEventSource] = useState<EventSource | null>(null)

  // Fetch job details
  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => apiClient.getJob(jobId),
    refetchInterval: 5000, // Refresh every 5 seconds
  })

  // Set up real-time log streaming
  useEffect(() => {
    if (!jobId) return

    const es = new EventSource(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/jobs/${jobId}/stream`)
    
    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'log_update') {
          setLogs(prev => [...prev, data.data])
        }
      } catch (err) {
        console.error('Error parsing SSE data:', err)
      }
    }

    es.onerror = (err) => {
      console.error('SSE error:', err)
    }

    setEventSource(es)

    return () => {
      es.close()
    }
  }, [jobId])

  // Clean up event source on unmount
  useEffect(() => {
    return () => {
      if (eventSource) {
        eventSource.close()
      }
    }
  }, [eventSource])

  const handleAbortJob = async () => {
    if (!job) return
    
    try {
      await apiClient.abortJob(jobId)
      // Job will be updated via the query refetch
    } catch (err) {
      console.error('Failed to abort job:', err)
    }
  }

  const canAbort = job?.status === 'running' && job?.started_at && 
    (new Date().getTime() - new Date(job.started_at).getTime()) < 30000 // 30 seconds

  const getProgressPercentage = () => {
    if (!job) return 0
    
    if (job.status === 'completed') return 100
    if (job.status === 'failed' || job.status === 'aborted') return 0
    
    // Estimate progress based on logs
    const totalPasses = job.policy === 'clear' ? 1 : 3
    const completedPasses = job.hashes?.length || 0
    return Math.min((completedPasses / totalPasses) * 100, 95)
  }

  const getCurrentStep = () => {
    if (!job) return 'Initializing...'
    
    if (job.status === 'completed') return 'Completed'
    if (job.status === 'failed') return 'Failed'
    if (job.status === 'aborted') return 'Aborted'
    
    const hashes = job.hashes || []
    if (hashes.length === 0) return 'Starting wipe process...'
    
    const lastHash = hashes[hashes.length - 1]
    if (lastHash.pass === 0) return 'Calculating initial hash...'
    if (lastHash.pass === 1) return 'Pass 1: Writing zeros...'
    if (lastHash.pass === 2) return 'Pass 2: Writing ones...'
    if (lastHash.pass === 3) return 'Pass 3: Writing random data...'
    
    return 'Finalizing...'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Job Not Found</h2>
          <p className="text-gray-600 mb-4">The requested job could not be found.</p>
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
                <h1 className="text-xl font-semibold text-gray-900">Job Monitor</h1>
                <p className="text-sm text-gray-600">Job ID: {job.job_id}</p>
              </div>
            </div>
            <div className="ml-auto flex items-center space-x-4">
              <Badge className={getStatusColor(job.status)}>
                {job.status}
              </Badge>
              {canAbort && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleAbortJob}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Abort Job
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Card */}
            <Card>
              <CardHeader>
                <CardTitle>Wipe Progress</CardTitle>
                <CardDescription>
                  {getCurrentStep()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Progress value={getProgressPercentage()} className="h-2" />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>0%</span>
                    <span className="font-medium">{Math.round(getProgressPercentage())}%</span>
                    <span>100%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Logs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  Live Logs
                </CardTitle>
                <CardDescription>
                  Real-time progress updates from the wipe agent
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
                  {logs.length === 0 ? (
                    <div className="text-gray-500">Waiting for logs...</div>
                  ) : (
                    logs.map((log, index) => (
                      <div key={index} className="mb-1">
                        <span className="text-gray-400">[{log.timestamp}]</span>
                        <span className={`ml-2 ${
                          log.level === 'error' ? 'text-red-400' :
                          log.level === 'warning' ? 'text-yellow-400' :
                          log.level === 'success' ? 'text-green-400' :
                          'text-white'
                        }`}>
                          [{log.level.toUpperCase()}]
                        </span>
                        <span className="ml-2">{log.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Details */}
            <Card>
              <CardHeader>
                <CardTitle>Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Device ID:</span>
                  <span className="text-sm font-medium">{job.device_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Policy:</span>
                  <span className="text-sm font-medium capitalize">{job.policy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Officer:</span>
                  <span className="text-sm font-medium">{job.officer_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Supervisor:</span>
                  <span className="text-sm font-medium">{job.supervisor_id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Created:</span>
                  <span className="text-sm font-medium">{formatDate(job.created_at)}</span>
                </div>
                {job.started_at && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Started:</span>
                    <span className="text-sm font-medium">{formatDate(job.started_at)}</span>
                  </div>
                )}
                {job.completed_at && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Completed:</span>
                    <span className="text-sm font-medium">{formatDate(job.completed_at)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Hash Verification */}
            {job.hashes && job.hashes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Hash className="h-5 w-5 mr-2" />
                    Hash Verification
                  </CardTitle>
                  <CardDescription>
                    Cryptographic verification of wipe passes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {job.hashes.map((hash, index) => (
                      <div key={index} className="border rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">
                            {hash.pass === 0 ? 'Initial' : `Pass ${hash.pass}`}
                          </span>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div className="text-xs font-mono text-gray-600 break-all">
                          {hash.hash}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {formatDate(hash.timestamp)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardContent className="p-6">
                <div className="space-y-3">
                  {job.status === 'completed' && (
                    <Button className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Generate Certificate
                    </Button>
                  )}
                  <Link href="/dashboard" className="block">
                    <Button variant="outline" className="w-full">
                      <Eye className="h-4 w-4 mr-2" />
                      View All Jobs
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
