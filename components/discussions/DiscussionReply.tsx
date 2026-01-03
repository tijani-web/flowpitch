'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Reply, Heart, MessageSquare, Send, ChevronDown, ChevronRight } from 'lucide-react'

type ReplyingToType = {
  discussionId: string
  replyId?: string
  content: string
} | null

interface DiscussionReplyProps {
  reply: any
  discussion: any
  user: any
  isAuthenticated: boolean
  token: string | null
  replyingTo: ReplyingToType
  setReplyingTo: (reply: ReplyingToType | ((prev: ReplyingToType) => ReplyingToType)) => void
  onCreateReply: (discussionId: string, content: string, parentId?: string) => Promise<void>
  onLikeReply: (replyId: string) => Promise<void>
  showSuccess: (message: string) => void
  depth?: number
}

export default function DiscussionReply({
  reply,
  discussion,
  user,
  isAuthenticated,
  token,
  replyingTo,
  setReplyingTo,
  onCreateReply,
  onLikeReply,
  showSuccess,
  depth = 0
}: DiscussionReplyProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2) // Auto-expand first 2 levels
  const [localReply, setLocalReply] = useState(reply)

  const handleLikeReply = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated || !token) return

    // optimistic UI
    setLocalReply((prev: any) => ({
      ...prev,
      userHasLiked: !prev.userHasLiked,
      _count: {
        ...prev._count,
        likes: prev.userHasLiked ? (prev._count?.likes || 0) - 1 : (prev._count?.likes || 0) + 1
      }
    }))

    try {
      await onLikeReply(localReply.id)
    } catch (err) {
      // console.error('Failed to like reply:', err)
      setLocalReply(reply) // revert
    }
  }

  // create nested reply; uses onCreateReply signature (discussionId, content, parentId)
  const handleCreateNestedReply = async () => {
    if (!replyingTo?.content?.trim()) return
    try {
      await onCreateReply(discussion.id, replyingTo.content, localReply.id)
      setReplyingTo(null)
    } catch (err) {
      // console.error('Failed to create nested reply:', err)
      showSuccess('Failed to post reply')
    }
  }

  return (
    <div className="flex gap-1.5 xs:gap-2 sm:gap-3">
      {/* Avatar - Ultra small screen optimized */}
      <Avatar className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex-shrink-0">
        <AvatarImage src={localReply.author.avatar_url} />
        <AvatarFallback className="text-[9px] xs:text-[10px] sm:text-xs">
          {localReply.author.name?.charAt(0) || 'U'}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        {/* Author & Date - Ultra small screen optimized */}
        <div className="flex flex-col xs:flex-row xs:items-center gap-0.5 xs:gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
          <span className="font-medium text-[11px] xs:text-xs sm:text-sm truncate max-w-[100px] xs:max-w-[120px] sm:max-w-none">
            {localReply.author.name}
          </span>
          <span className="text-[9px] xs:text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
            {new Date(localReply.createdAt).toLocaleDateString(undefined, { 
              month: 'short', 
              day: 'numeric',
              year: new Date(localReply.createdAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
            })}
          </span>
        </div>
        
        {/* SHOW "REPLYING TO" INDICATOR - Ultra small screen optimized */}
        {localReply.parent_id && (
          <div className="text-[9px] xs:text-[10px] sm:text-xs text-blue-600 mb-0.5 flex items-center gap-0.5">
            <Reply className="w-2 h-2 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3" />
            <span className="truncate">Replying to {localReply.parent?.author?.name || 'user'}</span>
          </div>
        )}
        
        {/* Content - Ultra small screen optimized */}
        <p className="text-[11px] xs:text-xs sm:text-sm break-words mb-1.5 xs:mb-2 line-clamp-3 xs:line-clamp-none">
          {localReply.content}
        </p>

        {/* Action Buttons - Ultra small screen optimized */}
        <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 flex-wrap">
          {/* Reply Button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setReplyingTo({ discussionId: discussion.id, replyId: localReply.id, content: '' })}
            disabled={!isAuthenticated}
            className="h-5 xs:h-6 sm:h-7 px-1 xs:px-1.5 sm:px-2 text-[9px] xs:text-[10px] sm:text-xs min-w-[45px] xs:min-w-[50px] sm:min-w-[60px]"
          >
            <Reply className="w-2 h-2 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3" />
            <span className="ml-0.5 xs:ml-1">Reply</span>
          </Button>

          {/* Like Button */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLikeReply}
            disabled={!isAuthenticated}
            className={`h-5 xs:h-6 sm:h-7 px-1 xs:px-1.5 sm:px-2 text-[9px] xs:text-[10px] sm:text-xs min-w-[45px] xs:min-w-[50px] sm:min-w-[60px] ${localReply.userHasLiked ? 'text-red-600' : ''}`}
          >
            <Heart className={`w-2 h-2 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3 ${localReply.userHasLiked ? 'fill-current' : ''}`} />
            <span className="ml-0.5 xs:ml-1">{localReply._count?.likes || 0}</span>
          </Button>

          {/* Show/Hide Replies Button */}
          {localReply.replies && localReply.replies.length > 0 && (
            <Button 
              type="button" 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="h-5 xs:h-6 sm:h-7 px-1 xs:px-1.5 sm:px-2 text-[9px] xs:text-[10px] sm:text-xs min-w-[70px] xs:min-w-[80px] sm:min-w-[100px]"
            >
              {isExpanded ? 
                <ChevronDown className="w-2 h-2 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3" /> : 
                <ChevronRight className="w-2 h-2 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3" />
              }
              <span className="ml-0.5 xs:ml-1 hidden xs:inline">
                {isExpanded ? 'Hide' : 'Show'} {localReply.replies.length}
              </span>
              <span className="ml-0.5 xs:hidden">{localReply.replies.length}</span>
            </Button>
          )}
        </div>

        {/* Nested Reply Form - Ultra small screen optimized */}
        {replyingTo && replyingTo.replyId === localReply.id && (
          <div className="mt-1.5 xs:mt-2 sm:mt-3 flex gap-1.5 xs:gap-2 sm:gap-3">
            <Avatar className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6 flex-shrink-0">
              <AvatarFallback className="text-[9px] xs:text-[10px] sm:text-xs">
                {user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              {/* SHOW "REPLYING TO" IN THE TEXTAREA PLACEHOLDER */}
              <textarea
                placeholder={`Replying to ${localReply.author.name}...`}
                value={replyingTo.content}
                onChange={(e) => setReplyingTo((prev: ReplyingToType) => prev ? { ...prev, content: e.target.value } : null)}
                className="min-h-[40px] xs:min-h-[50px] sm:min-h-[60px] w-full rounded-md border border-input bg-background px-2 xs:px-2.5 sm:px-3 py-1 xs:py-1.5 sm:py-2 resize-vertical text-[11px] xs:text-xs sm:text-sm"
              />
              <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center mt-1 xs:mt-1.5 sm:mt-2 gap-1 xs:gap-1.5 sm:gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setReplyingTo(null)} 
                  className="w-full xs:w-auto text-[10px] xs:text-xs h-6 xs:h-7 sm:h-8 px-2 xs:px-3"
                >
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  onClick={handleCreateNestedReply} 
                  disabled={!replyingTo.content.trim()} 
                  size="sm" 
                  className="w-full xs:w-auto text-[10px] xs:text-xs h-6 xs:h-7 sm:h-8 px-2 xs:px-3"
                >
                  <Send className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-4 sm:h-4 mr-1 xs:mr-1.5 sm:mr-2" /> 
                  Reply
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Nested Replies - Ultra small screen optimized */}
        {isExpanded && localReply.replies && localReply.replies.length > 0 && (
          <div className={`mt-1.5 xs:mt-2 sm:mt-3 space-y-1.5 xs:space-y-2 sm:space-y-3 border-l border-muted pl-1.5 xs:pl-2 sm:pl-3 md:pl-4`}>
            {localReply.replies.map((nestedReply: any) => (
              <DiscussionReply
                key={nestedReply.id}
                reply={nestedReply}
                discussion={discussion}
                user={user}
                isAuthenticated={isAuthenticated}
                token={token}
                replyingTo={replyingTo}
                setReplyingTo={setReplyingTo}
                onCreateReply={onCreateReply}
                onLikeReply={onLikeReply}
                showSuccess={showSuccess}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}