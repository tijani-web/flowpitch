// app/projects/create/page.tsx - IMPROVED WITH VALIDATION UI
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Plus, Upload, X, Rocket, Globe, Lock, Sparkles, GripVertical, CheckCircle, AlertCircle } from 'lucide-react'
import Link from 'next/link'

// DnD Kit imports
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const categories = [
  'AI & Machine Learning',
  'SaaS & Productivity', 
  'Fintech & Payments',
  'Healthcare & BioTech',
  'E-commerce & Retail',
  'Developer Tools',
  'Education & EdTech',
  'Gaming & Entertainment',
  'Social Media & Networking',
  'Marketing & Analytics',
  'Design & Creative Tools',
  'Other'
]

const initialStages = [
  { id: '1', title: 'Backlog', position: 1, color: 'bg-gray-500' },
  { id: '2', title: 'In Progress', position: 2, color: 'bg-yellow-500' },
  { id: '3', title: 'Completed', position: 3, color: 'bg-green-500' }
]

// Validation Requirements Component
function ValidationRequirements({ formData, customStages }: { formData: any, customStages: any[] }) {
  const requirements = [
    {
      id: 'title',
      label: 'Project Title',
      met: formData.title.trim().length > 0,
      description: 'Give your project a clear, descriptive name'
    },
    {
      id: 'category',
      label: 'Category',
      met: formData.category.length > 0,
      description: 'Choose a category that best fits your project'
    },
    {
      id: 'stages',
      label: 'Roadmap Stages',
      met: customStages.length >= 1 && customStages.every(stage => stage.title.trim().length > 0),
      description: 'Set up at least one stage with valid names'
    }
  ]

  const metCount = requirements.filter(req => req.met).length
  const totalCount = requirements.length

  return (
    <Card className="sticky top-24">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <span>Project Requirements</span>
          <Badge variant={metCount === totalCount ? "default" : "secondary"}>
            {metCount}/{totalCount}
          </Badge>
        </CardTitle>
        <CardDescription>
          Complete all requirements to create your project
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {requirements.map((requirement) => (
          <div key={requirement.id} className="flex items-start gap-3">
            {requirement.met ? (
              <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium ${requirement.met ? 'text-foreground' : 'text-muted-foreground'}`}>
                {requirement.label}
              </p>
              <p className="text-xs text-muted-foreground">
                {requirement.description}
              </p>
            </div>
          </div>
        ))}
        
        {metCount === totalCount && (
          <Alert className="mt-4 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700 text-sm">
              All requirements met! You can now create your project.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

// Sortable Stage Component
function SortableStage({ stage, index, onUpdate, onRemove, canRemove }: {
  stage: any
  index: number
  onUpdate: (index: number, field: string, value: string) => void
  onRemove: (index: number) => void
  canRemove: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stage.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 p-4 border rounded-lg bg-card/50 group hover:border-primary/30 transition-all duration-200"
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-accent rounded"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-sm">Stage Name</Label>
          <Input
            value={stage.title}
            onChange={(e) => onUpdate(index, 'title', e.target.value)}
            placeholder="e.g., Backlog, In Progress, Completed"
            className={stage.title.trim().length === 0 ? 'border-amber-500' : ''}
          />
          {stage.title.trim().length === 0 && (
            <p className="text-xs text-amber-600 mt-1">Stage name is required</p>
          )}
        </div>
        <div>
          <Label className="text-sm">Color</Label>
          <Select value={stage.color} onValueChange={(value) => onUpdate(index, 'color', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bg-gray-500">Gray</SelectItem>
              <SelectItem value="bg-blue-500">Blue</SelectItem>
              <SelectItem value="bg-green-500">Green</SelectItem>
              <SelectItem value="bg-yellow-500">Yellow</SelectItem>
              <SelectItem value="bg-red-500">Red</SelectItem>
              <SelectItem value="bg-purple-500">Purple</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}

export default function CreateProjectPage() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    visibility: 'public' as 'public' | 'private',
    logo_url: '',
    progress: 0
  })
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [logoPreview, setLogoPreview] = useState('')
  const [customStages, setCustomStages] = useState(initialStages)
  const [touched, setTouched] = useState({
    title: false,
    category: false
  })
  
  const { user, token } = useAuth()
  const router = useRouter()

  // Check if form is valid
  const isFormValid = formData.title.trim().length > 0 && 
                     formData.category.length > 0 && 
                     customStages.length >= 1 && 
                     customStages.every(stage => stage.title.trim().length > 0)

  // DnD Sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      setCustomStages((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over?.id)

        const newItems = arrayMove(items, oldIndex, newIndex)
        
        // Update positions
        return newItems.map((item, index) => ({
          ...item,
          position: index + 1
        }))
      })
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Mark field as touched
    if (field === 'title' || field === 'category') {
      setTouched(prev => ({ ...prev, [field]: true }))
    }
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const objectUrl = URL.createObjectURL(file)
      setLogoPreview(objectUrl)
      setFormData(prev => ({ ...prev, logo_url: objectUrl }))
    }
  }

  const removeLogo = () => {
    setLogoPreview('')
    setFormData(prev => ({ ...prev, logo_url: '' }))
  }

  const updateStage = (index: number, field: string, value: string) => {
    setCustomStages(prev => prev.map((stage, i) => 
      i === index ? { ...stage, [field]: value } : stage
    ))
  }

  const addStage = () => {
    const newStage = {
      id: `stage-${Date.now()}`,
      title: `Stage ${customStages.length + 1}`,
      position: customStages.length + 1,
      color: 'bg-blue-500'
    }
    setCustomStages(prev => [...prev, newStage])
  }

  const removeStage = (index: number) => {
    if (customStages.length > 1) {
      setCustomStages(prev => prev.filter((_, i) => i !== index))
    }
  }

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  
  if (!isFormValid) {
    setError('Please complete all required fields')
    setTouched({ title: true, category: true })
    return
  }

  try {
    setLoading(true)
    setError('')

    // Prepare the project data WITH custom stages
    const projectData = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      visibility: formData.visibility,
      logo_url: formData.logo_url,
      progress: formData.progress,
      // ADD THIS: Send custom stages to backend
      stages: customStages.map(stage => ({
        title: stage.title,
        position: stage.position,
        color: stage.color
      }))
    }

    // console.log('📦 Sending project data with stages:', projectData) // Debug log

    const response = await api.projects.create(token!, projectData)

    if (response.data?.id) {
      router.push(`/projects/${response.data.id}`)
    } else {
      router.push('/dashboard')
    }

  } catch (err: any) {
    console.error('Failed to create project:', err)
    setError(err.message || 'Failed to create project. Please try again.')
  } finally {
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" className="rounded-full">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Rocket className="w-6 h-6 text-primary" />
                  Create New Project
                </h1>
                <p className="text-muted-foreground">
                  Set up your roadmap and share your vision with the community
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                New Project
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Form Content */}
          <div className="lg:col-span-3 space-y-8">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Information Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                      <span className="text-primary text-sm font-bold">1</span>
                    </div>
                    Basic Information
                  </CardTitle>
                  <CardDescription>
                    Tell us about your project and what you're building
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Project Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-base flex items-center gap-2">
                      Project Title *
                      {touched.title && formData.title.trim().length === 0 && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                    </Label>
                    <Input
                      id="title"
                      placeholder="e.g., AI-Powered Task Manager, Social Media Analytics Platform"
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      onBlur={() => setTouched(prev => ({ ...prev, title: true }))}
                      className={`text-lg py-3 ${touched.title && formData.title.trim().length === 0 ? 'border-destructive' : ''}`}
                      required
                    />
                    {touched.title && formData.title.trim().length === 0 ? (
                      <p className="text-sm text-destructive">
                        Project title is required
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Choose a clear, descriptive name for your project
                      </p>
                    )}
                  </div>

                  {/* Project Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-base">
                      Project Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what your project does, the problem it solves, and your vision..."
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={4}
                      className="resize-none"
                    />
                    <p className="text-sm text-muted-foreground">
                      This will help others understand your project's purpose and goals
                    </p>
                  </div>

                  {/* Category Selection */}
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-base flex items-center gap-2">
                      Category *
                      {touched.category && formData.category.length === 0 && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                    </Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => handleInputChange('category', value)}
                    >
                      <SelectTrigger className={touched.category && formData.category.length === 0 ? 'border-destructive' : ''}>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {touched.category && formData.category.length === 0 && (
                      <p className="text-sm text-destructive">
                        Please select a category
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Logo & Branding Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                      <span className="text-primary text-sm font-bold">2</span>
                    </div>
                    Logo & Branding
                  </CardTitle>
                  <CardDescription>
                    Add a logo to make your project stand out (optional)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row gap-6 items-start">
                    {/* Logo Preview */}
                    <div className="flex-shrink-0">
                      <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-dashed border-muted-foreground/20">
                        {logoPreview ? (
                          <div className="relative w-full h-full">
                            <img 
                              src={logoPreview} 
                              alt="Project logo preview" 
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={removeLogo}
                              className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-xs"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <Upload className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Upload Controls */}
                    <div className="flex-1 space-y-4">
                      <div>
                        <Label htmlFor="logo" className="text-base mb-2 block">
                          Project Logo
                        </Label>
                        <Input
                          id="logo"
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="cursor-pointer"
                        />
                        <p className="text-sm text-muted-foreground mt-2">
                          Recommended: Square image, 512x512 pixels, PNG or JPG
                        </p>
                      </div>

                      {!logoPreview && (
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <p className="text-sm text-muted-foreground">
                            No logo uploaded. We'll generate a beautiful default based on your project name.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Visibility Settings Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                      <span className="text-primary text-sm font-bold">3</span>
                    </div>
                    Visibility Settings
                  </CardTitle>
                  <CardDescription>
                    Choose who can see and interact with your project
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RadioGroup 
                    value={formData.visibility} 
                    onValueChange={(value: 'public' | 'private') => handleInputChange('visibility', value)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {/* Public Option */}
                    <div>
                      <RadioGroupItem value="public" id="public" className="sr-only" />
                      <Label 
                        htmlFor="public" 
                        className={`flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                          formData.visibility === 'public' 
                            ? 'border-primary bg-primary/10 shadow-md scale-[1.02]' 
                            : 'border-muted hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Globe className={`w-5 h-5 ${
                            formData.visibility === 'public' ? 'text-primary' : 'text-green-500'
                          }`} />
                          <span className="font-semibold">Public</span>
                        </div>
                        <p className="text-sm text-muted-foreground text-left">
                          Anyone can discover, view, and suggest features. Great for community engagement and feedback.
                        </p>
                      </Label>
                    </div>

                    {/* Private Option */}
                    <div>
                      <RadioGroupItem value="private" id="private" className="sr-only" />
                      <Label 
                        htmlFor="private" 
                        className={`flex flex-col p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                          formData.visibility === 'private' 
                            ? 'border-primary bg-primary/10 shadow-md scale-[1.02]' 
                            : 'border-muted hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Lock className={`w-5 h-5 ${
                            formData.visibility === 'private' ? 'text-primary' : 'text-orange-500'
                          }`} />
                          <span className="font-semibold">Private</span>
                        </div>
                        <p className="text-sm text-muted-foreground text-left">
                          Only you and invited members can access. Perfect for internal projects or early stages.
                        </p>
                      </Label>
                    </div>
                  </RadioGroup>

                  {/* Visibility Help Text */}
                  <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-sm text-blue-300">
                      <strong>Recommendation:</strong> Start with Public to build community and get valuable feedback from users.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Roadmap Stages Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary/10 rounded flex items-center justify-center">
                      <span className="text-primary text-sm font-bold">4</span>
                    </div>
                    Roadmap Stages *
                  </CardTitle>
                  <CardDescription>
                    Set up the workflow stages for your project features. Drag to reorder.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      onDragEnd={handleDragEnd}
                    >
                      <SortableContext items={customStages} strategy={verticalListSortingStrategy}>
                        {customStages.map((stage, index) => (
                          <SortableStage
                            key={stage.id}
                            stage={stage}
                            index={index}
                            onUpdate={updateStage}
                            onRemove={removeStage}
                            canRemove={customStages.length > 1}
                          />
                        ))}
                      </SortableContext>
                    </DndContext>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={addStage}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Another Stage
                    </Button>

                    {customStages.some(stage => stage.title.trim().length === 0) && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          All stage names must be filled out
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        <strong>Tip:</strong> Drag stages to reorder them. The first stage will be the default for new features.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-between pt-6 border-t">
                <Link href="/dashboard">
                  <Button type="button" variant="outline" className="w-full sm:w-auto">
                    Cancel
                  </Button>
                </Link>
                
                <div className="flex gap-4">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => {
                      // Save as draft functionality
                      console.log('Save as draft clicked')
                    }}
                  >
                    Save Draft
                  </Button>
                  
                  <Button 
                    type="submit" 
                    disabled={loading || !isFormValid}
                    className="bg-primary hover:bg-primary/90 px-8"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                        Creating Project...
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4 mr-2" />
                        Create Project
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* Validation Sidebar */}
          <div className="lg:col-span-1">
            <ValidationRequirements formData={formData} customStages={customStages} />
          </div>
        </div>
      </div>
    </div>
  )
}