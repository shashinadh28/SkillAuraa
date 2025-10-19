'use client'

import { useAuth } from '@/hooks/use-auth'
import { EditProfileForm } from '@/components/forms/edit-profile-form'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { User, Mail, Phone, MapPin, Calendar, Globe, Briefcase, GraduationCap, Link as LinkIcon, Twitter, Github, Linkedin, Languages, Clock, Heart, Edit3, Camera, Users, TrendingUp, Sparkles, Zap, Star, Award, BookOpen } from 'lucide-react'
import { useEffect, useState } from 'react'

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const [timeoutReached, setTimeoutReached] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeoutReached(true)
    }, 10000) // 10 second timeout

    return () => clearTimeout(timer)
  }, [])

  if (loading && !timeoutReached) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-pink-400 to-violet-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-gradient-to-r from-yellow-400 to-pink-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-40 w-72 h-72 bg-gradient-to-r from-blue-400 to-indigo-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>
        </div>
        
        <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
          <div className="space-y-8">
            {/* Header Skeleton */}
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 p-8 shadow-2xl">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className="h-32 w-32 rounded-3xl bg-gradient-to-br from-pink-400 to-violet-600 animate-pulse shadow-2xl"></div>
                <div className="flex-1 space-y-4">
                  <div className="h-8 w-64 bg-white/20 rounded-2xl animate-pulse"></div>
                  <div className="h-4 w-32 bg-white/15 rounded-xl animate-pulse"></div>
                  <div className="h-4 w-48 bg-white/15 rounded-xl animate-pulse"></div>
                </div>
              </div>
            </div>
            
            {/* Content Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="space-y-6">
                <div className="h-64 w-full bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 animate-pulse shadow-xl"></div>
                <div className="h-48 w-full bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 animate-pulse shadow-xl"></div>
              </div>
              <div className="lg:col-span-2">
                <div className="h-96 w-full bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 animate-pulse shadow-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user && timeoutReached) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-900 via-purple-900 to-indigo-900 flex items-center justify-center relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-pink-400 to-violet-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-yellow-400 to-pink-600 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
        </div>
        
        <Card className="max-w-md mx-auto bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl relative z-10">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-violet-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl animate-bounce">
              <User className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-white">Authentication Required</h3>
            <p className="text-white/80 mb-6">Please log in to view your profile.</p>
            <Button className="bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-600 hover:to-violet-700 text-white border-0 shadow-lg transform hover:scale-105 transition-all duration-200">
              <Sparkles className="h-4 w-4 mr-2" />
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-gradient-to-r from-red-500 via-pink-500 to-rose-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 animate-pulse'
      case 'tutor':
        return 'bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 animate-pulse'
      case 'student':
        return 'bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 animate-pulse'
      default:
        return 'bg-gradient-to-r from-gray-500 via-slate-500 to-zinc-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Zap className="h-4 w-4 mr-1" />
      case 'tutor':
        return <BookOpen className="h-4 w-4 mr-1" />
      case 'student':
        return <Star className="h-4 w-4 mr-1" />
      default:
        return <User className="h-4 w-4 mr-1" />
    }
  }



  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl">
        <div className="space-y-6 sm:space-y-8">
          {/* Profile Header */}
          <Card className="bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-all duration-300">
            <div className="bg-[#a435f0] h-24 sm:h-32 relative">
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                <Edit3 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
            </div>
            <CardContent className="p-4 sm:p-6 -mt-12 sm:-mt-16 relative">
              <div className="flex flex-col md:flex-row items-start md:items-end gap-4 sm:gap-6">
                <div className="relative">
                  <Avatar className="h-24 w-24 sm:h-32 sm:w-32 border-4 border-white shadow-lg rounded-full hover:shadow-xl transition-all duration-300">
                    <AvatarImage src={user.profilePhoto || user.avatar || ''} alt={user.name || 'User'} className="rounded-full" />
                    <AvatarFallback className="text-lg sm:text-2xl font-bold bg-[#a435f0] text-white rounded-full">
                      {getInitials(user.name || 'User')}
                    </AvatarFallback>
                  </Avatar>
                  <Button size="sm" className="absolute -bottom-1 -right-1 rounded-full h-8 w-8 sm:h-10 sm:w-10 p-0 bg-[#a435f0] hover:bg-[#8710d8] shadow-lg hover:shadow-xl transition-all duration-300 border-2 border-white">
                    <Camera className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
                
                <div className="flex-1 space-y-3 sm:space-y-4 w-full">
                  <div className="space-y-2 sm:space-y-3">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{user.name}</h1>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                      <Badge className="bg-[#a435f0] text-white px-3 py-1 text-sm font-medium rounded-md hover:bg-[#8710d8] transition-colors">
                        {getRoleIcon(user.role || 'student')}
                        {user.role?.charAt(0).toUpperCase() + user.role?.slice(1) || 'Student'}
                      </Badge>
                      {user.email && (
                        <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                          <Mail className="h-4 w-4 mr-2" />
                          <span className="text-sm font-medium break-all">{user.email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {user.bio && (
                    <p className="text-gray-700 max-w-2xl leading-relaxed bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200 text-sm sm:text-base">{user.bio}</p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm">
                    {(user.city || user.country) && (
                      <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg px-2 sm:px-3 py-2 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                        <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-[#a435f0]" />
                        <span className="font-medium text-xs sm:text-sm">{[user.city, user.country].filter(Boolean).join(', ')}</span>
                      </div>
                    )}
                    {user.dateOfBirth && (
                      <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg px-2 sm:px-3 py-2 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                        <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-[#a435f0]" />
                        <span className="font-medium text-xs sm:text-sm">Joined {new Date(user.dateOfBirth).toLocaleDateString()}</span>
                      </div>
                    )}
                    {user.phone && (
                      <div className="flex items-center text-gray-600 bg-gray-50 rounded-lg px-2 sm:px-3 py-2 border border-gray-200 hover:bg-gray-100 transition-all duration-300">
                        <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-[#a435f0]" />
                        <span className="font-medium text-xs sm:text-sm">{user.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Profile Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4 sm:space-y-6">

              {/* Skills */}
              {user.skills && user.skills.length > 0 && (
                <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3 sm:pb-4 p-4 sm:p-6">
                    <CardTitle className="text-lg sm:text-xl font-bold flex items-center text-gray-800">
                      <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                        <Briefcase className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                      </div>
                      Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0">
                    <div className="flex flex-wrap gap-2 sm:gap-3">
                      {user.skills.map((skill, index) => (
                        <Badge key={index} className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#a435f0] text-white border-0 rounded-lg hover:bg-[#8b2fc7] transition-all duration-300 font-medium text-xs sm:text-sm">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Social Links */}
              {(user.website || user.linkedIn || user.twitter || user.github) && (
                <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3 sm:pb-4 p-4 sm:p-6">
                    <CardTitle className="text-lg sm:text-xl font-bold flex items-center text-gray-800">
                      <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                        <Globe className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                      </div>
                      Connect
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 sm:space-y-3 p-4 sm:p-6 pt-0">
                    {user.website && (
                      <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300 group">
                        <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                          <LinkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium group-hover:text-[#a435f0] transition-colors duration-300 text-sm sm:text-base">Website</span>
                      </a>
                    )}
                    {user.linkedIn && (
                      <a href={user.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300 group">
                        <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                          <Linkedin className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium group-hover:text-[#a435f0] transition-colors duration-300 text-sm sm:text-base">LinkedIn</span>
                      </a>
                    )}
                    {user.twitter && (
                      <a href={user.twitter} target="_blank" rel="noopener noreferrer" className="flex items-center p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300 group">
                        <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                          <Twitter className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium group-hover:text-[#a435f0] transition-colors duration-300 text-sm sm:text-base">Twitter</span>
                      </a>
                    )}
                    {user.github && (
                      <a href={user.github} target="_blank" rel="noopener noreferrer" className="flex items-center p-2 sm:p-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-all duration-300 group">
                        <div className="p-1.5 sm:p-2 bg-[#a435f0] rounded-lg mr-2 sm:mr-3">
                          <Github className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                        </div>
                        <span className="text-gray-700 font-medium group-hover:text-[#a435f0] transition-colors duration-300 text-sm sm:text-base">GitHub</span>
                      </a>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 sm:space-y-8">
                <TabsList className="grid w-full grid-cols-3 bg-white border border-gray-200 shadow-lg rounded-lg p-1">
                  <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-[#a435f0] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800 transition-all duration-300 font-medium py-2 sm:py-3 text-xs sm:text-sm">
                    <User className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Overview</span>
                    <span className="sm:hidden">Info</span>
                  </TabsTrigger>
                  <TabsTrigger value="edit" className="rounded-lg data-[state=active]:bg-[#a435f0] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800 transition-all duration-300 font-medium py-2 sm:py-3 text-xs sm:text-sm">
                    <Edit3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    <span className="hidden sm:inline">Edit Profile</span>
                    <span className="sm:hidden">Edit</span>
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-[#a435f0] data-[state=active]:text-white data-[state=active]:shadow-md text-gray-600 hover:text-gray-800 transition-all duration-300 font-medium py-2 sm:py-3 text-xs sm:text-sm">
                    <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Activity
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Education */}
                    {user.education && (
                      <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                            <div className="p-2 bg-[#a435f0] rounded-lg mr-3">
                              <GraduationCap className="h-5 w-5 text-white" />
                            </div>
                            Education
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-4 border border-gray-200">{user.education}</p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Experience */}
                    {user.experience && (
                      <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                            <div className="p-2 bg-[#a435f0] rounded-lg mr-3">
                              <Briefcase className="h-5 w-5 text-white" />
                            </div>
                            Experience
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-gray-700 leading-relaxed bg-gray-50 rounded-lg p-4 border border-gray-200">{user.experience}</p>
                        </CardContent>
                      </Card>
                    )}

                    {/* Interests */}
                    {user.interests && user.interests.length > 0 && (
                      <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                            <div className="p-2 bg-[#a435f0] rounded-lg mr-3">
                              <Heart className="h-5 w-5 text-white" />
                            </div>
                            Interests
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-3">
                            {user.interests.map((interest, index) => (
                              <Badge key={index} className="px-4 py-2 bg-[#a435f0] text-white border-0 rounded-lg hover:bg-[#8b2fc7] transition-all duration-300 font-medium">
                                {interest}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Additional Info */}
                    {(user.preferredLanguage || user.timezone) && (
                      <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                        <CardHeader className="pb-4">
                          <CardTitle className="text-xl font-bold flex items-center text-gray-800">
                            <div className="p-2 bg-[#a435f0] rounded-lg mr-3">
                              <Globe className="h-5 w-5 text-white" />
                            </div>
                            Preferences
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {user.preferredLanguage && (
                            <div className="flex items-center bg-gray-50 rounded-lg p-4 border border-gray-200">
                              <div className="p-2 bg-[#a435f0] rounded-lg mr-4">
                                <Languages className="h-4 w-4 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-gray-800">Language</p>
                                <p className="text-sm text-gray-600">{user.preferredLanguage}</p>
                              </div>
                            </div>
                          )}
                          {user.timezone && (
                            <div className="flex items-center bg-gray-50 rounded-lg p-4 border border-gray-200">
                              <div className="p-2 bg-[#a435f0] rounded-lg mr-4">
                                <Clock className="h-4 w-4 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-gray-800">Timezone</p>
                                <p className="text-sm text-gray-600">{user.timezone}</p>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="edit" className="space-y-8">
                  <Card className="bg-white border border-gray-200 shadow-lg rounded-lg hover:shadow-xl transition-all duration-300">
                    <CardHeader className="pb-6">
                      <CardTitle className="text-2xl font-bold text-gray-800 flex items-center">
                        <div className="p-3 bg-[#a435f0] rounded-lg mr-4">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        Edit Profile
                      </CardTitle>
                      <CardDescription className="text-gray-600 text-lg">
                        Update your personal information and preferences to keep your profile current.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <EditProfileForm />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="activity" className="space-y-8">
                  <Card className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl rounded-3xl transform hover:scale-[1.02] transition-all duration-500">
                    <CardHeader className="pb-6">
                      <CardTitle className="text-2xl font-bold text-white flex items-center">
                        <div className="p-3 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl mr-4 shadow-lg">
                          <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                        Recent Activity
                        <Zap className="h-6 w-6 ml-3 text-yellow-400 animate-pulse" />
                      </CardTitle>
                      <CardDescription className="text-white/80 text-lg">
                        Your learning journey and achievements.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
                      <div className="text-center py-12">
                        <div className="p-6 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-3xl mb-6 backdrop-blur-sm border border-white/20">
                          <Users className="h-16 w-16 text-white/60 mx-auto mb-4 animate-pulse" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No Activity Yet</h3>
                        <p className="text-white/60 text-lg">Start learning to see your activity here.</p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}