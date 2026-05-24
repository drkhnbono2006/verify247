import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check } from 'lucide-react'

const snippets = {
  HTML: `<script src="https://your-domain.com/av.js"
  data-endpoint="https://your-domain.com/api"
  data-block-action="redirect"
  data-block-url="/blocked.html">
</script>`,
  React: `// In your App.tsx or layout component
useEffect(() => {
  const script = document.createElement('script');
  script.src = 'https://your-domain.com/av.js';
  script.dataset.endpoint = 'https://your-domain.com/api';
  script.dataset.blockAction = 'redirect';
  document.head.appendChild(script);
}, []);`,
  Server: `// Protect your API routes
import { tokenGuard } from 'verify247/middleware';

app.get('/api/data', tokenGuard, (req, res) => {
  // Only verified humans reach here
  res.json({ data: 'protected' });
});`,
}

type Tab = keyof typeof snippets

export function IntegrationCode() {
  const [activeTab, setActiveTab] = useState<Tab>('HTML')
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(snippets[activeTab])
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="py-24 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
            Integrate in Seconds
          </h2>
          <p className="text-text-muted text-lg">
            One script tag is all you need. Works with any framework.
          </p>
        </motion.div>

        <motion.div
          className="rounded-xl border border-border bg-surface overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="flex items-center justify-between border-b border-border px-4">
            <div className="flex">
              {(Object.keys(snippets) as Tab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-accent text-accent'
                      : 'border-transparent text-text-muted hover:text-text'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-text-muted hover:text-text hover:bg-surface-light transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre className="p-6 overflow-x-auto text-sm">
            <code className="text-text-muted">{snippets[activeTab]}</code>
          </pre>
        </motion.div>
      </div>
    </section>
  )
}
