import { useState } from 'react'
import { Search, Filter, Trash2, Calendar } from 'lucide-react'
import useConversion from '../../hooks/useConversion'
import JobList from '../../components/conversion/JobList'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import OutlookSendModal from '../../components/outlook/OutlookSendModal'
import ErrorBoundary from '../../components/ErrorBoundary'

const HistoryPageContent = () => {
  const { jobs, isLoadingJobs, fetchNextPage, hasNextPage } = useConversion()
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showOutlookModal, setShowOutlookModal] = useState(false)
  const [jobForMail, setJobForMail] = useState(null)

  const handleSendMail = (jobData) => {
    setJobForMail(jobData)
    setShowOutlookModal(true)
  }

  // Client-side filtering
  const filteredJobs = jobs?.filter(job => {
    const matchesSearch = job.filename.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === 'All' || 
                       (typeFilter === 'Bank→Excel' && job.type === 'bank2excel') ||
                       (typeFilter === 'PDF→Word' && job.type === 'pdf2word') ||
                       (typeFilter === 'Compress PDF' && job.type === 'pdf2pdf')
    const matchesStatus = statusFilter === 'All' || 
                         (statusFilter === 'Completed' && job.status === 'completed') ||
                         (statusFilter === 'Processing' && job.status === 'processing') ||
                         (statusFilter === 'Failed' && job.status === 'failed')
    
    return matchesSearch && matchesType && matchesStatus
  }) || []

  const hasActiveFilters = searchTerm !== '' || typeFilter !== 'All' || statusFilter !== 'All'

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Filters Head */}
      <div className="bg-background-card border border-border-default rounded-xl p-4 flex flex-col md:flex-row gap-4 items-end sticky top-0 z-10 shadow-sm">
        <div className="w-full md:w-1/3">
          <Input 
            leftIcon={Search}
            placeholder="Search filenames..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="w-full md:w-auto flex-1 grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5 px-1">Type</label>
            <select 
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="w-full bg-background-elevated border border-border-default rounded-lg py-2 px-3 text-sm text-text-primary outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary"
            >
              <option>All</option>
              <option>Bank→Excel</option>
              <option>PDF→Word</option>
              <option>Compress PDF</option>
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5 px-1">Status</label>
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full bg-background-elevated border border-border-default rounded-lg py-2 px-3 text-sm text-text-primary outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary"
            >
              <option>All</option>
              <option>Completed</option>
              <option>Processing</option>
              <option>Failed</option>
            </select>
          </div>
          
          <div className="col-span-2 md:col-span-1 flex items-end justify-end h-full pt-6">
            {hasActiveFilters && (
              <button 
                onClick={() => { setSearchTerm(''); setTypeFilter('All'); setStatusFilter('All'); }}
                className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Actions (placeholder UI) */}
      <div className="flex items-center justify-between px-2">
        <p className="text-sm text-text-secondary"><strong className="text-text-primary">{filteredJobs.length}</strong> items found</p>
        <div className="flex gap-2">
          {/* A sort dropdown could go here */}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 pb-10">
        <JobList 
          jobs={filteredJobs} 
          isLoading={isLoadingJobs} 
          onSendMail={handleSendMail}
        />
        
        {hasNextPage && (
          <div className="py-8 flex justify-center">
            <Button variant="secondary" onClick={() => fetchNextPage()}>
              Load More
            </Button>
          </div>
        )}
      </div>
      
      <OutlookSendModal 
        isOpen={showOutlookModal} 
        onClose={() => setShowOutlookModal(false)}
        job={jobForMail}
      />
    </div>
  )
}

const HistoryPage = () => (
  <ErrorBoundary>
    <HistoryPageContent />
  </ErrorBoundary>
)

export default HistoryPage
