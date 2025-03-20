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
  UserCog
} from 'lucide-react';

interface SidebarProps {
  children: React.ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(true);
  const router = useRouter();

  const studentLinks = [
    {
      title: 'Dashboard',
      href: '/dashboard/student',
      icon: Layout,
    },
    {
      title: 'Browse Courses',
      href: '/dashboard/student/courses/browse-courses',
      icon: GraduationCap,
    },
    {
      title: 'Certificates',
      href: '/dashboard/student/certificates',
      icon: FileText,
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
      title: 'Dashboard',
      href: '/dashboard/admin',
      icon: Layout,
    },
    {
      title: 'Tutor Management',
      href: '/dashboard/admin/tutors',
      icon: Users,
    },
    // {
    //   title: 'Course Management',
    //   href: '/dashboard/admin/courses',
    //   icon: BookOpen,
    // },
    // {
    //   title: 'User Management',
    //   href: '/dashboard/admin/users',
    //   icon: UserCog,
    // },
    // {
    //   title: 'Platform Settings',
    //   href: '/dashboard/admin/settings',
    //   icon: Settings,
    // },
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
            Moonglade Tech
          </Link>
          <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <Link href="/" className="font-bold text-2xl">
              Moonglade Tech
            </Link>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{link.title}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 px-3 py-2">
              <div className="flex-1">
                <p className="font-medium">{user?.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start mt-2"
              onClick={() => { 
                signOut() 
                router.push('/login')
              }}
            >
              <LogOut className="h-5 w-5 mr-2" />
              Sign out
            </Button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className={cn(
        "min-h-screen transition-all duration-200 ease-in-out",
        isOpen ? "lg:pl-64" : "lg:pl-0"
      )}>
        <main className="pt-16 lg:pt-0">{children}</main>
      </div>
    </div>
  );
}