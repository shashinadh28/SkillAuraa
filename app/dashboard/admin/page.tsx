"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { 
  Users, 
  GraduationCap, 
  BookOpen,
  DollarSign,
  UserCog,
  BarChart2,
  CheckSquare,
  Bell,
  User,
  Shield,
  TrendingUp,
  Award,
  Activity,
  AlertTriangle,
  Settings,
  Eye,
  Crown,
  Target,
  Globe,
  Zap,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTutors: 0,
    totalCourses: 0,
    totalRevenue: 0,
    pendingApprovals: 0,
    activeUsers: 0,
    courseCompletionRate: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, fetch actual stats from your backend
    const fetchStats = async () => {
      try {
        // Mock data - replace with actual API calls
        setStats({
          totalUsers: 1250,
          totalStudents: 1200,
          totalTutors: 50,
          totalCourses: 75,
          totalRevenue: 25000,
          pendingApprovals: 12,
          activeUsers: 850,
          courseCompletionRate: 68,
        });
      } catch (error) {
        console.error('Error fetching admin stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchStats();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30">
      <div className="p-3 sm:p-6 space-y-6 sm:space-y-8">
        {/* Header Section */}
        <motion.div 
          className="bg-gradient-to-r from-indigo-500/10 via-purple-50 to-pink-50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-indigo-200/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-4 border-white shadow-lg">
                <AvatarImage src={user?.avatar || `https://avatar.vercel.sh/${user?.name}`} />
                <AvatarFallback className="text-lg sm:text-xl font-bold bg-indigo-100 text-indigo-700">
                  {user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2 flex items-center">
                  <Crown className="w-6 h-6 sm:w-8 sm:h-8 mr-2 sm:mr-3 text-indigo-600" />
                  Admin Dashboard
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground flex items-center">
                  <Shield className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-indigo-600" />
                  Manage platform users, courses, and settings
                </p>
              </div>
            </div>
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3">
              <Button size="lg" asChild className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700">
                <Link href="/dashboard/admin/settings">
                  <Settings className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> 
                  <span className="hidden sm:inline">Platform </span>Settings
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                <BarChart2 className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Analytics
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Alert Section */}
        {stats.pendingApprovals > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="p-3 sm:p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-orange-900 text-sm sm:text-base">
                        {stats.pendingApprovals} items require your attention
                      </p>
                      <p className="text-xs sm:text-sm text-orange-700">
                        Tutor applications and course approvals pending
                      </p>
                    </div>
                  </div>
                  <Button size="sm" asChild className="w-full sm:w-auto">
                    <Link href="/dashboard/admin/approvals">
                      Review Now
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Enhanced Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <StatsCard
            title="Total Users"
            value={stats.totalUsers}
            description="Registered accounts"
            icon={<Users className="h-6 w-6" />}
            color="blue"
            trend="+15%"
            metric="vs last month"
          />
          <StatsCard
            title="Active Users"
            value={stats.activeUsers}
            description="Active this month"
            icon={<Activity className="h-6 w-6" />}
            color="green"
            trend="+8%"
            metric="engagement up"
          />
          <StatsCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            description="Platform earnings"
            icon={<DollarSign className="h-6 w-6" />}
            color="yellow"
            trend="+22%"
            metric="revenue growth"
          />
          <StatsCard
            title="Completion Rate"
            value={`${stats.courseCompletionRate}%`}
            description="Course completion"
            icon={<Award className="h-6 w-6" />}
            color="purple"
            trend="+5%"
            metric="improved learning"
          />
        </motion.div>

        {/* Platform Overview */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
                <Badge className="bg-blue-600 text-white text-xs sm:text-sm">Active</Badge>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-blue-900 mb-1">{stats.totalStudents}</h3>
              <p className="text-blue-700 text-xs sm:text-sm mb-3">Students Learning</p>
              <Progress value={85} className="h-2 bg-blue-200" />
              <p className="text-xs text-blue-600 mt-2">85% engagement rate</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <UserCog className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600" />
                <Badge className="bg-purple-600 text-white text-xs sm:text-sm">Teaching</Badge>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-purple-900 mb-1">{stats.totalTutors}</h3>
              <p className="text-purple-700 text-xs sm:text-sm mb-3">Expert Tutors</p>
              <Progress value={92} className="h-2 bg-purple-200" />
              <p className="text-xs text-purple-600 mt-2">92% approval rate</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                <Badge className="bg-green-600 text-white text-xs sm:text-sm">Live</Badge>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-green-900 mb-1">{stats.totalCourses}</h3>
              <p className="text-green-700 text-xs sm:text-sm mb-3">Published Courses</p>
              <Progress value={78} className="h-2 bg-green-200" />
              <p className="text-xs text-green-600 mt-2">78% quality score</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Administrative Tools */}
        <motion.div 
          className="space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center">
              <Target className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-indigo-600" />
              Administrative Tools
            </h2>
            <Button variant="ghost" size="sm" className="text-indigo-600 self-start sm:self-auto">
              <Eye className="w-4 h-4 mr-2" />
              View All
            </Button>
          </div>

          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <QuickActionCard
              title="Manage Tutors"
              description="Approve new tutors and manage existing ones"
              icon={<UserCog className="h-6 w-6" />}
              href="/dashboard/admin/tutors"
              color="blue"
              priority="high"
            />
            <QuickActionCard
              title="Course Approval"
              description="Review and approve courses before they go live"
              icon={<CheckSquare className="h-6 w-6" />}
              href="/dashboard/admin/courses/approval"
              color="green"
              priority="high"
              badge={stats.pendingApprovals.toString()}
            />
            <QuickActionCard
              title="Course Management"
              description="View, manage, and directly delete courses"
              icon={<BookOpen className="h-6 w-6" />}
              href="/dashboard/admin/courses"
              color="blue"
              priority="high"
            />
            <QuickActionCard
              title="User Management"
              description="Manage all users, reset passwords, and check activity"
              icon={<User className="h-6 w-6" />}
              href="/dashboard/admin/users"
              color="purple"
              priority="medium"
            />
            <QuickActionCard
              title="Analytics & Reports"
              description="Monitor platform performance and generate reports"
              icon={<BarChart2 className="h-6 w-6" />}
              href="/dashboard/admin/analytics"
              color="yellow"
              priority="medium"
            />
            <QuickActionCard
              title="Announcements"
              description="Send platform-wide or targeted notifications"
              icon={<Bell className="h-6 w-6" />}
              href="/dashboard/admin/announcements"
              color="orange"
              priority="low"
            />
            <QuickActionCard
              title="Content Moderation"
              description="Monitor and moderate discussions, reviews, and comments"
              icon={<Shield className="h-6 w-6" />}
              href="/dashboard/admin/moderation"
              color="red"
              priority="low"
            />
            <QuickActionCard
              title="Course Deletion"
              description="Review and approve course deletion requests"
              icon={<Trash2 className="h-6 w-6" />}
              href="/dashboard/admin/courses/deletion"
              color="red"
              priority="high"
            />
          </div>
        </motion.div>

        {/* Platform Health */}
        <motion.div 
          className="bg-card rounded-2xl border border-border/50 shadow-sm p-4 sm:p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <h3 className="text-lg sm:text-xl font-bold mb-4 flex items-center">
            <Globe className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-indigo-600" />
            Platform Health
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-green-600">99.9%</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-blue-600">1.2s</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Avg Load Time</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-purple-600">4.8/5</div>
              <div className="text-xs sm:text-sm text-muted-foreground">User Rating</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-orange-600">24/7</div>
              <div className="text-xs sm:text-sm text-muted-foreground">Support</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  description, 
  icon,
  color,
  trend,
  metric
}: { 
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'purple';
  trend?: string;
  metric?: string;
}) {
  const colorClasses = {
    blue: 'from-blue-50 to-blue-100 border-blue-200 text-blue-600 bg-blue-200',
    green: 'from-green-50 to-green-100 border-green-200 text-green-600 bg-green-200',
    yellow: 'from-yellow-50 to-yellow-100 border-yellow-200 text-yellow-600 bg-yellow-200',
    purple: 'from-purple-50 to-purple-100 border-purple-200 text-purple-600 bg-purple-200'
  };

  const textColors = {
    blue: 'text-blue-900',
    green: 'text-green-900',
    yellow: 'text-yellow-900',
    purple: 'text-purple-900'
  };

  return (
    <Card className={`bg-gradient-to-br ${colorClasses[color]} hover:shadow-lg transition-all duration-300`}>
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`${colorClasses[color].split(' ').pop()} p-2 sm:p-3 rounded-xl`}>
            {icon}
          </div>
          {trend && (
            <Badge variant="outline" className={`${colorClasses[color].split(' ')[2]} border-current text-xs`}>
              <TrendingUp className="w-3 h-3 mr-1" />
              {trend}
            </Badge>
          )}
        </div>
        <div>
          <p className={`${colorClasses[color].split(' ')[2]} font-medium text-xs sm:text-sm uppercase tracking-wide`}>
            {title}
          </p>
          <p className={`text-2xl sm:text-3xl font-bold ${textColors[color]} mb-1`}>
            {value}
          </p>
          <p className={`${colorClasses[color].split(' ')[2]} text-xs sm:text-sm mb-1`}>
            {description}
          </p>
          {metric && (
            <p className={`text-xs ${colorClasses[color].split(' ')[2]} opacity-80`}>
              {metric}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ 
  title, 
  description, 
  icon,
  href,
  disabled = false,
  color,
  priority,
  badge
}: { 
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  disabled?: boolean;
  color: 'blue' | 'green' | 'purple' | 'yellow' | 'orange' | 'red';
  priority: 'high' | 'medium' | 'low';
  badge?: string;
}) {
  const colorClasses = {
    blue: 'border-blue-200 hover:bg-blue-50 text-blue-600',
    green: 'border-green-200 hover:bg-green-50 text-green-600',
    purple: 'border-purple-200 hover:bg-purple-50 text-purple-600',
    yellow: 'border-yellow-200 hover:bg-yellow-50 text-yellow-600',
    orange: 'border-orange-200 hover:bg-orange-50 text-orange-600',
    red: 'border-red-200 hover:bg-red-50 text-red-600'
  };

  const priorityColors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-green-500'
  };

  return (
    <Card className={`${disabled ? "opacity-60" : ""} ${colorClasses[color]} transition-all duration-300 hover:shadow-md relative overflow-hidden group`}>
      {!disabled && (
        <>
          <div className={`absolute top-0 left-0 w-1 h-full ${priorityColors[priority]}`} />
          {badge && (
            <Badge className="absolute top-2 sm:top-3 right-2 sm:right-3 bg-red-500 text-white text-xs">
              {badge}
            </Badge>
          )}
        </>
      )}
      <CardHeader className="flex flex-row items-start gap-3 sm:gap-4 space-y-0 pb-3 sm:pb-4 p-4 sm:p-6">
        <div className={`p-2 rounded-lg ${colorClasses[color].split(' ')[1]} ${colorClasses[color].split(' ')[2]} flex-shrink-0`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <CardTitle className="text-base sm:text-lg font-semibold mb-2">{title}</CardTitle>
          <CardDescription className="text-xs sm:text-sm">{description}</CardDescription>
          {disabled && <p className="text-xs text-amber-600 mt-2">Coming soon</p>}
        </div>
      </CardHeader>
      <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
        {!disabled && (
          <Button asChild size="sm" variant="ghost" className={`${colorClasses[color].split(' ')[2]} hover:${colorClasses[color].split(' ')[1]} group-hover:translate-x-1 transition-transform w-full sm:w-auto justify-center sm:justify-start`}>
            <Link href={href}>
              Access Tool <Zap className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}