import { motion } from 'framer-motion'
import { Code2, Shield, CheckCircle2 } from 'lucide-react'

const steps = [
  {
    icon: Code2,
    title: 'Add One Script Tag',
    desc: 'Drop a single line of HTML into your page. No build step, no configuration required.',
  },
  {
    icon: Shield,
    title: '9 Layers Analyze',
    desc: 'Our engine runs fingerprinting, behavioral analysis, challenges, and more — all in under 200ms.',
  },
  {
    icon: CheckCircle2,
    title: 'Verdict Delivered',
    desc: 'Humans pass seamlessly with a JWT token. Bots get a hard 403. Zero friction for real users.',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 px-6 bg-surface/50">
      <div className="max-w-5xl mx-auto">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            How It Works
          </h2>
          <p className="text-text-muted text-lg">
            Three steps. Under a minute to integrate.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              className="text-center relative"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
            >
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-6">
                <step.icon className="w-7 h-7 text-accent" />
              </div>
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-navy border-2 border-accent flex items-center justify-center text-xs font-bold text-accent">
                {i + 1}
              </div>
              <h3 className="text-text font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-text-muted text-sm">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
