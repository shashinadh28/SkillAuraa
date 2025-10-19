"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Users,
  Clock,
  Award,
  Target,
  Zap,
  Calendar,
  DollarSign
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface AnalyticsMetric {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  icon: React.ReactNode;
  color: string;
}

interface EnhancedDashboardProps {
  userRole: 'student' | 'tutor' | 'admin';
  userId?: string;
}

export function EnhancedDashboard({ userRole, userId }: EnhancedDashboardProps) {
  const [timeRange, setTimeRange] = useState('week');

  // Mock data - replace with actual API calls
  const getMetrics = (): AnalyticsMetric[] => {
    if (userRole === 'student') {
      return [
        {
          label: 'Learning Hours',
          value: 24.5,
          change: 12.3,
          changeType: 'increase',
          icon: <Clock className="w-6 h-6" />,
          color: 'from-blue-500 to-cyan-600'
        },
        {
          label: 'Courses Completed',
          value: 5,
          change: 25,
          changeType: 'increase',
          icon: <Award className="w-6 h-6" />,
          color: 'from-green-500 to-emerald-600'
        },
        {
          label: 'Current Streak',
          value: 15,
          change: 7,
          changeType: 'increase',
          icon: <Zap className="w-6 h-6" />,
          color: 'from-orange-500 to-amber-600'
        },
        {
          label: 'XP Earned',
          value: 2450,
          change: 18.5,
          changeType: 'increase',
          icon: <Target className="w-6 h-6" />,
          color: 'from-purple-500 to-pink-600'
        }
      ];
    } else if (userRole === 'tutor') {
      return [
        {
          label: 'Total Students',
          value: 1247,
          change: 15.2,
          changeType: 'increase',
          icon: <Users className="w-6 h-6" />,
          color: 'from-blue-500 to-cyan-600'
        },
        {
          label: 'Course Revenue',
          value: 45678,
          change: 23.1,
          changeType: 'increase',
          icon: <DollarSign className="w-6 h-6" />,
          color: 'from-green-500 to-emerald-600'
        },
        {
          label: 'Avg. Rating',
          value: 4.8,
          change: 2.1,
          changeType: 'increase',
          icon: <Award className="w-6 h-6" />,
          color: 'from-yellow-500 to-orange-600'
        },
        {
          label: 'Engagement Rate',
          value: 87,
          change: 5.3,
          changeType: 'increase',
          icon: <TrendingUp className="w-6 h-6" />,
          color: 'from-purple-500 to-pink-600'
        }
      ];
    } else {
      return [
        {
          label: 'Total Users',
          value: 45678,
          change: 12.5,
          changeType: 'increase',
          icon: <Users className="w-6 h-6" />,
          color: 'from-blue-500 to-cyan-600'
        },
        {
          label: 'Active Courses',
          value: 856,
          change: 8.3,
          changeType: 'increase',
          icon: <BarChart3 className="w-6 h-6" />,
          color: 'from-green-500 to-emerald-600'
        },
        {
          label: 'Total Revenue',
          value: 234567,
          change: 18.2,
          changeType: 'increase',
          icon: <DollarSign className="w-6 h-6" />,
          color: 'from-yellow-500 to-orange-600'
        },
        {
          label: 'Avg. Completion',
          value: 68,
          change: 3.5,
          changeType: 'decrease',
          icon: <Target className="w-6 h-6" />,
          color: 'from-purple-500 to-pink-600'
        }
      ];
    }
  };

  const metrics = getMetrics();

  const courseProgress = [
    { name: 'React Mastery', progress: 75, color: 'bg-blue-500' },
    { name: 'Node.js Advanced', progress: 45, color: 'bg-green-500' },
    { name: 'UI/UX Design', progress: 90, color: 'bg-purple-500' },
    { name: 'Python Basics', progress: 30, color: 'bg-orange-500' }
  ];

  const weeklyActivity = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.2 },
    { day: 'Wed', hours: 1.8 },
    { day: 'Thu', hours: 4.1 },
    { day: 'Fri', hours: 2.7 },
    { day: 'Sat', hours: 5.2 },
    { day: 'Sun', hours: 3.8 }
  ];

  const maxHours = Math.max(...weeklyActivity.map(a => a.hours));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Analytics Dashboard</h2>
          <p className="text-muted-foreground mt-1">
            Track your progress and insights
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px]">
            <Calendar className="w-4 h-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="border-border/50 hover:shadow-lg transition-all duration-300 overflow-hidden group">
              <div className={`h-2 bg-gradient-to-r ${metric.color}`} />
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {metric.icon}
                  </div>
                  <Badge
                    variant="outline"
                    className={`${
                      metric.changeType === 'increase'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {metric.changeType === 'increase' ? (
                      <TrendingUp className="w-3 h-3 mr-1" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-1" />
                    )}
                    {metric.change}%
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground font-medium">
                    {metric.label}
                  </p>
                  <p className="text-3xl font-black text-foreground">
                    {metric.label === 'Course Revenue' || metric.label === 'Total Revenue'
                      ? `$${metric.value.toLocaleString()}`
                      : metric.value.toLocaleString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Weekly Activity Chart */}
      {userRole === 'student' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" />
                Weekly Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {weeklyActivity.map((day, index) => (
                  <motion.div
                    key={day.day}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground w-12">{day.day}</span>
                      <div className="flex-1 mx-4">
                        <div className="h-8 bg-muted rounded-lg overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-primary to-blue-600 rounded-lg"
                            initial={{ width: 0 }}
                            animate={{ width: `${(day.hours / maxHours) * 100}%` }}
                            transition={{ duration: 1, delay: index * 0.1 }}
                          />
                        </div>
                      </div>
                      <span className="font-semibold text-foreground w-16 text-right">
                        {day.hours}h
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Course Progress */}
          <Card className="border-border/50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Course Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {courseProgress.map((course, index) => (
                  <motion.div
                    key={course.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{course.name}</span>
                      <span className="font-semibold text-primary">{course.progress}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${course.color} rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${course.progress}%` }}
                        transition={{ duration: 1, delay: index * 0.1 }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Achievement Milestones */}
      {userRole === 'student' && (
        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Achievement Milestones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Next Badge', current: 2450, target: 3000, icon: Award, color: 'from-yellow-400 to-orange-500' },
                { label: 'Next Level', current: 15, target: 20, icon: Target, color: 'from-blue-500 to-purple-600' },
                { label: 'Certification', current: 5, target: 10, icon: Zap, color: 'from-green-500 to-emerald-600' }
              ].map((milestone, index) => (
                <motion.div
                  key={milestone.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="p-6 bg-gradient-to-br from-muted to-muted/50 rounded-xl border border-border/50"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${milestone.color} flex items-center justify-center text-white shadow-lg mb-4`}>
                    <milestone.icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">{milestone.label}</h4>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-2xl font-bold text-foreground">{milestone.current}</span>
                    <span className="text-sm text-muted-foreground">/ {milestone.target}</span>
                  </div>
                  <Progress 
                    value={(milestone.current / milestone.target) * 100} 
                    className="h-2"
                  />
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}


