// app/test/page.tsx
"use client" // Add this at the top

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { useState } from "react"

export default function TestPage() {
  const [githubStatus, setGithubStatus] = useState('loading...')
  const [uiAvatarStatus, setUiAvatarStatus] = useState('loading...')
  const [imgTagStatus, setImgTagStatus] = useState('loading...')

  return (
    <div className="min-h-screen bg-background p-8">
      <h1 className="text-3xl font-bold mb-8">Avatar Test Page</h1>
      
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">GitHub Avatar:</h2>
          <p className="text-sm text-muted-foreground mb-2">
            URL: https://avatars.githubusercontent.com/u/198667904?v=4
          </p>
          <p className="text-sm mb-2">Status: {githubStatus}</p>
          <Avatar className="w-20 h-20">
            <AvatarImage 
              src="https://avatars.githubusercontent.com/u/198667904?v=4" 
              crossOrigin="anonymous"
              onError={(e) => setGithubStatus('❌ Failed to load')}
              onLoad={(e) => setGithubStatus('✅ Loaded successfully')}
            />
            <AvatarFallback>GH</AvatarFallback>
          </Avatar>
        </div>
        
        <div>
          <h2 className="text-xl font-semibold mb-4">UI Avatars:</h2>
          <p className="text-sm text-muted-foreground mb-2">
            URL: https://ui-avatars.com/api/?name=John+Doe&background=random&size=128
          </p>
          <p className="text-sm mb-2">Status: {uiAvatarStatus}</p>
          <Avatar className="w-20 h-20">
            <AvatarImage 
              src="https://ui-avatars.com/api/?name=John+Doe&background=random&size=128" 
              crossOrigin="anonymous"
              onError={(e) => setUiAvatarStatus('❌ Failed to load')}
              onLoad={(e) => setUiAvatarStatus('✅ Loaded successfully')}
            />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
        </div>

        {/* Test with regular img tag */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Test with regular img tag:</h2>
          <p className="text-sm text-muted-foreground mb-2">
                    URL: https://ui-avatars.com/api/?name=John+Doe&background=random&size=128
                </p>
          <p className="text-sm mb-2">Status: {imgTagStatus}</p>
          <img 
            src="https://cdn.pixabay.com/photo/2025/11/05/20/57/monastery-9939590_1280.jpg" 
            alt="Test"
            className="w-20 h-20 rounded-full"
            crossOrigin="anonymous"
            onError={(e) => setImgTagStatus('❌ Failed to load')}
            onLoad={(e) => setImgTagStatus('✅ Loaded successfully')}
          />
        </div>
      </div>
    </div>
  )
}