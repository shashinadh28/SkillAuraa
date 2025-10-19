'use client'

import { useAuth } from '@/hooks/use-auth'
import { EditProfileForm } from '@/components/forms/edit-profile-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle, User, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { toast } from 'sonner'

export default function CompleteProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Redirect if user is not authenticated
    if (!loading && !user) {
      router.push('/login')
      return
    }

    // Redirect if profile is already completed
    if (user && user.profileCompleted !== false) {
      const dashboardPath = user.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student'
      router.push(dashboardPath)
      return
    }
  }, [user, loading, router])

  const handleProfileComplete = async () => {
    if (!user) return

    try {
      // Profile completion is now handled by the form itself
      toast.success('Profile completed successfully!')
      
      // Redirect to appropriate dashboard based on role
      const dashboardPath = user.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student'
      router.push(dashboardPath)
    } catch (error) {
      console.error('Error completing profile:', error)
      toast.error('Failed to complete profile. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || user.profileCompleted !== false) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Welcome Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to our E-Learning Platform!
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            Hi {user.name}! We're excited to have you join us.
          </p>
          <p className="text-gray-500">
            Please complete your profile to get the best learning experience.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <span className="ml-2 text-sm text-green-600 font-medium">Account Created</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <div className="flex items-center">
              <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                2
              </div>
              <span className="ml-2 text-sm text-blue-600 font-medium">Complete Profile</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <div className="flex items-center">
              <div className="bg-gray-300 text-gray-600 rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                3
              </div>
              <span className="ml-2 text-sm text-gray-500">Start Learning</span>
            </div>
          </div>
        </div>

        {/* Profile Form Card */}
        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-2">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
            <CardDescription>
              Help us personalize your learning experience by providing some additional information.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EditProfileForm 
              onSuccess={handleProfileComplete}
              isCompleting={true}
              showCompleteButton={true}
            />
          </CardContent>
        </Card>

        {/* Benefits Section */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center p-6">
            <div className="bg-blue-100 p-3 rounded-full w-12 h-12 mx-auto mb-4 flex items-center justify-center">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Personalized Experience</h3>
            <p className="text-sm text-gray-600">
              Get course recommendations tailored to your interests and goals.
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <div className="bg-green-100 p-3 rounded-full w-12 h-12 mx-auto mb-4 flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">Track Progress</h3>
            <p className="text-sm text-gray-600">
              Monitor your learning journey and celebrate achievements.
            </p>
          </Card>
          
          <Card className="text-center p-6">
            <div className="bg-purple-100 p-3 rounded-full w-12 h-12 mx-auto mb-4 flex items-center justify-center">
              <ArrowRight className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Connect & Learn</h3>
            <p className="text-sm text-gray-600">
              Join a community of learners and expert instructors.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}