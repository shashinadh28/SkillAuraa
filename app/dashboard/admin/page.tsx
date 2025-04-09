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
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTutors: 0,
    totalCourses: 0,
    totalRevenue: 0,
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
    return <div>Loading dashboard data...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage platform users, courses, and settings
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers}
          description="Registered accounts"
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Students"
          value={stats.totalStudents}
          description="Learning on platform"
          icon={<GraduationCap className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Tutors"
          value={stats.totalTutors}
          description="Teaching on platform"
          icon={<UserCog className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          description="Total platform earnings"
          icon={<DollarSign className="h-4 w-4 text-primary" />}
        />
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Administrative Tools</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <QuickActionCard
          title="Manage Tutors"
          description="Approve new tutors and manage existing ones"
          icon={<UserCog className="h-5 w-5" />}
          href="/dashboard/admin/tutors"
        />
        <QuickActionCard
          title="Tutor Performance"
          description="Monitor tutor ratings, enrollments, and completion rates"
          icon={<BarChart2 className="h-5 w-5" />}
          href="/dashboard/admin/tutors/performance"
        />
        <QuickActionCard
          title="Course Approval"
          description="Review and approve courses before they go live"
          icon={<CheckSquare className="h-5 w-5" />}
          href="/dashboard/admin/courses/approval"
        />
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Platform Management</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <QuickActionCard
          title="Announcements"
          description="Send platform-wide or targeted notifications"
          icon={<Bell className="h-5 w-5" />}
          href="/dashboard/admin/announcements"
        />
        <QuickActionCard
          title="User Management"
          description="Manage all users, reset passwords, and check activity"
          icon={<User className="h-5 w-5" />}
          href="/dashboard/admin/users"
        />
        <QuickActionCard
          title="Content Moderation"
          description="Monitor and moderate discussions, reviews, and comments"
          icon={<Shield className="h-5 w-5" />}
          href="/dashboard/admin/moderation"
        />
      </div>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  description, 
  icon 
}: { 
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({ 
  title, 
  description, 
  icon,
  href,
  disabled = false
}: { 
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  disabled?: boolean;
}) {
  return (
    <Card className={disabled ? "opacity-60" : ""}>
      <CardHeader className="flex flex-row items-center gap-3">
        {icon}
        <div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
          {disabled && <p className="text-xs text-amber-600 mt-1">Coming soon</p>}
        </div>
      </CardHeader>
      <CardContent>
        {disabled ? (
          <Button className="w-full" disabled>
            Go to {title}
          </Button>
        ) : (
          <Button asChild className="w-full">
            <Link href={href}>Go to {title}</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}