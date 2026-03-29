import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0 opacity-20">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-border-subtle rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }} 
          transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-border-subtle border-dashed rounded-full"
        />
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 200, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-border-subtle rounded-full"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center relative z-10 px-4"
      >
        <div className="text-[12rem] md:text-[16rem] font-display font-black leading-none text-transparent bg-clip-text bg-gradient-to-b from-accent-primary to-accent-secondary opacity-80 mix-blend-screen mb-4">
          404
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-text-primary mb-4">Page not found</h1>
        <p className="text-lg text-text-secondary max-w-md mx-auto mb-10">
          The document or page you're looking for has been moved, deleted, or possibly never existed.
        </p>
        <Link 
          to="/dashboard" 
          className="inline-flex items-center justify-center px-8 py-4 text-base font-medium rounded-xl bg-accent-primary text-white hover:bg-blue-600 transition-colors shadow-lg shadow-accent-primary/20 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 duration-200"
        >
          <Home className="w-5 h-5 mr-2" />
          Back to Dashboard
        </Link>
      </motion.div>
    </div>
  )
}

export default NotFoundPage
