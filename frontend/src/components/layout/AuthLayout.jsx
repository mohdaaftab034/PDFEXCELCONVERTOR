import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileUp, FileSpreadsheet, FileText, ArrowRight } from 'lucide-react'

const AuthLayout = () => {
  const location = useLocation()

  return (
    <div className="min-h-screen flex bg-background-primary overflow-hidden">
      {/* Left Decoration Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-background-secondary border-r border-border-default overflow-hidden items-center justify-center p-12">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="relative z-10 w-full max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <svg className="w-10 h-10" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="auth-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" style={{ stopColor: '#4F6EF7', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#7C3AED', stopOpacity: 1 }} />
                </linearGradient>
              </defs>
              <rect width="100" height="100" rx="20" fill="url(#auth-grad)" />
              <text x="50" y="65" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="45" fill="white" textAnchor="middle">DF</text>
            </svg>
            <span className="text-3xl font-display font-bold text-text-primary tracking-tight">DocFlow</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-display font-medium leading-tight mb-6 text-text-primary">
            Transform your documents with precision.
          </h1>
          <p className="text-lg text-text-secondary mb-12 max-w-md">
            The intelligent converter for bank statements, contracts, and reports. Turn unstructured PDFs into perfectly organized data in seconds.
          </p>
          
          {/* Animated Cards */}
          <div className="relative mt-8 h-48">
            <motion.div 
              animate={{ y: [0, -10, 0] }} 
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute left-0 top-0 w-48 bg-background-card p-4 rounded-xl border border-border-default shadow-xl z-20"
            >
              <div className="flex items-center gap-2 mb-3 text-text-muted">
                <FileUp className="w-5 h-5 text-accent-primary" />
                <span className="text-sm">Bank_Statement.pdf</span>
              </div>
              <div className="space-y-2">
                <div className="h-2 bg-border-default rounded w-full"></div>
                <div className="h-2 bg-border-default rounded w-3/4"></div>
              </div>
            </motion.div>
            
            <motion.div className="absolute left-[130px] top-[30px] text-text-muted z-10"
              animate={{ x: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 1 }}
            >
              <ArrowRight className="w-8 h-8" />
            </motion.div>
            
            <motion.div 
              animate={{ y: [0, 10, 0] }} 
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.5 }}
              className="absolute right-10 top-10 w-48 bg-accent-success/10 p-4 rounded-xl border border-accent-success/20 shadow-xl z-20"
            >
              <div className="flex items-center gap-2 mb-3 text-accent-success">
                <FileSpreadsheet className="w-5 h-5" />
                <span className="text-sm font-medium">Extracted Data.xlsx</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="h-3 bg-accent-success/20 rounded"></div>
                <div className="h-3 bg-accent-success/20 rounded col-span-2"></div>
                <div className="h-3 bg-accent-success/20 rounded col-span-2"></div>
                <div className="h-3 bg-accent-success/20 rounded"></div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Right Form Area */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 z-10">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8 justify-center">
            <svg className="w-10 h-10" viewBox="0 0 100 100">
              <rect width="100" height="100" rx="20" fill="#4F6EF7" />
              <text x="50" y="65" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="45" fill="white" textAnchor="middle">DF</text>
            </svg>
            <span className="text-2xl font-display font-bold text-text-primary tracking-tight">DocFlow</span>
          </div>

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-background-card rounded-2xl p-8 border border-border-default shadow-2xl relative"
          >
            <Outlet />
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
