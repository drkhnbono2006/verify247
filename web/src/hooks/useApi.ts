import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'

export interface OverviewStats {
  total: number
  allowed: number
  blocked: number
  avgRiskScore: number
}

export interface VerificationEntry {
  id: number
  sessionId: string
  ip: string
  allowed: boolean
  riskScore: number
  signals: Record<string, number>
  reason: string | null
  createdAt: number
}

export interface BreakdownData {
  layer: string
  avgScore: number
  triggerCount: number
}

export interface Site {
  id: string
  domain: string
  apiKey: string
  name: string
  createdAt: number
}

export function useOverview() {
  return useQuery<OverviewStats>({
    queryKey: ['dash', 'overview'],
    queryFn: () => api.get('/api/dash/overview'),
  })
}

export function useFeed(limit = 50) {
  return useQuery<VerificationEntry[]>({
    queryKey: ['dash', 'feed', limit],
    queryFn: () => api.get(`/api/dash/feed?limit=${limit}`),
    refetchInterval: 5000,
  })
}

export function useBreakdown() {
  return useQuery<BreakdownData[]>({
    queryKey: ['dash', 'breakdown'],
    queryFn: () => api.get('/api/dash/breakdown'),
  })
}

export function useSites() {
  return useQuery<Site[]>({
    queryKey: ['dash', 'sites'],
    queryFn: () => api.get('/api/dash/sites'),
  })
}
