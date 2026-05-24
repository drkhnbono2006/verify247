import { motion } from 'framer-motion'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { useFeed } from '../../hooks/useApi'

export default function Feed() {
  const { data: entries, isLoading } = useFeed()

  return (
    <div>
      <h1 className="text-2xl font-bold text-text mb-8">Live Feed</h1>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">Time</th>
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">Session</th>
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">IP</th>
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">Risk Score</th>
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">Verdict</th>
                <th className="text-left text-xs text-text-muted font-medium px-6 py-3">Reason</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-text-muted">
                    Loading...
                  </td>
                </tr>
              ) : !entries?.length ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-text-muted">
                    No verifications yet. Run the demo to generate data.
                  </td>
                </tr>
              ) : (
                entries.map((entry, i) => (
                  <motion.tr
                    key={entry.id}
                    className="border-b border-border/50 hover:bg-surface-light/50 transition-colors"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <td className="px-6 py-3 text-sm text-text-muted font-mono">
                      {new Date(entry.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-3 text-sm text-text font-mono">
                      {entry.sessionId.slice(0, 8)}...
                    </td>
                    <td className="px-6 py-3 text-sm text-text-muted font-mono">
                      {entry.ip}
                    </td>
                    <td className="px-6 py-3 text-sm font-mono">
                      <span className={entry.riskScore > 0.7 ? 'text-danger' : entry.riskScore > 0.4 ? 'text-warning' : 'text-success'}>
                        {(entry.riskScore * 100).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant={entry.allowed ? 'success' : 'danger'}>
                        {entry.allowed ? 'Allowed' : 'Blocked'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-sm text-text-muted">
                      {entry.reason || '—'}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
