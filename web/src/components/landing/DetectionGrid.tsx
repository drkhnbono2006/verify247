import { motion } from 'framer-motion'
import {
  Fingerprint, MousePointer2, Cpu, EyeOff, Globe, Gauge,
  LayoutGrid, Radio, Lock
} from 'lucide-react'
import { Card } from '../ui/Card'

const layers = [
  { icon: Fingerprint, name: 'Browser Fingerprint', desc: 'Detects webdriver, automation globals, and headless signals' },
  { icon: MousePointer2, name: 'Behavioral Analysis', desc: 'Analyzes mouse paths, click timing, and hover patterns' },
  { icon: Cpu, name: 'Hash Challenge', desc: 'Proof-of-work that requires real JavaScript execution' },
  { icon: LayoutGrid, name: 'DOM Challenge', desc: 'Canvas rendering verification that bots cannot fake' },
  { icon: EyeOff, name: 'Honeypot Traps', desc: 'Hidden elements that only scrapers interact with' },
  { icon: Globe, name: 'Header Analysis', desc: 'Detects bot User-Agents and missing browser headers' },
  { icon: Gauge, name: 'Rate Limiting', desc: 'Identifies machine-gun request patterns and bursts' },
  { icon: Radio, name: 'WebSocket Behavior', desc: 'Server-side event validation via real-time stream' },
  { icon: Lock, name: 'TLS Fingerprint', desc: 'Identifies non-browser TLS cipher suites and versions' },
]

export function DetectionGrid() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Nine Layers of Protection
          </h2>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Each layer independently scores the request. Combined, they catch everything from simple scripts to sophisticated AI agents.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {layers.map((layer, i) => (
            <motion.div
              key={layer.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Card glow className="h-full">
                <layer.icon className="w-8 h-8 text-accent mb-4" />
                <h3 className="text-text font-semibold mb-2">{layer.name}</h3>
                <p className="text-text-muted text-sm">{layer.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
