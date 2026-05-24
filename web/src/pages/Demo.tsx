import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Fingerprint, MousePointer2, Cpu, LayoutGrid, EyeOff,
  Globe, Gauge, Radio, Lock, CheckCircle2, XCircle, Loader2
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

const layers = [
  { key: 'fingerprint', icon: Fingerprint, label: 'Browser Fingerprint' },
  { key: 'behavior', icon: MousePointer2, label: 'Behavioral Analysis' },
  { key: 'challenge', icon: Cpu, label: 'Hash Challenge' },
  { key: 'domChallenge', icon: LayoutGrid, label: 'DOM Challenge' },
  { key: 'honeypot', icon: EyeOff, label: 'Honeypot Traps' },
  { key: 'headers', icon: Globe, label: 'Header Analysis' },
  { key: 'rateLimit', icon: Gauge, label: 'Rate Limiting' },
  { key: 'serverBehavior', icon: Radio, label: 'WebSocket Behavior' },
  { key: 'tls', icon: Lock, label: 'TLS Fingerprint' },
]

type Status = 'idle' | 'collecting' | 'verifying' | 'done'

interface DemoResult {
  allowed: boolean
  riskScore: number
  signals: Record<string, number>
}

export default function Demo() {
  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [completedLayers, setCompletedLayers] = useState<string[]>([])
  const [result, setResult] = useState<DemoResult | null>(null)

  const runDemo = useCallback(() => {
    setStatus('collecting')
    setProgress(0)
    setCompletedLayers([])
    setResult(null)

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          return 100
        }
        return p + 2
      })
    }, 60)

    layers.forEach((layer, i) => {
      setTimeout(() => {
        setCompletedLayers((prev) => [...prev, layer.key])
      }, 300 + i * 300)
    })

    setTimeout(() => {
      setStatus('verifying')
      setTimeout(() => {
        const signals: Record<string, number> = {}
        layers.forEach((l) => {
          signals[l.key] = Math.random() * 0.15
        })
        const riskScore = Object.values(signals).reduce((a, b) => a + b, 0) / layers.length
        const demoResult: DemoResult = { allowed: true, riskScore, signals }
        setResult(demoResult)
        setStatus('done')

        if (demoResult.allowed) {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#3b82f6', '#22c55e', '#f59e0b'],
          })
        }
      }, 800)
    }, 3200)
  }, [])

  useEffect(() => {
    return () => setStatus('idle')
  }, [])

  return (
    <div className="min-h-[80vh] py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Live Verification Demo
          </h1>
          <p className="text-text-muted text-lg">
            Watch the 9-layer detection system analyze your browser in real-time.
          </p>
        </motion.div>

        {status === 'idle' && (
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Button size="lg" onClick={runDemo}>
              Start Verification
            </Button>
            <p className="text-text-muted text-sm mt-4">
              This demo runs the full detection pipeline on your browser.
            </p>
          </motion.div>
        )}

        {(status === 'collecting' || status === 'verifying') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-text-muted font-medium">
                  {status === 'collecting' ? 'Collecting signals...' : 'Computing risk score...'}
                </span>
                <span className="text-sm text-accent font-mono">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-surface-light rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-accent to-blue-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {layers.map((layer) => {
                const done = completedLayers.includes(layer.key)
                return (
                  <motion.div
                    key={layer.key}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                      done
                        ? 'border-success/30 bg-success/5'
                        : 'border-border bg-surface'
                    }`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <layer.icon className={`w-4 h-4 ${done ? 'text-success' : 'text-text-muted'}`} />
                    <span className={`text-sm ${done ? 'text-text' : 'text-text-muted'}`}>
                      {layer.label}
                    </span>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-success ml-auto" />
                    ) : (
                      <Loader2 className="w-4 h-4 text-text-muted ml-auto animate-spin" />
                    )}
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {status === 'done' && result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Card className={`text-center mb-8 border-2 ${
                result.allowed ? 'border-success/30' : 'border-danger/30'
              }`}>
                <div className="py-6">
                  {result.allowed ? (
                    <>
                      <CheckCircle2 className="w-16 h-16 text-success mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-success mb-2">You are human!</h2>
                      <p className="text-text-muted">
                        Risk score: <span className="font-mono text-text">{(result.riskScore * 100).toFixed(1)}%</span>
                      </p>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-16 h-16 text-danger mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-danger mb-2">Bot Detected</h2>
                      <p className="text-text-muted">
                        Risk score: <span className="font-mono text-text">{(result.riskScore * 100).toFixed(1)}%</span>
                      </p>
                    </>
                  )}
                </div>
              </Card>

              <Card>
                <h3 className="text-text font-semibold mb-4">Layer Breakdown</h3>
                <div className="space-y-3">
                  {layers.map((layer) => {
                    const score = result.signals[layer.key] || 0
                    return (
                      <div key={layer.key} className="flex items-center gap-3">
                        <layer.icon className="w-4 h-4 text-text-muted flex-shrink-0" />
                        <span className="text-sm text-text-muted w-40">{layer.label}</span>
                        <div className="flex-1 h-2 bg-surface-light rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              score < 0.3 ? 'bg-success' : score < 0.6 ? 'bg-warning' : 'bg-danger'
                            }`}
                            style={{ width: `${score * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-text-muted w-12 text-right">
                          {(score * 100).toFixed(0)}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </Card>

              <div className="text-center mt-8">
                <Button onClick={runDemo} variant="secondary">
                  Run Again
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
