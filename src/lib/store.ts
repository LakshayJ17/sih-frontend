import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, WipeJob } from './types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  login: (user: User, token: string) => void
  logout: () => void
}

interface JobsState {
  activeJobs: WipeJob[]
  setActiveJobs: (jobs: WipeJob[]) => void
  addJob: (job: WipeJob) => void
  updateJob: (jobId: string, updates: Partial<WipeJob>) => void
  removeJob: (jobId: string) => void
}

interface UIState {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  theme: 'light' | 'dark'
  setTheme: (theme: 'light' | 'dark') => void
  demoMode: boolean
  setDemoMode: (enabled: boolean) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token, 
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
)

export const useJobsStore = create<JobsState>((set) => ({
  activeJobs: [],
  setActiveJobs: (jobs) => set({ activeJobs: jobs }),
  addJob: (job) => set((state) => ({ 
    activeJobs: [...state.activeJobs, job] 
  })),
  updateJob: (jobId, updates) => set((state) => ({
    activeJobs: state.activeJobs.map(job => 
      job.job_id === jobId ? { ...job, ...updates } : job
    )
  })),
  removeJob: (jobId) => set((state) => ({
    activeJobs: state.activeJobs.filter(job => job.job_id !== jobId)
  })),
}))

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      demoMode: process.env.NODE_ENV === 'development',
      setDemoMode: (enabled) => set({ demoMode: enabled }),
    }),
    {
      name: 'ui-storage',
    }
  )
)
