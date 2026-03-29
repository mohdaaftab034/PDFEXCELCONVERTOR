import { useState } from 'react'
import { FileSpreadsheet, FileText, Minimize2, ChevronDown, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'
import Button from '../ui/Button'
import Badge from '../ui/Badge'
import useOutlook from '../../hooks/useOutlook'

const options = [
  {
    id: 'bank2excel',
    title: 'Bank Statement → Excel',
    description: 'Extracts transactions, dates, amounts into a structured spreadsheet.',
    icon: FileSpreadsheet,
    color: 'text-accent-success',
    bgClasses: 'hover:border-accent-success hover:bg-accent-success/5 data-[state=selected]:border-accent-success data-[state=selected]:bg-accent-success/10',
    isPopular: true
  },
  {
    id: 'pdf2word',
    title: 'PDF → Word',
    description: 'Converts PDF text content into an editable .docx file.',
    icon: FileText,
    color: 'text-accent-primary',
    bgClasses: 'hover:border-accent-primary hover:bg-accent-primary/5 data-[state=selected]:border-accent-primary data-[state=selected]:bg-accent-primary/10'
  },
  {
    id: 'pdf2pdf',
    title: 'Compress PDF',
    description: 'Reduces file size while maintaining visual quality.',
    icon: Minimize2,
    color: 'text-accent-secondary',
    bgClasses: 'hover:border-accent-secondary hover:bg-accent-secondary/5 data-[state=selected]:border-accent-secondary data-[state=selected]:bg-accent-secondary/10'
  }
]

const ConversionOptions = ({ onConvert, isStarting }) => {
  const [selectedType, setSelectedType] = useState('bank2excel')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const { isConnected } = useOutlook()

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 space-y-6"
    >
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-text-primary">Select Conversion Type</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {options.map((opt) => {
            const isSelected = selectedType === opt.id
            return (
              <div
                key={opt.id}
                data-state={isSelected ? 'selected' : 'idle'}
                onClick={() => setSelectedType(opt.id)}
                className={clsx(
                  "relative cursor-pointer rounded-xl border p-4 transition-all duration-200 group",
                  isSelected ? "border-transparent" : "border-border-default bg-background-card",
                  opt.bgClasses
                )}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3 text-text-primary z-10">
                    <Check className={clsx("w-5 h-5", opt.color)} />
                  </div>
                )}
                <div className="flex flex-col h-full relative z-0">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={clsx("p-2 rounded-lg bg-background-elevated", opt.color)}>
                      <opt.icon className="w-5 h-5" />
                    </div>
                    {opt.isPopular && <Badge variant="success" className="text-[10px]">Popular</Badge>}
                  </div>
                  <h4 className="font-semibold text-text-primary mb-1 text-sm">{opt.title}</h4>
                  <p className="text-xs text-text-secondary leading-relaxed">{opt.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="border border-border-default rounded-xl bg-background-card overflow-hidden">
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full px-5 py-4 flex items-center justify-between text-sm font-medium text-text-primary hover:bg-background-elevated transition-colors"
        >
          Advanced Options
          <ChevronDown className={clsx("w-4 h-4 text-text-muted transition-transform duration-200", showAdvanced ? "rotate-180" : "")} />
        </button>
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-border-default"
            >
              <div className="p-5 space-y-4 bg-background-primary/50">
                {selectedType === 'bank2excel' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-text-secondary mb-2">Bank Format</label>
                      <select className="w-full bg-background-elevated border border-border-default rounded-lg py-2 px-3 text-sm text-text-primary outline-none focus:border-accent-primary">
                        <option>Auto-detect formatting</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>State Bank of India</option>
                        <option>Axis Bank</option>
                        <option>Other / Standard format</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                        <input type="checkbox" className="rounded border-border-default text-accent-primary focus:ring-accent-primary bg-background-elevated" defaultChecked />
                        Include running balance column
                      </label>
                      <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                        <input type="checkbox" className="rounded border-border-default text-accent-primary focus:ring-accent-primary bg-background-elevated" />
                        Separate sheets per month
                      </label>
                    </div>
                  </>
                )}
                {selectedType === 'pdf2word' && (
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                      <input type="checkbox" className="rounded border-border-default text-accent-primary focus:ring-accent-primary bg-background-elevated" defaultChecked />
                      Preserve strict layout and formatting
                    </label>
                    <label className="flex items-center gap-2 text-sm text-text-primary cursor-pointer">
                      <input type="checkbox" className="rounded border-border-default text-accent-primary focus:ring-accent-primary bg-background-elevated" defaultChecked />
                      Extract embedded images
                    </label>
                  </div>
                )}
                {selectedType === 'pdf2pdf' && (
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-2">Compression Level</label>
                    <input type="range" className="w-full accent-accent-primary" min="1" max="3" defaultValue="2" />
                    <div className="flex justify-between text-xs text-text-muted mt-1">
                      <span>Low (Better Quality)</span>
                      <span>High (Smaller File)</span>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button 
          className="flex-1 py-4 text-base shadow-lg shadow-accent-primary/20" 
          onClick={() => onConvert({ type: selectedType, viaOutlook: false })}
          isLoading={isStarting}
        >
          Convert Now
        </Button>
        {isConnected && (
          <Button 
            variant="secondary"
            className="flex-1 py-4 text-base px-2 border-accent-secondary"
            onClick={() => onConvert({ type: selectedType, viaOutlook: true })}
            disabled={isStarting}
          >
            Convert & Send to Outlook
          </Button>
        )}
      </div>
    </motion.div>
  )
}

export default ConversionOptions
