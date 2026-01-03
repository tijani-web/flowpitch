// lib/progress.ts

export const calculateProjectProgress = (features: any[] = []) => {
  if (!features || features.length === 0) return 0
  
  const totalFeatures = features.length
  const completedFeatures = features.filter(f => f.status === 'completed').length
  
  return Math.round((completedFeatures / totalFeatures) * 100)
}

export const calculateOverallProgress = (projects: any[] = []) => {
  if (!projects || projects.length === 0) return 0
  
  let totalProgress = 0
  let validProjects = 0
  
  projects.forEach(project => {
    if (project.progress !== undefined && project.progress !== null) {
      totalProgress += project.progress
      validProjects++
    }
  })
  
  return validProjects > 0 ? Math.round(totalProgress / validProjects) : 0
}

export const getFeatureStatusCounts = (features: any[] = []) => {
  const statusCounts = {
    completed: 0,
    in_progress: 0,
    under_review: 0,
    open: 0,
    rejected: 0
  }
  
  features?.forEach(feature => {
    if (statusCounts.hasOwnProperty(feature.status)) {
      statusCounts[feature.status as keyof typeof statusCounts]++
    }
  })
  
  return statusCounts
}