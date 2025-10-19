"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import {
  BookOpen,
  GraduationCap,
  Layout,
  BarChart,
  Settings,
  Users,
  FileText,
  Menu,
  X,
  LogOut,
  User,
  UserCog,
  Home,
  BarChart2,
  CheckSquare,
  Bell,
  Shield,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

interface SidebarProps {
  children: React.ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const router = useRouter();

  const studentLinks = [
    {
      title: 'Dashboard',
      href: '/dashboard/student',
      icon: Layout,
    },
    {
      title: 'My Courses',
      href: '/dashboard/student/courses',
      icon: BookOpen,
    },
    {
      title: 'Browse Courses',
      href: '/courses',
      icon: GraduationCap,
    },
    {
      title: 'Certificates',
      href: '/dashboard/student/certificates',
      icon: FileText,
    },
    {
      title: 'Profile',
      href: '/profile',
      icon: User,
    },
  ];

  const tutorLinks = [
    {
      title: 'Dashboard',
      href: '/dashboard/tutor',
      icon: Layout,
    },
    {
      title: 'Profile',
      href: '/dashboard/tutor/profile',
      icon: User,
    },
    // {
    //   title: 'Students',
    //   href: '/dashboard/tutor/students',
    //   icon: Users,
    // },
    // {
    //   title: 'Analytics',
    //   href: '/dashboard/tutor/analytics',
    //   icon: BarChart,
    // },
  ];

  const adminLinks = [
    {
      title: "Dashboard",
      href: "/dashboard/admin",
      icon: Home,
    },
    {
      title: "Tutors",
      href: "/dashboard/admin/tutors",
      icon: Users,
    },
    {
      title: "Tutor Performance",
      href: "/dashboard/admin/tutors/performance",
      icon: BarChart2,
    },
    {
      title: "Course Approval",
      href: "/dashboard/admin/courses/approval",
      icon: CheckSquare,
    },
    {
      title: "Announcements",
      href: "/dashboard/admin/announcements",
      icon: Bell,
    },
    {
      title: "User Management",
      href: "/dashboard/admin/users",
      icon: User,
    },
    {
      title: "Content Moderation",
      href: "/dashboard/admin/moderation",
      icon: Shield,
    },
    {
      title: "Settings",
      href: "/dashboard/admin/settings",
      icon: Settings,
    },
  ];
  
  // Make sure the links variable uses the adminLinks when the user role is admin
  const links = 
    user?.role === 'admin' ? adminLinks : 
    user?.role === 'tutor' ? tutorLinks : 
    studentLinks;

  return (
    <div className="min-h-screen">
      {/* Mobile navigation */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b p-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="font-bold text-xl">
            SkillAura Tech
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 bg-white border-r transform transition-all duration-200 ease-in-out",
        "lg:translate-x-0 flex flex-col",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        desktopOpen ? "w-64" : "w-20",
      )}>
        <div className="flex flex-col h-full relative">
          {/* Toggle button for desktop */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setDesktopOpen(!desktopOpen)}
            className="absolute right-3 top-3 hidden lg:flex"
          >
            {desktopOpen ? 
              <ChevronsLeft className="h-5 w-5" /> : 
              <ChevronsRight className="h-5 w-5" />
            }
          </Button>

          <div className={cn(
            "p-6 flex items-center",
            desktopOpen ? "justify-start" : "justify-center"
          )}>
            <Link href="/" className={cn(
              "font-bold",
              desktopOpen ? "text-2xl" : "text-lg"
            )}>
              {desktopOpen ? "SkillAura Tech" : "ST"}
            </Link>
          </div>

          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    desktopOpen ? "justify-start space-x-3" : "justify-center",
                    pathname === link.href
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                  title={!desktopOpen ? link.title : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {desktopOpen && <span>{link.title}</span>}
                </Link>
              );
            })}
          </nav>

          <div className={cn(
            "p-4 border-t",
            desktopOpen ? "" : "flex flex-col items-center"
          )}>
            <div className={cn(
              "flex items-center",
              desktopOpen ? "space-x-3 px-3 py-2" : "justify-center flex-col py-2"
            )}>
              <div className={cn(
                desktopOpen ? "flex-1" : "text-center"
              )}>
                <p className="font-medium truncate">{user?.name}</p>
                <p className="text-sm text-muted-foreground capitalize truncate">{user?.role}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className={cn(
                "w-full mt-2",
                desktopOpen ? "justify-start" : "justify-center px-0"
              )}
              onClick={() => { 
                signOut() 
                router.push('/login')
              }}
              title={!desktopOpen ? "Sign out" : undefined}
            >
              <LogOut className="h-5 w-5" />
              {desktopOpen && <span className="ml-2">Sign out</span>}
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={cn(
        "min-h-screen transition-all duration-200 ease-in-out",
        mobileOpen ? "lg:pl-64" : "",
        desktopOpen ? "lg:pl-64" : "lg:pl-20"
      )}>
        <main className="pt-16 lg:pt-0">{children}</main>
      </div>
    </div>
  );
}