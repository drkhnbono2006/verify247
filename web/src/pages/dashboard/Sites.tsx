import { useState } from 'react'
import { motion } from 'framer-motion'
import { Globe, Copy, Check, Plus } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Input } from '../../components/ui/Input'
import { useSites } from '../../hooks/useApi'
import { api } from '../../lib/api'
import { useQueryClient } from '@tanstack/react-query'

export default function Sites() {
  const { data: sites, isLoading } = useSites()
  const [showAdd, setShowAdd] = useState(false)
  const [domain, setDomain] = useState('')
  const [name, setName] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.post('/api/dash/sites', { domain, name })
    queryClient.invalidateQueries({ queryKey: ['dash', 'sites'] })
    setShowAdd(false)
    setDomain('')
    setName('')
  }

  const copyScript = (apiKey: string) => {
    const script = `<script src="${window.location.origin}/av.js" data-key="${apiKey}" data-endpoint="${window.location.origin}/api"></script>`
    navigator.clipboard.writeText(script)
    setCopiedId(apiKey)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-text">Sites</h1>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Site
        </Button>
      </div>

      {showAdd && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="mb-6">
            <form onSubmit={handleAdd} className="flex items-end gap-4">
              <div className="flex-1">
                <Input
                  label="Domain"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1">
                <Input
                  label="Name (optional)"
                  placeholder="My Website"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <Button type="submit">Add</Button>
              <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            </form>
          </Card>
        </motion.div>
      )}

      {isLoading ? (
        <div className="text-text-muted text-center py-12">Loading...</div>
      ) : !sites?.length ? (
        <Card className="text-center py-12">
          <Globe className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted">No sites registered yet.</p>
          <p className="text-text-muted text-sm mt-1">Add your first site to get started.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {sites.map((site, i) => (
            <motion.div
              key={site.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <div className="text-text font-medium">{site.name || site.domain}</div>
                    <div className="text-text-muted text-sm">{site.domain}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="success">Active</Badge>
                  <div className="text-xs text-text-muted font-mono bg-surface-light px-2 py-1 rounded">
                    {site.apiKey.slice(0, 12)}...
                  </div>
                  <button
                    onClick={() => copyScript(site.apiKey)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-xs text-text-muted hover:text-text hover:bg-surface-light transition-colors"
                  >
                    {copiedId === site.apiKey ? (
                      <><Check className="w-3.5 h-3.5 text-success" /> Copied</>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /> Copy Script</>
                    )}
                  </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
