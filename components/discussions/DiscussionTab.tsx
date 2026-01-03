'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Send, MessageSquare } from 'lucide-react'
import DiscussionItem from './DiscussionItem'
import { api } from '@/lib/api'

type ReplyingToType = {
  discussionId: string
  replyId?: string
  content: string
} | null

interface DiscussionTabProps {
  project: any
  user: any
  isAuthenticated: boolean
  token: string | null
  showSuccess: (message: string) => void
}

export default function DiscussionTab({
  project,
  user,
  isAuthenticated,
  token,
  showSuccess
}: DiscussionTabProps) {
  const [projectDiscussion, setProjectDiscussion] = useState('')
  const [discussions, setDiscussions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [replyingTo, setReplyingTo] = useState<ReplyingToType>(null)
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set())

  // Fetch discussions and load replies per discussion
  const fetchDiscussions = async () => {
    try {
      setLoading(true)
      const response = await api.discussions.getProjectDiscussions(project.id, token || undefined)
      if (response.success) {
        // start with basic transformed data
        const discussionsWithEmptyReplies = response.data.map((d: any) => ({
          ...d,
          replies: [], // will fetch per-discussion
          userHasLiked: d.userHasLiked || false,
          _count: {
            ...d._count,
            replies: d._count?.replies || 0
          }
        }))
        setDiscussions(discussionsWithEmptyReplies)

        // fetch replies for each discussion (backend returns nested)
        await Promise.all(discussionsWithEmptyReplies.map(async (discussion: any) => {
          try {
            const repliesResponse = await api.discussionReplies.getDiscussionReplies(discussion.id, token || undefined)
            if (repliesResponse.success) {
              setDiscussions(prev => prev.map(d =>
                d.id === discussion.id
                  ? {
                      ...d,
                      replies: repliesResponse.data,
                      _count: { ...d._count, replies: repliesResponse.data.length }
                    }
                  : d
              ))
            }
          } catch (err) {
            // console.error(`Failed to fetch replies for discussion ${discussion.id}:`, err)
          }
        }))
      }
    } catch (error) {
      console.error('Failed to fetch discussions:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDiscussions()
  }, [project.id, token])

  // Like discussion with optimistic update
  const handleLikeDiscussion = async (discussionId: string) => {
    if (!isAuthenticated || !token) return
    const discussion = discussions.find(d => d.id === discussionId)
    if (!discussion) return

    // optimistic
    setDiscussions(prev => prev.map(d =>
      d.id === discussionId
        ? {
            ...d,
            userHasLiked: !d.userHasLiked,
            _count: {
              ...d._count,
              likes: d.userHasLiked ? (d._count?.likes || 0) - 1 : (d._count?.likes || 0) + 1
            }
          }
        : d
    ))

    try {
      if (discussion.userHasLiked) {
        await api.discussions.unlike(token, discussionId)
      } else {
        await api.discussions.like(token, discussionId)
      }
    } catch (err) {
      console.error('Failed to toggle like discussion:', err)
      // revert
      fetchDiscussions()
    }
  }

  // Helper function to add nested reply
  const addNestedReply = (replies: any[] = [], parentId: string, tempReply: any): any[] => {
    return replies.map(r => {
      if (r.id === parentId) {
        return { 
          ...r, 
          replies: [...(r.replies || []), tempReply], 
          _count: { 
            ...(r._count || {}), 
            replies: ((r._count?.replies) || 0) + 1 
          } 
        }
      }
      if (r.replies && r.replies.length) {
        return { ...r, replies: addNestedReply(r.replies, parentId, tempReply) }
      }
      return r
    })
  }

  // Helper function to remove temp reply
  const removeTempReply = (replies: any[] = [], tempId: string): any[] => {
    return replies
      .filter(r => r.id !== tempId)
      .map(r => ({ 
        ...r, 
        replies: r.replies ? removeTempReply(r.replies, tempId) : [] 
      }))
  }

  // CREATE REPLY — signature: (discussionId, content, parentId?)
  const handleCreateReply = async (
    discussionId: string,
    content: string,
    parentId?: string
  ) => {
    if (!isAuthenticated || !token || !content?.trim()) return

    // create a temp reply for instant UI
    const tempId = `temp-${Date.now()}`
    const tempReply = {
      id: tempId,
      content,
      createdAt: new Date().toISOString(),
      author: { 
        id: user?.id, 
        name: user?.name || 'User', 
        avatar_url: user?.avatar_url || null 
      },
      discussion_id: discussionId,
      parent_id: parentId ?? null,
      _count: { likes: 0, replies: 0 },
      userHasLiked: false,
      replies: []
    }

    // optimistic insert
    setDiscussions(prev => prev.map(d => {
      if (d.id !== discussionId) return d
      
      if (parentId) {
        // insert nested under correct parent (walk tree)
        return { 
          ...d, 
          replies: addNestedReply(d.replies || [], parentId, tempReply)
        }
      } else {
        // top-level reply
        return {
          ...d,
          replies: [...(d.replies || []), tempReply],
          _count: { 
            ...(d._count || {}), 
            replies: ((d._count?.replies) || 0) + 1 
          }
        }
      }
    }))

    // clear UI state
    setReplyingTo(null)

    try {
      const response = await api.discussionReplies.create(token, discussionId, {
        content,
        parent_id: parentId
      })
      
      if (response.success) {
        // re-fetch to get server canonical structure (likes, counts, nested order)
        await fetchDiscussions()
        showSuccess('Reply posted successfully!')
      }
    } catch (err) {
      console.error('Failed to create reply:', err)
      // remove temp reply and adjust counts
      setDiscussions(prev => prev.map(d => {
        if (d.id !== discussionId) return d
        
        const updatedReplies = removeTempReply(d.replies || [], tempId)
        
        return {
          ...d,
          replies: updatedReplies,
          _count: { 
            ...(d._count || {}), 
            replies: parentId ? d._count?.replies : Math.max(0, ((d._count?.replies) || 0) - 1)
          }
        }
      }))
      showSuccess('Failed to post reply')
    }
  }

  // Helper function to update nested replies for likes
  const updateNestedReplies = (replies: any[] = [], replyId: string): any[] => {
    return replies.map(r => {
      if (r.id === replyId) {
        return {
          ...r,
          userHasLiked: !r.userHasLiked,
          _count: { 
            ...r._count, 
            likes: r.userHasLiked ? (r._count?.likes || 0) - 1 : (r._count?.likes || 0) + 1 
          }
        }
      }
      if (r.replies && r.replies.length) {
        return { ...r, replies: updateNestedReplies(r.replies, replyId) }
      }
      return r
    })
  }

  // Helper function to find reply in nested structure
  const findReplyInNested = (replies: any[] = [], replyId: string): any | null => {
    for (const r of replies) {
      if (r.id === replyId) return r
      if (r.replies) {
        const found = findReplyInNested(r.replies, replyId)
        if (found) return found
      }
    }
    return null
  }

  // optimistic like nested reply (walks nested replies)
  const handleLikeReply = async (replyId: string) => {
    if (!isAuthenticated || !token) return

    setDiscussions(prev => prev.map(d => ({ 
      ...d, 
      replies: updateNestedReplies(d.replies, replyId) 
    })))

    try {
      // find which reply currently has userHasLiked true to decide API call
      let foundReply = null
      for (const d of discussions) {
        foundReply = findReplyInNested(d.replies, replyId)
        if (foundReply) break
      }
      
      if (!foundReply) return

      if (foundReply.userHasLiked) {
        await api.discussionReplies.unlike(token, replyId)
      } else {
        await api.discussionReplies.like(token, replyId)
      }
    } catch (err) {
      console.error('Failed to toggle like on reply:', err)
      fetchDiscussions()
    }
  }

  const handleCreateDiscussion = async () => {
    if (!isAuthenticated || !token || !projectDiscussion.trim()) return
    try {
      const response = await api.discussions.create(token, project.id, { content: projectDiscussion })
      if (response.success) {
        setDiscussions(prev => [{
          ...response.data,
          replies: [],
          userHasLiked: false,
          _count: { likes: response.data._count?.likes || 0, replies: 0 }
        }, ...prev])
        setProjectDiscussion('')
        showSuccess('Discussion posted successfully!')
      }
    } catch (err: any) {
      console.error('Failed to create discussion:', err)
      showSuccess(err.message || 'Failed to create discussion')
    }
  }

  const toggleReplies = (discussionId: string) => {
    const newExpanded = new Set(expandedReplies)
    newExpanded.has(discussionId) ? newExpanded.delete(discussionId) : newExpanded.add(discussionId)
    setExpandedReplies(newExpanded)
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Create Discussion Card - RESPONSIVE */}
      <Card>
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-lg sm:text-xl">Project Discussion</CardTitle>
          <CardDescription className="text-sm sm:text-base">
            Discuss ideas, ask questions, and share feedback about {project.title}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="flex gap-3 sm:gap-4">
            <Avatar className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 flex-shrink-0">
              <AvatarFallback className="text-xs sm:text-sm">
                {user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2.5 sm:space-y-3 min-w-0">
              <textarea
                placeholder="Start a discussion..."
                value={projectDiscussion}
                onChange={(e) => setProjectDiscussion(e.target.value)}
                className="min-h-[80px] sm:min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 resize-vertical text-sm sm:text-base"
              />
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <div className="text-xs sm:text-sm text-muted-foreground">
                  {isAuthenticated ? 'Share your thoughts' : 'Sign in to join the discussion'}
                </div>
                <Button 
                  type="button" 
                  onClick={handleCreateDiscussion} 
                  disabled={!isAuthenticated || !projectDiscussion.trim()}
                  className="w-full sm:w-auto text-sm sm:text-base h-9 sm:h-10 px-4"
                >
                  <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" /> 
                  Post Discussion
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Discussions List - RESPONSIVE */}
      <div className="space-y-4 sm:space-y-6">
        {loading ? (
          <Card>
            <CardContent className="p-6 sm:p-8 text-center">
              <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-2 text-xs sm:text-sm text-muted-foreground">Loading discussions...</p>
            </CardContent>
          </Card>
        ) : discussions.length > 0 ? (
          discussions.map(discussion => (
            <Card key={discussion.id}>
              <CardContent className="p-4 sm:p-6">
                <DiscussionItem
                  discussion={discussion}
                  user={user}
                  isAuthenticated={isAuthenticated}
                  token={token}
                  replyingTo={replyingTo}
                  setReplyingTo={setReplyingTo}
                  expandedReplies={expandedReplies}
                  toggleReplies={toggleReplies}
                  onLikeDiscussion={handleLikeDiscussion}
                  onCreateReply={handleCreateReply}
                  onLikeReply={handleLikeReply}
                  showSuccess={showSuccess}
                />
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="p-6 sm:p-8 text-center">
              <div className="space-y-2.5 sm:space-y-3">
                <MessageSquare className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-muted-foreground mx-auto" />
                <h3 className="text-base sm:text-lg font-semibold">No discussions yet</h3>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                  Be the first to start a discussion about this project!
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}