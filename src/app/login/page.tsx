'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Shield, Mail, Key, User, Building2, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useAuthStore, useUIStore } from '@/lib/store'
import { apiClient } from '@/lib/api'
import { validateEmail, validateOTP } from '@/lib/utils'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuthStore()
  const { demoMode, setDemoMode } = useUIStore()
  
  const [step, setStep] = useState<'email' | 'otp' | 'role'>('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [role, setRole] = useState<'officer' | 'supervisor'>('officer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showOtp, setShowOtp] = useState(false)

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    try {
      await apiClient.generateOTP(email)
      setStep('otp')
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!validateOTP(otp)) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)
    try {
      const { token } = await apiClient.verifyOTP(email, otp)
      const { user } = await apiClient.verifyToken(token)
      login(user, token)
      router.push('/dashboard')
    } catch (err: unknown) {
      setError((err as Error).message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleSubmit = (selectedRole: 'officer' | 'supervisor') => {
    setRole(selectedRole)
    setStep('otp')
  }

  const handleDemoMode = () => {
    setDemoMode(!demoMode)
    if (!demoMode) {
      setEmail('officer@demo.gov')
      setStep('role')
    } else {
      setEmail('')
      setStep('email')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
              <Shield className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            GovErase
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Government Data Erasure Platform</p>
          <div className="flex justify-center mt-4 space-x-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              NIST 800-88
            </Badge>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              FIPS 140-2
            </Badge>
          </div>
        </div>

        {/* Demo Mode Toggle */}
        <div className="mb-6">
          <label className="flex items-center justify-center space-x-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={handleDemoMode}
                className="sr-only"
              />
              <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                demoMode ? 'bg-blue-600' : 'bg-gray-300'
              }`}>
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                  demoMode ? 'translate-x-6' : 'translate-x-0.5'
                } mt-0.5`} />
              </div>
            </div>
            <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
              Demo Mode
            </span>
          </label>
        </div>

        {/* Login Form */}
        <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-bold text-gray-900">
              {step === 'email' && 'Welcome Back'}
              {step === 'otp' && 'Verify Identity'}
              {step === 'role' && 'Select Role'}
            </CardTitle>
            <CardDescription className="text-gray-600">
              {step === 'email' && 'Enter your government email address to continue'}
              {step === 'otp' && `We sent a 6-digit code to ${email}`}
              {step === 'role' && 'Choose your role in the system'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive" className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-red-800">
                  {error}
                </AlertDescription>
              </Alert>
            )}

            {step === 'email' && (
              <form onSubmit={handleEmailSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="officer@government.gov"
                      className="pl-10 h-12 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending OTP...</span>
                    </div>
                  ) : (
                    'Send Verification Code'
                  )}
                </Button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleOtpSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-700">
                    Verification Code
                  </label>
                  <div className="relative group">
                    <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                    <Input
                      type={showOtp ? "text" : "password"}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className="pl-10 pr-10 text-center text-2xl tracking-widest h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      maxLength={6}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowOtp(!showOtp)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showOtp ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 text-center">
                    Check your email for the 6-digit code
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep('email')}
                    className="flex-1 h-12 border-gray-300 hover:border-blue-500 hover:text-blue-600"
                  >
                    Back
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Verifying...</span>
                      </div>
                    ) : (
                      'Verify & Continue'
                    )}
                  </Button>
                </div>
              </form>
            )}

            {step === 'role' && (
              <div className="space-y-4">
                <div className="grid gap-4">
                  <button
                    onClick={() => handleRoleSubmit('officer')}
                    className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 text-left group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">Data Officer</h3>
                        <p className="text-sm text-gray-600">Create and monitor data wipe jobs</p>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => handleRoleSubmit('supervisor')}
                    className="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 text-left group"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                        <Building2 className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">Supervisor</h3>
                        <p className="text-sm text-gray-600">Approve certificates and oversee operations</p>
                      </div>
                    </div>
                  </button>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep('email')}
                  className="w-full h-12 border-gray-300 hover:border-blue-500 hover:text-blue-600"
                >
                  Back to Email
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            Secure • Compliant • Government-Grade Data Protection
          </p>
        </div>
      </div>
    </div>
  )
}