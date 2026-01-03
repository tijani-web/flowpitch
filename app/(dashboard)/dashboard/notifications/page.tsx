'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card as CardComponent, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
const Card = CardComponent as unknown as React.FC<any>
import { Badge } from '@/components/ui/badge'
import { calculateOverallProgress, getFeatureStatusCounts } from '@/lib/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Bell,
  BellOff,
  CheckCircle2,
  Trash2,
  MessageSquare,
  Users,
  Plus,
  ThumbsUp,
  Activity,
  ArrowLeft,
  Search
} from 'lucide-react'

interface Notification {
  id: string
  type: 'new_feature' | 'status_update' | 'new_comment' | 'new_follower' | 'mention'
  message: string
  read: boolean
  reference_id?: string
  createdAt: string
  metadata?: any
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const { user, token } = useAuth()

  useEffect(() => {
    if (token && user) {
      fetchNotifications()
    }
  }, [token, user])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await api.notifications.getUserNotifications(token!, {
        limit: 50,
        unreadOnly: false
      })
      
      setNotifications(response.data?.notifications || [])
    } catch (err: any) {
      console.error('Failed to fetch notifications:', err)
      setError(err.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await api.notifications.markAsRead(token!, notificationId)
      setNotifications(prev => 
        prev.map(notif => 
          notif.id === notificationId ? { ...notif, read: true } : notif
        )
      )
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await api.notifications.markAllAsRead(token!)
      setNotifications(prev => 
        prev.map(notif => ({ ...notif, read: true }))
      )
    } catch (err) {
      console.error('Failed to mark all as read:', err)
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      await api.notifications.deleteNotification(token!, notificationId)
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId))
    } catch (err) {
      console.error('Failed to delete notification:', err)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_feature': return <Plus className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
      case 'status_update': return <Activity className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
      case 'new_comment': return <MessageSquare className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
      case 'new_follower': return <Users className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
      case 'mention': return <ThumbsUp className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
      default: return <Bell className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'new_feature': return 'text-green-500'
      case 'status_update': return 'text-blue-500'
      case 'new_comment': return 'text-yellow-500'
      case 'new_follower': return 'text-purple-500'
      case 'mention': return 'text-pink-500'
      default: return 'text-gray-500'
    }
  }

  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'new_feature': return 'New Feature'
      case 'status_update': return 'Status Update'
      case 'new_comment': return 'New Comment'
      case 'new_follower': return 'New Follower'
      case 'mention': return 'Mention'
      default: return 'Notification'
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 'unread' && notification.read) return false
    if (activeTab === 'read' && !notification.read) return false
    
    if (searchQuery) {
      return notification.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
             getNotificationTypeLabel(notification.type).toLowerCase().includes(searchQuery.toLowerCase())
    }
    
    return true
  })

  const unreadCount = notifications.filter(n => !n.read).length

  if (loading) {
    return <NotificationsSkeleton />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-3 xs:px-4 sm:px-6 py-6 xs:py-8">
          <div className="text-center">
            <div className="text-4xl xs:text-5xl sm:text-6xl mb-3 xs:mb-4">😵</div>
            <h2 className="text-lg xs:text-xl sm:text-2xl font-bold mb-1.5 xs:mb-2">Failed to load notifications</h2>
            <p className="text-xs xs:text-sm text-muted-foreground mb-3 xs:mb-4 max-w-md mx-auto px-2">{error}</p>
            <Button onClick={fetchNotifications} size="sm" className="text-xs xs:text-sm px-3 xs:px-4">Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-3 xs:px-4 sm:px-6 py-3 xs:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 xs:gap-3">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 xs:h-9 xs:w-9">
                  <ArrowLeft className="w-3.5 h-3.5 xs:w-4 xs:h-4" />
                </Button>
              </Link>
              <div className="min-w-0">
                <h1 className="text-lg xs:text-xl sm:text-2xl font-bold flex items-center gap-1.5 xs:gap-2 truncate">
                  <Bell className="w-4 h-4 xs:w-5 xs:h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                  <span className="truncate">Notifications</span>
                </h1>
                <p className="text-[10px] xs:text-xs text-muted-foreground truncate">
                  {unreadCount > 0 
                    ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`
                    : 'All caught up!'
                  }
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 xs:gap-2 sm:gap-3">
              {unreadCount > 0 && (
                <Button 
                  variant="outline" 
                  onClick={markAllAsRead}
                  className="gap-1 xs:gap-2 text-xs xs:text-sm h-8 xs:h-9 px-2 xs:px-3"
                  size="sm"
                >
                  <CheckCircle2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="hidden xs:inline">Mark All as Read</span>
                  <span className="xs:hidden">Mark All</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-3 xs:px-4 sm:px-6 py-4 xs:py-5 sm:py-8">
        <div className="max-w-4xl mx-auto">
          {/* Filter Card - Ultra small screen optimized */}
          <Card variant="outline" className="mb-4 xs:mb-5 sm:mb-6">
            <CardContent className="p-3 xs:p-4 sm:p-6">
              <div className="flex flex-col gap-3 xs:gap-4">
                {/* Tabs - Ultra small screen optimized */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid grid-cols-3 w-full h-auto">
                    <TabsTrigger value="all" className="text-xs xs:text-sm py-1.5 xs:py-2 px-2">
                      All
                    </TabsTrigger>
                    <TabsTrigger value="unread" className="text-xs xs:text-sm py-1.5 xs:py-2 px-2 relative">
                      Unread
                      {unreadCount > 0 && (
                        <Badge variant="secondary" className="ml-1 xs:ml-2 px-1 h-3.5 xs:h-4 text-[10px] xs:text-xs min-w-[16px] xs:min-w-[20px]">
                          {unreadCount}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="read" className="text-xs xs:text-sm py-1.5 xs:py-2 px-2">
                      Read
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                {/* Search Input - Ultra small screen optimized */}
                <div className="relative w-full">
                  <Search className="absolute left-2.5 xs:left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-3.5 h-3.5 xs:w-4 xs:h-4" />
                  <input
                    type="text"
                    placeholder="Search notifications..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 xs:pl-10 pr-3 xs:pr-4 py-1.5 xs:py-2 border rounded-lg text-xs xs:text-sm w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Card - Ultra small screen optimized */}
          <Card variant="outline">
            <CardHeader className="p-4 xs:p-6 pb-3 xs:pb-4">
              <CardTitle className="text-sm xs:text-base sm:text-lg">
                {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
              </CardTitle>
              <CardDescription className="text-xs xs:text-sm">
                Your recent activity and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-8 xs:py-10 sm:py-12 px-4">
                  <BellOff className="w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-3 xs:mb-4" />
                  <h3 className="text-sm xs:text-base sm:text-lg font-medium mb-1.5 xs:mb-2">No notifications found</h3>
                  <p className="text-xs xs:text-sm text-muted-foreground max-w-sm mx-auto">
                    {activeTab === 'unread' 
                      ? "You're all caught up! No unread notifications."
                      : searchQuery 
                        ? "No notifications match your search."
                        : "You don't have any notifications yet."
                    }
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {filteredNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-3 xs:p-4 ${!notification.read ? 'border-l-2 xs:border-l-4 border-l-blue-500' : ''}`}
                    >
                      <div className="flex items-start gap-2.5 xs:gap-3 sm:gap-4">
                        <div className={`p-1.5 xs:p-2 rounded-full bg-accent ${getNotificationColor(notification.type)} flex-shrink-0`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col xs:flex-row xs:items-start xs:justify-between gap-1.5 xs:gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs xs:text-sm font-medium mb-0.5 xs:mb-1 truncate">
                                {getNotificationTypeLabel(notification.type)}
                              </p>
                              <p className="text-xs xs:text-sm line-clamp-2 xs:line-clamp-3">
                                {notification.message}
                              </p>
                              <p className="text-[10px] xs:text-xs text-muted-foreground mt-1.5 xs:mt-2">
                                {new Date(notification.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-1 xs:gap-2 flex-shrink-0 self-end xs:self-start">
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => markAsRead(notification.id)}
                                  className="h-6 w-6 xs:h-7 xs:w-7 sm:h-8 sm:w-8 rounded-full"
                                  title="Mark as read"
                                >
                                  <CheckCircle2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteNotification(notification.id)}
                                className="h-6 w-6 xs:h-7 xs:w-7 sm:h-8 sm:w-8 rounded-full text-muted-foreground hover:text-destructive"
                                title="Delete notification"
                              >
                                <Trash2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons - Ultra small screen optimized */}
          {notifications.length > 0 && (
            <div className="flex flex-col xs:flex-row xs:justify-center gap-2 xs:gap-3 sm:gap-4 mt-4 xs:mt-5 sm:mt-6">
              <Button
                variant="outline"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
                className="gap-1.5 xs:gap-2 text-xs xs:text-sm h-8 xs:h-9 sm:h-10 w-full xs:w-auto"
                size="sm"
              >
                <CheckCircle2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                Mark All as Read
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  if (confirm('Are you sure you want to delete all notifications?')) {
                    notifications.forEach(notif => deleteNotification(notif.id))
                  }
                }}
                className="gap-1.5 xs:gap-2 text-xs xs:text-sm h-8 xs:h-9 sm:h-10 w-full xs:w-auto text-destructive hover:text-destructive border-destructive/20 hover:border-destructive/40"
                size="sm"
              >
                <Trash2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                Clear All
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function NotificationsSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-3 xs:px-4 sm:px-6 py-3 xs:py-4">
          <div className="flex items-center gap-2 xs:gap-3">
            <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-10 sm:h-10 bg-muted rounded-full animate-pulse" />
            <div className="space-y-1.5 xs:space-y-2 min-w-0">
              <div className="h-4 xs:h-5 bg-muted rounded w-24 xs:w-32 animate-pulse" />
              <div className="h-3 bg-muted rounded w-32 xs:w-48 animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-3 xs:px-4 sm:px-6 py-4 xs:py-5 sm:py-8">
        <div className="max-w-4xl mx-auto space-y-4 xs:space-y-5 sm:space-y-6">
          {/* Filter Skeleton */}
          <Card variant="outline" className="animate-pulse">
            <CardContent className="p-3 xs:p-4 sm:p-6">
              <div className="flex flex-col gap-3 xs:gap-4">
                <div className="grid grid-cols-3 gap-1.5 xs:gap-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-8 xs:h-10 bg-muted rounded" />
                  ))}
                </div>
                <div className="h-9 xs:h-10 bg-muted rounded w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Notifications Skeleton */}
          <Card variant="outline" className="animate-pulse">
            <CardHeader className="p-4 xs:p-6 pb-3 xs:pb-4">
              <div className="h-4 xs:h-5 sm:h-6 bg-muted rounded w-24 xs:w-32 mb-1.5 xs:mb-2" />
              <div className="h-3 xs:h-4 bg-muted rounded w-32 xs:w-48" />
            </CardHeader>
            <CardContent className="space-y-3 xs:space-y-4 p-4 xs:p-6 pt-0">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-start gap-2.5 xs:gap-3 p-3 xs:p-4">
                  <div className="w-8 h-8 xs:w-9 xs:h-9 bg-muted rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-1.5 xs:space-y-2">
                    <div className="h-3 xs:h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-full" />
                    <div className="h-2.5 bg-muted rounded w-1/2" />
                  </div>
                  <div className="w-6 h-6 xs:w-7 xs:h-7 bg-muted rounded-full flex-shrink-0" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}