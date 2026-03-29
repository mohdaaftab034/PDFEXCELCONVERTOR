import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FileSpreadsheet, Send, X } from 'lucide-react'
import Modal from '../ui/Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import useOutlook from '../../hooks/useOutlook'

const schema = z.object({
  recipients: z.array(z.string().email('Invalid email')).min(1, 'At least one recipient is required'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().optional()
})

const OutlookSendModal = ({ isOpen, onClose, job }) => {
  const { sendMail, isSending } = useOutlook()
  const [emailInput, setEmailInput] = useState('')

  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      recipients: [],
      subject: `Converted file: ${job?.filename || 'Document'}`,
      body: 'Please find the converted file attached.'
    }
  })

  const recipients = watch('recipients')

  const handleAddEmail = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (!emailInput.trim()) return
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (emailRegex.test(emailInput.trim())) {
        if (!recipients.includes(emailInput.trim())) {
          setValue('recipients', [...recipients, emailInput.trim()], { shouldValidate: true })
        }
        setEmailInput('')
      }
    }
  }

  const removeEmail = (emailToRemove) => {
    setValue('recipients', recipients.filter(e => e !== emailToRemove), { shouldValidate: true })
  }

  const onSubmit = (data) => {
    sendMail({ jobId: job.id, data }, {
      onSuccess: () => {
        setTimeout(() => {
          reset()
          onClose()
        }, 1500)
      }
    })
  }

  if (!job) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Send via Outlook">
      <form id="sendMailForm" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        
        {/* Recipients custom input */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-secondary">To</label>
          <div className={`min-h-[42px] p-1.5 flex flex-wrap gap-2 rounded-lg bg-background-elevated border ${errors.recipients ? 'border-accent-danger' : 'border-border-default hover:border-accent-primary'} focus-within:border-accent-primary focus-within:ring-1 focus-within:ring-accent-primary transition-colors cursor-text`} onClick={() => document.getElementById('email-input').focus()}>
            {recipients.map((email) => (
              <span key={email} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-accent-primary/10 text-accent-primary border border-accent-primary/20">
                {email}
                <button type="button" onClick={(e) => { e.stopPropagation(); removeEmail(email); }} className="hover:bg-accent-primary/20 rounded-full p-0.5 ml-1"><X className="w-3 h-3" /></button>
              </span>
            ))}
            <input
              id="email-input"
              type="email"
              placeholder={recipients.length === 0 ? "recipient@example.com (press Enter)" : ""}
              className="flex-1 bg-transparent border-none outline-none text-sm text-text-primary min-w-[150px] p-1 h-8"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              onKeyDown={handleAddEmail}
              onBlur={() => {
                if (emailInput.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
                  handleAddEmail({ key: 'Enter', preventDefault: () => {} })
                }
              }}
            />
          </div>
          {errors.recipients && <p className="text-sm text-accent-danger">{errors.recipients.message}</p>}
        </div>

        <Input
          label="Subject"
          {...register('subject')}
          error={errors.subject?.message}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-text-secondary">Message</label>
          <textarea
            {...register('body')}
            className="w-full bg-background-elevated border border-border-default rounded-lg p-3 text-sm text-text-primary focus:border-accent-primary focus:ring-1 focus:ring-accent-primary min-h-[100px] resize-y"
            placeholder="Type your message here..."
          />
        </div>

        {/* Attachment preview */}
        <div className="p-3 bg-background-primary border border-border-default rounded-lg flex items-center gap-3">
          <div className="w-10 h-10 bg-accent-success/10 rounded items-center justify-center flex text-accent-success">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate">{job.filename.replace('.pdf', '')}_converted.xlsx</p>
            <p className="text-xs text-text-muted">42 KB · Ready to attach</p>
          </div>
        </div>
      </form>
      
      <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-border-default">
        <Button variant="ghost" onClick={onClose} disabled={isSending}>Cancel</Button>
        <Button form="sendMailForm" type="submit" isLoading={isSending} icon={Send}>Send Email</Button>
      </div>
    </Modal>
  )
}

export default OutlookSendModal
