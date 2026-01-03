// components/features/VoteDisplay.tsx - FIXED VERSION
'use client'

import { Button } from '@/components/ui/button'
import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { api } from '@/lib/api'

interface VoteDisplayProps {
  feature: any
  user: any
  isAuthenticated: boolean
  token: string | null
  onProjectUpdate: (project: any) => void
  showSuccess: (message: string) => void
}

export default function VoteDisplay({ 
  feature, 
  user, 
  isAuthenticated, 
  token, 
  onProjectUpdate, 
  showSuccess 
}: VoteDisplayProps) {
  const calculateVoteCounts = (feature: any) => {
    const votes = feature.votes || []
    const upvotes = votes.filter((vote: any) => vote.value === 1).length
    const downvotes = votes.filter((vote: any) => vote.value === -1).length
    return { upvotes, downvotes, netScore: upvotes - downvotes }
  }

  const { upvotes, downvotes } = calculateVoteCounts(feature)

  const handleVote = async (e: React.MouseEvent, value: number) => {
    e.preventDefault() 
    e.stopPropagation() 
    
    if (!isAuthenticated || !token) {
      showSuccess('Please sign in to vote')
      return
    }

    const currentVote = feature.userVote || 0
    let newVote = 0
    let voteChange = 0

    // Calculate new vote state
    if (value === 1) {
      newVote = currentVote === 1 ? 0 : 1
      voteChange = currentVote === 1 ? -1 : (currentVote === -1 ? 2 : 1)
    } else {
      newVote = currentVote === -1 ? 0 : -1
      voteChange = currentVote === -1 ? 1 : (currentVote === 1 ? -2 : -1)
    }

    const newVoteCount = (Number(feature.vote_count) || 0) + voteChange


    const currentVotes = feature.votes || []
    
    const updatedFeature = {
      ...feature,
      vote_count: newVoteCount,
      userVote: newVote,
      votes: newVote === 0 
        ? currentVotes.filter((v: any) => v.user_id !== user?.id)
        : [
            ...currentVotes.filter((v: any) => v.user_id !== user?.id), 
            { 
              id: `temp-${Date.now()}`, 
              value: newVote, 
              user_id: user!.id, 
              feature_id: feature.id 
            }
          ]
    }
    

    // Update BOTH features array and stages
    onProjectUpdate((prev: any) => {
      if (!prev) return prev
      
      const updateFeature = (f: any) => 
        f.id === feature.id ? updatedFeature : f

      return {
        ...prev,
        features: prev.features?.map(updateFeature) || [],
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.map(updateFeature)
        }))
      }
    })

    try {
      if (newVote === 0) {
        await api.votes.removeVote(token, feature.id)
      } else {
        await api.votes.addVote(token, feature.id, newVote)
      }
    } catch (error: any) {
      console.error('Failed to vote:', error)
      
      if (error.status === 401) {
        showSuccess('Your session has expired. Please sign in again.')
      } else {
        showSuccess('Failed to vote')
      }
      
      // Revert on error
      onProjectUpdate((prev: any) => {
        if (!prev) return prev
        
        const revertFeature = (f: any) => 
          f.id === feature.id ? feature : f

        return {
          ...prev,
          features: prev.features?.map(revertFeature) || [],
          stages: prev.stages.map((stage: any) => ({
            ...stage,
            features: stage.features.map(revertFeature)
          }))
        }
      })
    }
  }

  return (
    <div className="flex items-center space-x-1">
      <Button
        type="button" 
        variant="outline"
        size="sm"
        onClick={(e) => handleVote(e, 1)}
        disabled={!isAuthenticated}
        className={`h-8 px-2 text-sm transition-all duration-200 ${
          feature.userVote === 1 ? 'text-green-600 bg-green-50 border border-green-200' : ''
        }`}
      >
        <ThumbsUp className="w-4 h-4" />
        <span className="ml-1 font-medium">{upvotes}</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={(e) => handleVote(e, -1)}
        disabled={!isAuthenticated}
        className={`h-8 px-2 text-sm transition-all duration-200 ${
          feature.userVote === -1 ? 'text-red-600 bg-red-50 border border-red-200' : ''
        }`}
      >
        <ThumbsDown className="w-4 h-4" />
        <span className="ml-1 font-medium">{downvotes}</span>
      </Button>
    </div>
  )
}