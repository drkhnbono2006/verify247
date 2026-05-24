import { motion } from 'framer-motion'
import { ShieldCheck, ShieldX, Activity, TrendingUp } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Card } from '../../components/ui/Card'
import { useOverview } from '../../hooks/useApi'

const mockTimeline = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i}:00`,
  allowed: Math.floor(Math.random() * 100 + 50),
  blocked: Math.floor(Math.random() * 20 + 5),
}))

export default function Overview() {
  const { data, isLoading } = useOverview()

  const stats = [
    {
      label: 'Total Verifications',
      value: data?.total ?? 0,
      icon: Activity,
      color: 'text-accent',
    },
    {
      label: 'Allowed',
      value: data ? `${((data.allowed / (data.total || 1)) * 100).toFixed(1)}%` : '—',
      icon: ShieldCheck,
      color: 'text-success',
    },
    {
      label: 'Blocked',
      value: data ? `${((data.blocked / (data.total || 1)) * 100).toFixed(1)}%` : '—',
      icon: ShieldX,
      color: 'text-danger',
    },
    {
      label: 'Avg Risk Score',
      value: data ? `${((data.avgRiskScore ?? 0) * 100).toFixed(1)}%` : '—',
      icon: TrendingUp,
      color: 'text-warning',
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-text mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card>
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-muted text-sm">{stat.label}</span>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold text-text">
                {isLoading ? '...' : stat.value}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card>
        <h3 className="text-text font-semibold mb-4">Verifications (24h)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockTimeline}>
              <defs>
                <linearGradient id="allowed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="blocked" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Area type="monotone" dataKey="allowed" stroke="#22c55e" fill="url(#allowed)" />
              <Area type="monotone" dataKey="blocked" stroke="#ef4444" fill="url(#blocked)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
