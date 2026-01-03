// components/features/InviteMembers.tsx
'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Users, Send, Mail } from 'lucide-react'

interface InviteMembersProps {
  projectId: string
  projectTitle: string
  isUserOwnerOrAdmin: boolean
}

export function InviteMembers({ projectId, projectTitle, isUserOwnerOrAdmin }: InviteMembersProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { token } = useAuth()

  if (!isUserOwnerOrAdmin) return null

  const handleInvite = async () => {
    if (!email.trim() || !token) return

    try {
      setLoading(true)
      setError('')
      
      const response = await api.projectMembers.invite(token, projectId, {
        email: email.trim(),
        role: 'member'
      })

      if (response.success) {
        setSuccess(`Invitation sent to ${email}`)
        setEmail('')
        setTimeout(() => {
          setSuccess('')
          setIsOpen(false)
        }, 2000)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to send invitation')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="transition-all duration-200 hover:scale-105">
          <Users className="w-5 h-5 mr-2" />
          Invite Members
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Invite to {projectTitle}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              placeholder="team@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleInvite()}
            />
            <p className="text-sm text-muted-foreground mt-2">
              They'll receive an email invitation to join this project.
            </p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
              <p className="text-destructive text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
              <p className="text-green-600 text-sm">{success}</p>
            </div>
          )}

          <Button 
            onClick={handleInvite} 
            disabled={!email.trim() || loading}
            className="w-full"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Invitation
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}