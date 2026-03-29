import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Shield, CreditCard, Palette, Globe, HardDrive, Bell, Moon, Sun, Monitor } from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import OutlookConnectButton from '../../components/outlook/OutlookConnectButton'
import useAuthStore from '../../store/authStore'
import { toast } from 'sonner'
import { clsx } from 'clsx'

const tabs = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'integrations', label: 'Integrations', icon: Globe },
  { id: 'preferences', label: 'Preferences', icon: Palette },
]

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('account')
  const { user } = useAuthStore()

  // Account Form
  const { register: accountReg, handleSubmit: handleAccount } = useForm({
    defaultValues: { name: user?.name, email: user?.email }
  })
  const onAccountSave = (data) => {
    toast.success('Account profile updated successfully')
  }

  return (
    <div className="flex flex-col md:flex-row gap-8 max-w-5xl">
      {/* Settings Navigation */}
      <div className="w-full md:w-64 flex-shrink-0 space-y-1">
        <h3 className="px-3 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Settings Menu</h3>
        {tabs.map(tab => {
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium text-sm transition-colors",
                isActive ? "bg-background-elevated text-accent-primary" : "text-text-secondary hover:bg-background-card hover:text-text-primary"
              )}
            >
              <tab.icon className={clsx("w-5 h-5", isActive ? "text-accent-primary" : "text-text-muted")} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Settings Content */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          
          {activeTab === 'account' && (
            <motion.div key="account" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              
              <Card className="p-6">
                <h4 className="text-lg font-medium text-text-primary mb-6">Profile Information</h4>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="relative group">
                    <div className="w-20 h-20 rounded-full bg-accent-primary/20 text-accent-primary flex items-center justify-center text-2xl font-bold overflow-hidden">
                      {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
                      <span className="text-xs text-white font-medium">Upload</span>
                    </div>
                  </div>
                  <div>
                    <h5 className="font-medium text-text-primary">Avatar</h5>
                    <p className="text-sm text-text-secondary">JPG, GIF or PNG. Max 1MB.</p>
                  </div>
                </div>

                <form id="account-form" onSubmit={handleAccount(onAccountSave)} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Input label="Full Name" {...accountReg('name')} />
                    <div>
                      <Input label="Email Address" {...accountReg('email')} />
                      <p className="text-xs text-text-muted mt-1.5">You'll need to verify if changing email.</p>
                    </div>
                  </div>
                  <div className="border-t border-border-default pt-5 mt-5">
                    <h5 className="text-sm font-medium text-text-primary mb-4">Change Password</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <Input label="Current" type="password" placeholder="••••••••" />
                      <Input label="New Password" type="password" placeholder="••••••••" />
                      <Input label="Confirm New" type="password" placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" form="account-form">Save Changes</Button>
                  </div>
                </form>
              </Card>

              <Card className="p-6 border-accent-danger/20">
                <h4 className="text-lg font-medium text-accent-danger mb-2">Danger Zone</h4>
                <p className="text-sm text-text-secondary mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                <Button variant="danger" size="sm">Delete Account</Button>
              </Card>
            </motion.div>
          )}

          {activeTab === 'integrations' && (
            <motion.div key="integrations" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              
              <Card className="p-6">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-8">
                  <div>
                    <h4 className="text-lg font-medium text-text-primary flex items-center gap-2">
                       Microsoft Outlook
                    </h4>
                    <p className="text-sm text-text-secondary mt-1 max-w-md">Connect your Outlook account to send converted files directly to recipients without downloading them.</p>
                  </div>
                  <div className="shrink-0 w-full sm:w-auto">
                    <OutlookConnectButton />
                  </div>
                </div>

                <div className="h-px bg-border-default w-full mb-8" />

                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between mb-8 opacity-60">
                  <div>
                    <h4 className="text-lg font-medium text-text-primary flex items-center gap-2">
                       Microsoft OneDrive
                       <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-accent-secondary/20 text-accent-secondary ml-2">Beta</span>
                    </h4>
                    <p className="text-sm text-text-secondary mt-1 max-w-md">Automatically sync converted files to your OneDrive account.</p>
                  </div>
                  <Button variant="secondary" size="sm" className="pointer-events-none">Coming Soon</Button>
                </div>

                <div className="h-px bg-border-default w-full mb-8" />
                
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between opacity-60">
                  <div>
                    <h4 className="text-lg font-medium text-text-primary flex items-center gap-2">
                       Google Drive
                    </h4>
                    <p className="text-sm text-text-secondary mt-1 max-w-md">Automatically sync converted files to your Google Drive workspace.</p>
                  </div>
                  <Button variant="ghost" size="sm" className="pointer-events-none border border-border-default">Coming Soon</Button>
                </div>

              </Card>

            </motion.div>
          )}

          {activeTab === 'preferences' && (
            <motion.div key="preferences" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              
              <Card className="p-6">
                <h4 className="text-lg font-medium text-text-primary mb-6">Appearance</h4>
                
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {[
                    { id: 'light', icon: Sun, label: 'Light' },
                    { id: 'dark', icon: Moon, label: 'Dark' },
                    { id: 'system', icon: Monitor, label: 'System' }
                  ].map(theme => (
                    <div key={theme.id} className="cursor-pointer">
                      <div className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition-colors ${theme.id === 'dark' ? 'border-accent-primary bg-accent-primary/5 text-accent-primary' : 'border-border-default bg-background-elevated hover:bg-background-card text-text-muted hover:text-text-primary'}`}>
                        <theme.icon className="w-6 h-6" />
                        <span className="text-sm font-medium">{theme.label}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <h4 className="text-lg font-medium text-text-primary mb-6 border-t border-border-default pt-6">Conversion Defaults</h4>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Default Conversion Type</label>
                    <select className="w-full sm:w-64 bg-background-elevated border border-border-default rounded-lg py-2.5 px-3 text-sm text-text-primary focus:border-accent-primary outline-none focus:ring-1 focus:ring-accent-primary">
                      <option>Bank Statement → Excel</option>
                      <option>PDF → Word</option>
                      <option>Compress PDF</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">Auto-delete files after</label>
                    <select className="w-full sm:w-64 bg-background-elevated border border-border-default rounded-lg py-2.5 px-3 text-sm text-text-primary focus:border-accent-primary outline-none focus:ring-1 focus:ring-accent-primary">
                      <option>7 days</option>
                      <option>30 days</option>
                      <option>90 days</option>
                      <option>Never (Manual delete only)</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <input id="notify" type="checkbox" className="w-4 h-4 rounded border-border-default bg-background-elevated text-accent-primary focus:ring-accent-primary" defaultChecked />
                    <label htmlFor="notify" className="ml-3 text-sm text-text-primary user-select-none">Play sound and show desktop notification when long processing completes</label>
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <Button onClick={() => toast.success('Preferences saved')}>Save Preferences</Button>
                </div>
              </Card>

            </motion.div>
          )}
          
        </AnimatePresence>
      </div>
    </div>
  )
}

export default SettingsPage
