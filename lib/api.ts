// lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL 

// ===== ERROR HANDLING =====
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

const handleResponse = async (response: Response) => {
  const data = await response.json()
  
  if (!response.ok) {
    // If token is invalid/expired, clear it
    if (response.status === 401) {
      localStorage.removeItem('flowpitch-token')
      localStorage.removeItem('flowpitch-user')
      // Redirect to home
      window.location.href = '/login'
    }
    throw new ApiError(response.status, data.message || 'API request failed')
  }
  
  return data
}


const getAuthHeaders = (token?: string) => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

export const api = {
  // ===== AUTHENTICATION API =====
  auth: {
    register: async (data: { name: string; email: string; password: string; username?: string }) => {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    login: async (data: { email: string; password: string }) => {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    forgotPassword: async (email: string) => {
      const response = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ email }),
      })
      return handleResponse(response)
    },

    resetPassword: async (token: string, password: string) => {
      const response = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ token, password }),
      })
      return handleResponse(response)
    },

    changePassword: async (token: string, data: { currentPassword: string; newPassword: string }) => {
      const response = await fetch(`${API_BASE}/api/auth/change-password`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    logout: async (token: string) => {
      const response = await fetch(`${API_BASE}/api/auth/logout`, {
        method: 'POST',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== OAUTH API =====
  oauth: {
    google: `${API_BASE}/api/oauth/google`,
    github: `${API_BASE}/api/oauth/github`,
  },

  // ===== USERS API =====
  users: {
    getProfile: async (token: string) => {
      const response = await fetch(`${API_BASE}/api/users/profile`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    updateProfile: async (token: string, data: any) => {
      const response = await fetch(`${API_BASE}/api/users/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    deleteAccount: async (token: string, password: string) => {
      const response = await fetch(`${API_BASE}/api/users/profile`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ password }),
      })
      return handleResponse(response)
    },

    getPublicProfile: async (userId: string) => {
      const response = await fetch(`${API_BASE}/api/users/${userId}`)
      return handleResponse(response)
    },
  },

  // ===== PROJECTS API =====
  projects: {
    create: async (token: string, data: any) => {
      const response = await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    getMyProjects: async (token: string) => {
      const response = await fetch(`${API_BASE}/api/projects/my-projects`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getProject: async (projectId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/projects/${projectId}`, {
        headers,
      })
      return handleResponse(response)
    },

    update: async (token: string, projectId: string, data: any) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    delete: async (token: string, projectId: string) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== PROJECT MEMBERS API =====
  projectMembers: {
    invite: async (token: string, projectId: string, data: { email: string; role: string }) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/invites`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    acceptInvite: async (token: string, inviteToken: string) => {
      const response = await fetch(`${API_BASE}/api/projects/invites/${inviteToken}/accept`, {
        method: 'POST',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getMembers: async (projectId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/members`, {
        headers,
      })
      return handleResponse(response)
    },

    updateRole: async (token: string, projectId: string, memberId: string, role: string) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/members/${memberId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ role }),
      })
      return handleResponse(response)
    },

    removeMember: async (token: string, projectId: string, memberId: string) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/members/${memberId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== FEATURES API =====
  features: {
    create: async (token: string, projectId: string, data: any) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/features`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    getProjectFeatures: async (projectId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/features`, {
        headers,
      })
      return handleResponse(response)
    },

    getFeature: async (featureId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/features/${featureId}`, {
        headers,
      })
      return handleResponse(response)
    },

    update: async (token: string, featureId: string, data: any) => {
      const response = await fetch(`${API_BASE}/api/features/${featureId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    delete: async (token: string, featureId: string) => {
      const response = await fetch(`${API_BASE}/api/features/${featureId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== VOTES API =====
  votes: {
    addVote: async (token: string, featureId: string, value: number) => {
      const response = await fetch(`${API_BASE}/api/features/${featureId}/vote`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ value }),
      })
      return handleResponse(response)
    },

    removeVote: async (token: string, featureId: string) => {
      const response = await fetch(`${API_BASE}/api/features/${featureId}/vote`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getUserVotes: async (token: string) => {
      const response = await fetch(`${API_BASE}/api/users/votes`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== COMMENTS API =====
  comments: {
    addComment: async (token: string, featureId: string, data: { content: string; parent_id?: string }) => {
      const response = await fetch(`${API_BASE}/api/features/${featureId}/comments`, {
        method: 'POST',
        headers: getAuthHeaders(token),
        body: JSON.stringify(data),
      })
      return handleResponse(response)
    },

    getFeatureComments: async (featureId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/features/${featureId}/comments`, {
        headers,
      })
      return handleResponse(response)
    },

    updateComment: async (token: string, commentId: string, content: string) => {
      const response = await fetch(`${API_BASE}/api/comments/${commentId}`, {
        method: 'PUT',
        headers: getAuthHeaders(token),
        body: JSON.stringify({ content }),
      })
      return handleResponse(response)
    },

    deleteComment: async (token: string, commentId: string) => {
      const response = await fetch(`${API_BASE}/api/comments/${commentId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== FOLLOWERS API =====
  followers: {
    followProject: async (token: string, projectId: string) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/follow`, {
        method: 'POST',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    unfollowProject: async (token: string, projectId: string) => {
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/follow`, {
        method: 'DELETE',
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getFollowedProjects: async (token: string) => {
      const response = await fetch(`${API_BASE}/api/users/followed-projects`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getProjectFollowers: async (projectId: string, token?: string) => {
      const headers = token ? getAuthHeaders(token) : getAuthHeaders()
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/followers`, {
        headers,
      })
      return handleResponse(response)
    },
  },

// ===== NOTIFICATIONS API =====
notifications: {
  getUserNotifications: async (token: string, params?: { limit?: number; unreadOnly?: boolean }) => {
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.unreadOnly) queryParams.append('unreadOnly', params.unreadOnly.toString())
    
    const response = await fetch(`${API_BASE}/api/notifications?${queryParams}`, {
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  markAsRead: async (token: string, notificationId: string) => {
    const response = await fetch(`${API_BASE}/api/notifications/${notificationId}/read`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  markAllAsRead: async (token: string) => {
    const response = await fetch(`${API_BASE}/api/notifications/read-all`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  deleteNotification: async (token: string, notificationId: string) => {
    const response = await fetch(`${API_BASE}/api/notifications/${notificationId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },
},
  // ===== ACTIVITY API =====
  activity: {
    getUserActivity: async (token: string, params?: { page?: number; limit?: number }) => {
      const queryParams = new URLSearchParams()
      if (params?.page) queryParams.append('page', params.page.toString())
      if (params?.limit) queryParams.append('limit', params.limit.toString())
      
      const response = await fetch(`${API_BASE}/api/users/activity?${queryParams}`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    getProjectActivity: async (token: string, projectId: string, params?: { page?: number; limit?: number }) => {
      const queryParams = new URLSearchParams()
      if (params?.page) queryParams.append('page', params.page.toString())
      if (params?.limit) queryParams.append('limit', params.limit.toString())
      
      const response = await fetch(`${API_BASE}/api/projects/${projectId}/activity?${queryParams}`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },
  },

  // ===== SEARCH API =====
  search: {
    globalSearch: async (token: string, query: string, params?: { type?: string; category?: string; status?: string; priority?: string; page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams({ q: query })
      if (params?.type) searchParams.append('type', params.type)
      if (params?.category) searchParams.append('category', params.category)
      if (params?.status) searchParams.append('status', params.status)
      if (params?.priority) searchParams.append('priority', params.priority)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())
      
      const response = await fetch(`${API_BASE}/api/search?${searchParams}`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    searchProjects: async (token: string, params?: { q?: string; category?: string; visibility?: string; sortBy?: string; sortOrder?: string; page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams()
      if (params?.q) searchParams.append('q', params.q)
      if (params?.category) searchParams.append('category', params.category)
      if (params?.visibility) searchParams.append('visibility', params.visibility)
      if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
      if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())
      
      const response = await fetch(`${API_BASE}/api/search/projects?${searchParams}`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    searchFeatures: async (token: string, params?: { q?: string; status?: string; priority?: string; tags?: string[]; projectId?: string; sortBy?: string; sortOrder?: string; page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams()
      if (params?.q) searchParams.append('q', params.q)
      if (params?.status) searchParams.append('status', params.status)
      if (params?.priority) searchParams.append('priority', params.priority)
      if (params?.tags) params.tags.forEach(tag => searchParams.append('tags', tag))
      if (params?.projectId) searchParams.append('projectId', params.projectId)
      if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
      if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)
      if (params?.page) searchParams.append('page', params.page.toString())
      if (params?.limit) searchParams.append('limit', params.limit.toString())
      
      const response = await fetch(`${API_BASE}/api/search/features?${searchParams}`, {
        headers: getAuthHeaders(token),
      })
      return handleResponse(response)
    },

    searchPublicProjects: async (params?: { 
    q?: string; 
    category?: string; 
    sortBy?: string; 
    sortOrder?: string; 
    page?: number; 
    limit?: number 
  }) => {
    const searchParams = new URLSearchParams()
    if (params?.q) searchParams.append('q', params.q)
    if (params?.category) searchParams.append('category', params.category)
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)
    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    
    const response = await fetch(`${API_BASE}/api/search/public/projects?${searchParams}`, {
      headers: getAuthHeaders(), // No token needed
    })
    return handleResponse(response)
  },
  },

// ===== DASHBOARD API =====
dashboard: {
  getUserDashboard: async (token: string) => {
    const response = await fetch(`${API_BASE}/api/dashboard/user`, {
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  getProjectDashboard: async (token: string, projectId: string) => {
    const response = await fetch(`${API_BASE}/api/dashboard/project/${projectId}`, {
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  getDashboardStats: async (token: string) => {
    const response = await fetch(`${API_BASE}/api/dashboard/stats`, {
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },
},

  // ====== STAGES API ======
stages: {
  create: async (token: string, projectId: string, data: { title: string; position: number; color?: string }) => {
    const response = await fetch(`${API_BASE}/api/projects/${projectId}/stages`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  update: async (token: string, stageId: string, data: { title?: string; position?: number; color?: string }) => {
    const response = await fetch(`${API_BASE}/api/stages/${stageId}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  delete: async (token: string, stageId: string) => {
    const response = await fetch(`${API_BASE}/api/stages/${stageId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },
},


// ===== DISCUSSIONS API =====
discussions: {
  create: async (token: string, projectId: string, data: { content: string }) => {
    const response = await fetch(`${API_BASE}/api/projects/${projectId}/discussions`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  getProjectDiscussions: async (projectId: string, token?: string) => {
    const headers = token ? getAuthHeaders(token) : getAuthHeaders()
    const response = await fetch(`${API_BASE}/api/projects/${projectId}/discussions`, {
      headers,
    })
    return handleResponse(response)
  },

  update: async (token: string, discussionId: string, data: { content: string }) => {
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  delete: async (token: string, discussionId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  like: async (token: string, discussionId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}/like`, {
      method: 'POST',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  unlike: async (token: string, discussionId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}/like`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },
},

// ===== DISCUSSION REPLIES API =====
discussionReplies: {
  create: async (token: string, discussionId: string, data: { content: string; parent_id?: string }) => {
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}/replies`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  getDiscussionReplies: async (discussionId: string, token?: string) => {
    const headers = token ? getAuthHeaders(token) : getAuthHeaders()
    const response = await fetch(`${API_BASE}/api/discussions/${discussionId}/replies`, {
      headers,
    })
    return handleResponse(response)
  },

  update: async (token: string, replyId: string, data: { content: string }) => {
    const response = await fetch(`${API_BASE}/api/discussions/replies/${replyId}`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data),
    })
    return handleResponse(response)
  },

  delete: async (token: string, replyId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/replies/${replyId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  // ADD THESE LIKE FUNCTIONS
  like: async (token: string, replyId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/replies/${replyId}/like`, {
      method: 'POST',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },

  unlike: async (token: string, replyId: string) => {
    const response = await fetch(`${API_BASE}/api/discussions/replies/${replyId}/like`, {
      method: 'DELETE',
      headers: getAuthHeaders(token),
    })
    return handleResponse(response)
  },
},

}

export { ApiError }