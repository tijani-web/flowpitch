// ===== TYPES =====
export interface User {
  id: string
  name: string
  username: string
  avatar_url: string
  email?: string
}

export interface Project {
  id: string
  title: string
  description: string
  category: string
  logo_url: string
  visibility: 'public' | 'private'
  slug: string
  progress: number
  createdAt: string
  owner: {
    id: string
    name: string
    username: string
    avatar_url: string
  }
  _count: {
    features: number
    followers: number
    members: number
  }
  features: Feature[]
  stages: RoadmapStage[]
  members: ProjectMember[]
  followers: Follower[]
}

export interface Feature {
  id: string
  title: string
  description: string
  tags: string[]
  status: string
  priority: string
  vote_count: number
  progress: number
  start_date?: string
  target_date?: string
  createdAt: string
  author: {
    id: string
    name: string
    avatar_url: string
  }
  comments: Comment[]
  votes: Vote[]
  stage?: {
    id: string
    title: string
    color: string
  }
  userVote?: number
  userCanEdit?: boolean
}

export interface Comment {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    name: string
    avatar_url: string
  }
  replies: Comment[]
  userCanEdit?: boolean
}

export interface RoadmapStage {
  id: string
  title: string
  position: number
  color: string
  features: Feature[]
  _count: {
    features: number
  }
}

export interface ProjectMember {
  id: string
  role: string
  user: {
    id: string
    name: string
    avatar_url: string
  }
}

export interface Vote {
  id: string
  value: number
  user_id: string
  feature_id: string
}

export interface Follower {
  id: string
  user_id: string
  user?: {
    id: string
    name: string
    avatar_url: string
  }
}

export interface DragItem {
  type: 'feature'
  feature: Feature
  sourceStageId: string
}

export interface Discussion {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    name: string
    avatar_url: string
  }
  _count: {
    likes: number
    replies: number
  }
  userHasLiked?: boolean
  replies?: DiscussionReply[]
}

export interface DiscussionReply {
  id: string
  content: string
  createdAt: string
  author: {
    id: string
    name: string
    avatar_url: string
  }
  discussion_id: string
  parent_id?: string
  userCanEdit?: boolean
  replies?: DiscussionReply[]
  userHasLiked?: boolean
  _count?: {
    replies: number
    likes: number
}}
