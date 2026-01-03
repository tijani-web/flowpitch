// types/discussion.ts
export interface User {
  id: string
  name: string
  username: string
  avatar_url: string
}

export interface DiscussionAuthor {
  id: string
  name: string
  username: string
  avatar_url: string
}

export interface DiscussionReply {
  id: string
  content: string
  createdAt: string
  author: DiscussionAuthor
  discussion_id: string
  parent_id?: string
  userHasLiked?: boolean
  _count?: {
    likes: number
    replies: number
  }
  replies?: DiscussionReply[]
}

export interface Discussion {
  id: string
  content: string
  createdAt: string
  author: DiscussionAuthor
  _count: {
    likes: number
    replies: number
  }
  userHasLiked?: boolean
  replies: DiscussionReply[]
}

export interface Project {
  id: string
  title: string
}