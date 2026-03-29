import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TrendingUp, FileUp, Download, HardDrive, ArrowRight, UploadCloud } from 'lucide-react'
import Card from '../../components/ui/Card'
import JobCard from '../../components/conversion/JobCard'
import useConversion from '../../hooks/useConversion'
import OutlookConnectButton from '../../components/outlook/OutlookConnectButton'
import useOutlook from '../../hooks/useOutlook'

const Sparkline = () => (
  <svg viewBox="0 0 100 30" className="w-16 h-8 -mr-1" preserveAspectRatio="none">
    <path 
      d="M0,25 C10,25 15,10 25,12 C35,14 40,28 50,22 C60,16 65,5 75,8 C85,11 90,20 100,18" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
    />
    <path 
      d="M0,25 C10,25 15,10 25,12 C35,14 40,28 50,22 C60,16 65,5 75,8 C85,11 90,20 100,18 L100,30 L0,30 Z" 
      fill="currentColor" 
      className="opacity-10" 
    />
  </svg>
)

const DashboardPage = () => {
  const { jobs, isLoadingJobs } = useConversion()
  const { isConnected } = useOutlook()
  const navigate = useNavigate()
  
  const recentJobs = jobs?.slice(0, 5) || []

  // Pre-load logic for quick widget: just drag file, we redirect logic handled elsewhere (in ConvertPage ideally)
  const handleQuickDrop = (e) => {
    e.preventDefault()
    if (e.dataTransfer.files?.length) {
      navigate('/convert', { state: { file: e.dataTransfer.files[0] } })
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Conversions', value: '1,248', icon: FileUp, trend: '+12%', color: 'text-accent-primary' },
          { label: 'This Month', value: '43', icon: TrendingUp, trend: '+4%', color: 'text-accent-success' },
          { label: 'Files Downloaded', value: '892', icon: Download, trend: '-2%', color: 'text-text-secondary' },
          { label: 'Storage Used', value: '4.2 MB', icon: HardDrive, color: 'text-accent-warning' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card hoverEffect className="p-5 flex flex-col justify-between h-full bg-gradient-to-br from-background-card to-background-primary">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg bg-background-elevated ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                {stat.trend && (
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${stat.trend.startsWith('+') ? 'bg-accent-success/10 text-accent-success' : 'bg-accent-danger/10 text-accent-danger'}`}>
                    {stat.trend}
                  </span>
                )}
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <h3 className="text-3xl font-display font-medium text-text-primary">{stat.value}</h3>
                  <p className="text-sm font-medium text-text-secondary mt-1">{stat.label}</p>
                </div>
                <div className={stat.color}>
                  <Sparkline />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Convert Widget */}
          <Card className="p-1 relative overflow-hidden bg-gradient-to-r from-accent-primary/10 to-accent-secondary/10 border-accent-primary/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-primary/20 rounded-full blur-3xl -mx-20 -my-20 pointer-events-none"></div>
            <div 
              className="bg-background-card/80 backdrop-blur rounded-xl p-6 border border-border-default/50 border-dashed m-1 flex flex-col sm:flex-row items-center justify-between gap-6"
              onDragOver={e => e.preventDefault()}
              onDrop={handleQuickDrop}
            >
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-lg font-semibold text-text-primary mb-1">Quick Convert</h3>
                <p className="text-sm text-text-secondary">Drag and drop a PDF here, or click to use the full converter.</p>
              </div>
              
              <div 
                onClick={() => navigate('/convert')}
                className="w-full sm:w-auto px-6 py-6 sm:py-8 bg-background-elevated border-2 border-dashed border-border-default rounded-xl hover:border-accent-primary flex flex-col items-center justify-center cursor-pointer transition-colors group relative overflow-hidden"
              >
                <UploadCloud className="w-6 h-6 text-text-muted group-hover:text-accent-primary transition-colors mb-2 relative z-10" />
                <span className="text-xs font-medium text-text-secondary group-hover:text-text-primary relative z-10">Select File</span>
                <div className="absolute inset-0 bg-accent-primary/[0.03] scale-0 group-hover:scale-100 transition-transform duration-300 rounded-xl origin-center"></div>
              </div>

              <Link to="/convert" className="hidden sm:flex items-center gap-1 text-sm font-medium text-accent-primary hover:text-blue-400 transition-colors shrink-0">
                Full converter <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <Link to="/convert" className="sm:hidden block text-center py-2 text-sm font-medium text-accent-primary w-full">
              Go to full converter →
            </Link>
          </Card>

          {/* Recent Conversions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-text-primary flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-accent-primary"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                Recent Conversions
              </h2>
              <Link to="/history" className="text-sm font-medium text-accent-primary hover:text-blue-400">View all →</Link>
            </div>
            
            {isLoadingJobs ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-20 bg-background-elevated animate-pulse rounded-xl" />)}
              </div>
            ) : recentJobs.length > 0 ? (
              <div className="space-y-3">
                {recentJobs.map((job) => (
                  <JobCard key={job.id} job={job} compact />
                ))}
              </div>
            ) : (
              <div className="py-10 text-center border border-dashed border-border-default rounded-xl">
                <p className="text-text-secondary text-sm">No recent conversions</p>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Outlook Integration Card */}
          <Card className="p-6 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-colors"></div>
            
            <svg className="w-8 h-8 mb-4 relative z-10" viewBox="0 0 21 21"><rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/></svg>
            
            <h3 className="font-semibold text-text-primary mb-2 relative z-10">Outlook Integration</h3>
            
            {!isConnected ? (
              <>
                <p className="text-sm text-text-secondary mb-6 relative z-10">Send converted files directly to your clients or team via your Outlook account.</p>
                <div className="relative z-10">
                  <OutlookConnectButton />
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-text-secondary mb-4 relative z-10">Your account is connected. You can quickly send files straight from your history.</p>
                <div className="p-3 bg-background-elevated rounded-lg mb-4 text-xs font-mono text-text-muted relative z-10">
                  Connected: <span className="text-accent-success">🟢 Active</span>
                </div>
                <Link to="/history" className="text-sm font-medium text-accent-primary hover:text-blue-400 flex items-center gap-1 group/btn relative z-10">
                  Send recent file
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </>
            )}
          </Card>
          
          {/* Pro Tip Card */}
          <Card className="p-5 bg-background-elevated border-l-4 border-l-accent-secondary border-y-0 border-r-0 rounded-l-none">
            <h4 className="text-xs font-bold uppercase tracking-wider text-accent-secondary mb-2">Pro Tip</h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              When converting bank statements, use the <strong className="text-text-primary">"Separate sheets per month"</strong> advanced option to organize long histories into a cleaner Excel workbook automatically.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
