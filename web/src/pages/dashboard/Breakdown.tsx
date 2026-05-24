import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Card } from '../../components/ui/Card'
import { useBreakdown } from '../../hooks/useApi'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f97316']

const mockBreakdown = [
  { layer: 'Fingerprint', avgScore: 0.12, triggerCount: 45 },
  { layer: 'Behavior', avgScore: 0.18, triggerCount: 32 },
  { layer: 'Challenge', avgScore: 0.08, triggerCount: 67 },
  { layer: 'DOM Challenge', avgScore: 0.15, triggerCount: 58 },
  { layer: 'Honeypot', avgScore: 0.05, triggerCount: 12 },
  { layer: 'Headers', avgScore: 0.22, triggerCount: 89 },
  { layer: 'Rate Limit', avgScore: 0.03, triggerCount: 8 },
  { layer: 'WebSocket', avgScore: 0.25, triggerCount: 71 },
  { layer: 'TLS', avgScore: 0.10, triggerCount: 23 },
]

export default function Breakdown() {
  const { data } = useBreakdown()
  const breakdown = data || mockBreakdown

  return (
    <div>
      <h1 className="text-2xl font-bold text-text mb-8">Detection Breakdown</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <h3 className="text-text font-semibold mb-4">Average Score by Layer</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breakdown} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 1]} />
                  <YAxis type="category" dataKey="layer" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} width={90} />
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8' }}
                    formatter={(value) => [`${(Number(value) * 100).toFixed(1)}%`, 'Avg Score']}
                  />
                  <Bar dataKey="avgScore" radius={[0, 4, 4, 0]}>
                    {breakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <h3 className="text-text font-semibold mb-4">Trigger Distribution</h3>
            <div className="h-80 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="triggerCount"
                    nameKey="layer"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    stroke="#0f172a"
                    strokeWidth={2}
                  >
                    {breakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4">
              {breakdown.map((item, i) => (
                <div key={item.layer} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-xs text-text-muted truncate">{item.layer}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
