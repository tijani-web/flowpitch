'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Heart, Reply, MessageSquare, Send, ChevronDown, ChevronRight } from 'lucide-react'
import DiscussionReply from './DiscussionReply'

type ReplyingToType = {
  discussionId: string
  replyId?: string
  content: string
} | null

interface DiscussionItemProps {
  discussion: any
  user: any
  isAuthenticated: boolean
  token: string | null
  replyingTo: ReplyingToType
  setReplyingTo: (reply: ReplyingToType | ((prev: ReplyingToType) => ReplyingToType)) => void
  expandedReplies: Set<string>
  toggleReplies: (discussionId: string) => void
  onLikeDiscussion: (discussionId: string) => Promise<void>
  onCreateReply: (discussionId: string, content: string, parentId?: string) => Promise<void>
  onLikeReply: (replyId: string) => Promise<void>
  showSuccess: (message: string) => void
}

export default function DiscussionItem({
  discussion,
  user,
  isAuthenticated,
  token,
  replyingTo,
  setReplyingTo,
  expandedReplies,
  toggleReplies,
  onLikeDiscussion,
  onCreateReply,
  onLikeReply,
  showSuccess
}: DiscussionItemProps) {
  const [localDiscussion, setLocalDiscussion] = useState(discussion)
  const isExpanded = expandedReplies.has(localDiscussion.id)

  const handleLikeDiscussion = async (e: React.MouseEvent, discussionId: string) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated || !token) return

    // optimistic UI
    setLocalDiscussion((prev: any) => ({
      ...prev,
      userHasLiked: !prev.userHasLiked,
      _count: {
        ...prev._count,
        likes: prev.userHasLiked ? (prev._count?.likes || 0) - 1 : (prev._count?.likes || 0) + 1
      }
    }))

    try {
      await onLikeDiscussion(discussionId)
    } catch (err) {
      console.error('Failed to like discussion:', err)
      setLocalDiscussion(discussion) // revert
    }
  }

  // NOTE: We now pass content explicitly
  const handleCreateReply = async (discussionId: string, parentId?: string) => {
    if (!isAuthenticated || !token) return
    const content = replyingTo?.content || ''
    if (!content.trim()) return

    try {
      await onCreateReply(discussionId, content, parentId)
      setReplyingTo(null)
    } catch (err) {
      console.error('Failed to create reply:', err)
      showSuccess('Failed to post reply')
    }
  }

  return (
    <div className="space-y-3 xs:space-y-4">
      <div className="flex gap-2 xs:gap-3 sm:gap-4">
        <Avatar className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 flex-shrink-0">
          <AvatarImage src={localDiscussion.author.avatar_url} />
          <AvatarFallback className="text-[10px] xs:text-xs sm:text-sm">
            {localDiscussion.author.name?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          {/* Author & Date - Ultra small screen optimized */}
          <div className="flex flex-col xs:flex-row xs:items-center gap-0.5 xs:gap-1.5 sm:gap-2 mb-1 xs:mb-1.5 sm:mb-2 flex-wrap">
            <span className="font-medium text-xs xs:text-sm sm:text-base truncate max-w-[120px] xs:max-w-[150px] sm:max-w-none">
              {localDiscussion.author.name}
            </span>
            <span className="text-[10px] xs:text-xs sm:text-sm text-muted-foreground whitespace-nowrap">
              {new Date(localDiscussion.createdAt).toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric',
                year: new Date(localDiscussion.createdAt).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
              })}
            </span>
          </div>
          {/* Content - Ultra small screen optimized */}
          <p className="text-xs xs:text-sm sm:text-base break-words mb-2 xs:mb-3 line-clamp-3 xs:line-clamp-none">
            {localDiscussion.content}
          </p>

          {/* Action Buttons - Ultra small screen optimized */}
          <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-4 flex-wrap">
            {/* Like Button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(e) => handleLikeDiscussion(e, localDiscussion.id)}
              disabled={!isAuthenticated}
              className={`h-6 xs:h-7 sm:h-8 px-1.5 xs:px-2 sm:px-3 text-[10px] xs:text-xs sm:text-sm ${localDiscussion.userHasLiked ? 'text-red-600' : ''}`}
            >
              <Heart className={`w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 ${localDiscussion.userHasLiked ? 'fill-current' : ''}`} />
              <span className="ml-0.5 xs:ml-1">{localDiscussion._count?.likes || 0}</span>
            </Button>

            {/* Reply Button */}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setReplyingTo({ discussionId: localDiscussion.id, content: '' })}
              disabled={!isAuthenticated}
              className="h-6 xs:h-7 sm:h-8 px-1.5 xs:px-2 sm:px-3 text-[10px] xs:text-xs sm:text-sm"
            >
              <Reply className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
              <span className="ml-0.5 xs:ml-1">Reply</span>
            </Button>

            {/* Show/Hide Replies Button */}
            {localDiscussion._count?.replies > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => toggleReplies(localDiscussion.id)}
                className="h-6 xs:h-7 sm:h-8 px-1.5 xs:px-2 sm:px-3 text-[10px] xs:text-xs sm:text-sm min-w-[90px] xs:min-w-[110px] sm:min-w-[140px]"
              >
                {isExpanded ? 
                  <ChevronDown className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" /> : 
                  <ChevronRight className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                }
                <span className="ml-0.5 xs:ml-1">
                  {isExpanded ? 'Hide' : 'Show'} {localDiscussion._count.replies} {localDiscussion._count.replies === 1 ? 'reply' : 'replies'}
                </span>
              </Button>
            )}
          </div>

          {/* Top-level reply form - Ultra small screen optimized */}
          {replyingTo && replyingTo.discussionId === localDiscussion.id && !replyingTo.replyId && (
            <div className="mt-3 xs:mt-4 flex gap-2 xs:gap-3 sm:gap-3">
              <Avatar className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex-shrink-0">
                <AvatarFallback className="text-[10px] xs:text-xs sm:text-sm">
                  {user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <textarea
                  placeholder="Write a reply..."
                  value={replyingTo.content}
                  onChange={(e) => setReplyingTo((prev: ReplyingToType) => prev ? { ...prev, content: e.target.value } : null)}
                  className="min-h-[60px] xs:min-h-[70px] sm:min-h-[80px] w-full rounded-md border border-input bg-background px-2 xs:px-2.5 sm:px-3 py-1.5 xs:py-2 sm:py-2 resize-vertical text-xs xs:text-sm sm:text-sm"
                />
                <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center mt-1.5 xs:mt-2 sm:mt-2 gap-1.5 xs:gap-2 sm:gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setReplyingTo(null)} 
                    className="w-full xs:w-auto text-xs xs:text-sm h-7 xs:h-8 sm:h-8 px-3"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="button" 
                    onClick={() => handleCreateReply(localDiscussion.id)} 
                    disabled={!replyingTo.content.trim()} 
                    size="sm" 
                    className="w-full xs:w-auto text-xs xs:text-sm h-7 xs:h-8 sm:h-8 px-3"
                  >
                    <Send className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 mr-1.5 xs:mr-2 sm:mr-2" /> 
                    Reply
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Replies list - Ultra small screen optimized */}
          {isExpanded && localDiscussion.replies && localDiscussion.replies.length > 0 && (
            <div className="mt-3 xs:mt-4 space-y-3 xs:space-y-4">
              {localDiscussion.replies.map((reply: any) => (
                <DiscussionReply
                  key={reply.id}
                  reply={reply}
                  discussion={localDiscussion}
                  user={user}
                  isAuthenticated={isAuthenticated}
                  token={token}
                  replyingTo={replyingTo}
                  setReplyingTo={setReplyingTo}
                  onCreateReply={onCreateReply}
                  onLikeReply={onLikeReply}
                  showSuccess={showSuccess}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <Separator className="mt-3 xs:mt-4" />
    </div>
  )
}