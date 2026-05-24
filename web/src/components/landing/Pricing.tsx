import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../ui/Button'

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect for trying it out',
    features: ['1 website', '10,000 verifications/mo', '9 detection layers', 'Community support'],
    cta: 'Start Free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    desc: 'For growing businesses',
    features: ['Unlimited websites', 'Unlimited verifications', 'Real-time dashboard', 'Custom thresholds', 'Priority support', 'API access'],
    cta: 'Get Started',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large-scale deployments',
    features: ['Self-hosted option', 'Dedicated support', 'Custom detection rules', 'SLA guarantee', 'SSO / SAML', 'On-premise deployment'],
    cta: 'Contact Us',
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section className="py-24 px-6 bg-surface/50">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-text-muted text-lg">
            Start free. Scale when you're ready.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.name}
              className={`rounded-xl border p-8 ${
                tier.highlighted
                  ? 'border-accent bg-surface shadow-xl shadow-accent/5 relative'
                  : 'border-border bg-surface'
              }`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-accent text-white text-xs font-medium">
                  Most Popular
                </div>
              )}
              <h3 className="text-text font-semibold text-lg">{tier.name}</h3>
              <div className="mt-4 mb-2">
                <span className="text-4xl font-bold text-text">{tier.price}</span>
                <span className="text-text-muted text-sm">{tier.period}</span>
              </div>
              <p className="text-text-muted text-sm mb-6">{tier.desc}</p>
              <Link to="/login">
                <Button
                  variant={tier.highlighted ? 'primary' : 'secondary'}
                  className="w-full mb-6"
                >
                  {tier.cta}
                </Button>
              </Link>
              <ul className="space-y-3">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-text-muted">
                    <Check className="w-4 h-4 text-success flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
