"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Menu, 
  Search, 
  ShoppingCart, 
  ArrowRight, 
  X, 
  LogIn, 
  User, 
  Settings,
  BookOpen,
  GraduationCap,
  Heart,
  LogOut,
  Bell,
  Globe,
  ChevronDown,
  Star,
  TrendingUp,
  Code2,
  Palette,
  Building,
  Briefcase
} from 'lucide-react';

export function Header() {
  const { user, signOut, loading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const categories = [
    {
      title: "Development",
      icon: <Code2 className="w-5 h-5" />,
      description: "Build the future with code",
      subcategories: [
        { name: "Web Development", count: "2.5M+" },
        { name: "Mobile Development", count: "1.2M+" },
        { name: "Game Development", count: "800K+" },
        { name: "Database Design", count: "600K+" },
        { name: "DevOps", count: "500K+" },
        { name: "Cloud Computing", count: "900K+" }
      ]
    },
    {
      title: "Business",
      icon: <Building className="w-5 h-5" />,
      description: "Master business fundamentals",
      subcategories: [
        { name: "Entrepreneurship", count: "900K+" },
        { name: "Marketing", count: "1.5M+" },
        { name: "Finance", count: "800K+" },
        { name: "Business Strategy", count: "700K+" },
        { name: "Project Management", count: "600K+" },
        { name: "Sales", count: "500K+" }
      ]
    },
    {
      title: "Design",
      icon: <Palette className="w-5 h-5" />,
      description: "Create beautiful experiences",
      subcategories: [
        { name: "Web Design", count: "1.1M+" },
        { name: "Graphic Design", count: "950K+" },
        { name: "UI/UX Design", count: "1.3M+" },
        { name: "3D & Animation", count: "450K+" },
        { name: "Logo Design", count: "300K+" },
        { name: "Interior Design", count: "200K+" }
      ]
    },
    {
      title: "Marketing",
      icon: <TrendingUp className="w-5 h-5" />,
      description: "Grow your audience",
      subcategories: [
        { name: "Digital Marketing", count: "1.8M+" },
        { name: "Social Media", count: "1.2M+" },
        { name: "SEO", count: "800K+" },
        { name: "Content Marketing", count: "600K+" },
        { name: "Email Marketing", count: "400K+" },
        { name: "Affiliate Marketing", count: "350K+" }
      ]
    }
  ];

  const handleSignOut = () => {
    signOut();
  };

  return (
    <>
      <header className={`navbar-modern transition-all duration-300 ${
        isScrolled ? 'shadow-lg bg-background/98' : 'bg-background/95'
      }`}>
        
        {/* Top announcement bar */}
        <div className="bg-gradient-to-r from-primary to-blue-600 text-white py-2 text-center text-sm">
          <div className="container mx-auto px-4 flex items-center justify-center">
            <Star className="w-4 h-4 mr-2" />
            <p className="font-medium">
              Limited Time: <span className="font-bold">Get 40% off</span> on courses with code 
              <span className="bg-white/20 px-2 py-1 rounded-md mx-2 font-bold">LEARN40</span>
            </p>
          </div>
        </div>

        <div className="container mx-auto px-4">
          <div className="flex h-20 items-center justify-between">
            
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link 
                href="/" 
                className="flex items-center space-x-3 group"
              >
                <div className="relative">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold text-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg">
                    MG
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full animate-pulse"></div>
                </div>
                <div className="hidden sm:block">
                  <span className="text-2xl font-black bg-gradient-to-r from-primary via-blue-600 to-secondary bg-clip-text text-transparent group-hover:from-secondary group-hover:via-primary group-hover:to-blue-600 transition-all duration-500">
                    MoonGlade
                  </span>
                  <div className="text-xs text-muted-foreground font-medium -mt-1">
                    Learn • Grow • Succeed
                  </div>
                </div>
              </Link>
            </div>

            {/* Main Navigation - Desktop */}
            <div className="hidden lg:flex items-center space-x-1">
              
              {/* Categories Mega Menu */}
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="nav-link-modern text-base font-semibold h-12 px-4 bg-transparent hover:bg-muted/50 data-[state=open]:bg-muted/50">
                      <span className="flex items-center">
                        Categories
                        <ChevronDown className="w-4 h-4 ml-1 transition-transform duration-200" />
                      </span>
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="w-[900px] p-6 bg-card rounded-2xl shadow-2xl border border-border/40">
                        <div className="grid grid-cols-2 gap-8">
                          {categories.map((category, idx) => (
                            <div key={category.title} className={`space-y-4 animate-fade-in-up stagger-${idx + 1}`}>
                              <div className="flex items-center space-x-3 pb-3 border-b border-border/30">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                  {category.icon}
                                </div>
                                <div>
                                  <h4 className="font-bold text-lg text-foreground">{category.title}</h4>
                                  <p className="text-sm text-muted-foreground">{category.description}</p>
                                </div>
                              </div>
                              <div className="grid grid-cols-1 gap-1">
                                {category.subcategories.map((sub, subIdx) => (
                                  <NavigationMenuLink asChild key={sub.name}>
                                    <Link
                                      href={`/courses?category=${sub.name.toLowerCase().replace(/\s+/g, "-")}`}
                                      className={`group flex items-center justify-between p-3 text-sm rounded-lg transition-all duration-200 hover:bg-primary/5 hover:text-primary animate-fade-in-up stagger-${subIdx + 1}`}
                                    >
                                      <span className="font-medium">{sub.name}</span>
                                      <Badge variant="secondary" className="text-xs bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary">
                                        {sub.count}
                                      </Badge>
                                    </Link>
                                  </NavigationMenuLink>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-8 pt-6 border-t border-border/30">
                          <div className="flex items-center justify-between">
                            <div className="text-sm text-muted-foreground">
                              Explore <span className="font-bold text-primary">210,000+</span> online courses
                            </div>
                            <Link href="/courses" className="btn-primary-gradient">
                              View All Courses
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>

              {/* Navigation Links */}
              <div className="flex items-center space-x-1">
                <Link href="/courses" className="nav-link-modern px-4 py-3 rounded-lg">
                  All Courses
                </Link>
                <Link href="/become-instructor" className="nav-link-modern px-4 py-3 rounded-lg">
                  Teach on MoonGlade
                </Link>
                <Link href="/business" className="nav-link-modern px-4 py-3 rounded-lg">
                  MoonGlade Business
                </Link>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:block flex-1 max-w-xl mx-8">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5 transition-colors duration-200 group-focus-within:text-primary" />
                <Input 
                  type="search" 
                  placeholder="Search for anything..." 
                  className="search-input-modern pl-12 pr-16 h-12 w-full rounded-full text-base font-medium shadow-sm group-focus-within:shadow-md"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 opacity-0 group-focus-within:opacity-100 transition-opacity duration-200">
                  <kbd className="hidden sm:inline-flex h-6 select-none items-center gap-1 rounded border border-border bg-muted px-2 font-mono text-xs font-medium text-muted-foreground">
                    <span className="text-xs">⌘</span>K
                  </kbd>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-2">
              
              {/* Language Selector */}
              <Button variant="ghost" size="sm" className="hidden lg:flex h-10 w-10 rounded-full">
                <Globe className="w-4 h-4" />
              </Button>

              {!loading && (
                <>
                  {user ? (
                    <div className="flex items-center space-x-3">
                      
                      {/* Notifications */}
                      <Button variant="ghost" size="sm" className="relative h-10 w-10 rounded-full">
                        <Bell className="w-4 h-4" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full text-xs"></span>
                      </Button>

                      {/* Cart */}
                      <Link href="/cart">
                        <Button variant="ghost" size="sm" className="relative h-10 w-10 rounded-full">
                          <ShoppingCart className="w-4 h-4" />
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                            3
                          </span>
                        </Button>
                      </Link>

                      {/* Wishlist */}
                      <Button variant="ghost" size="sm" className="hidden lg:flex h-10 w-10 rounded-full">
                        <Heart className="w-4 h-4" />
                      </Button>

                      {/* User Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="relative h-12 w-12 rounded-full border-2 border-transparent hover:border-primary/20 transition-all duration-200">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={user.avatar || `https://avatar.vercel.sh/${user.email}`} alt={user.name} />
                              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                                {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-background rounded-full"></div>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-80 p-4 bg-card border border-border/50 rounded-xl shadow-2xl" align="end">
                          <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg mb-3">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={user.avatar || `https://avatar.vercel.sh/${user.email}`} alt={user.name} />
                              <AvatarFallback className="bg-primary text-primary-foreground text-lg font-bold">
                                {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-base truncate">{user.name || 'User'}</p>
                              <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                              <Badge variant="outline" className="mt-1 text-xs">
                                {user.role === 'tutor' ? 'Instructor' : 'Student'}
                              </Badge>
                            </div>
                          </div>
                          
                          <DropdownMenuSeparator />
                          
                          {user.role === 'tutor' ? (
                            <DropdownMenuItem asChild>
                              <Link href="/dashboard/tutor" className="flex items-center space-x-3 p-3 rounded-lg cursor-pointer">
                                <GraduationCap className="w-5 h-5 text-primary" />
                                <div>
                                  <div className="font-medium">Instructor Dashboard</div>
                                  <div className="text-sm text-muted-foreground">Manage your courses</div>
                                </div>
                              </Link>
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem asChild>
                              <Link href="/dashboard/student" className="flex items-center space-x-3 p-3 rounded-lg cursor-pointer">
                                <BookOpen className="w-5 h-5 text-primary" />
                                <div>
                                  <div className="font-medium">My Learning</div>
                                  <div className="text-sm text-muted-foreground">Continue your progress</div>
                                </div>
                              </Link>
                            </DropdownMenuItem>
                          )}
                          
                          <DropdownMenuItem asChild>
                            <Link href="/profile" className="flex items-center space-x-3 p-3 rounded-lg cursor-pointer">
                              <User className="w-5 h-5" />
                              <span>My Profile</span>
                            </Link>
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem asChild>
                            <Link href="/settings" className="flex items-center space-x-3 p-3 rounded-lg cursor-pointer">
                              <Settings className="w-5 h-5" />
                              <span>Account Settings</span>
                            </Link>
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuItem 
                            onClick={handleSignOut}
                            className="flex items-center space-x-3 p-3 rounded-lg cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                          >
                            <LogOut className="w-5 h-5" />
                            <span>Sign Out</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <Link href="/cart">
                        <Button variant="ghost" size="sm" className="relative h-10 w-10 rounded-full">
                          <ShoppingCart className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Link href="/login">
                        <Button variant="outline" className="btn-outline-modern">
                          <LogIn className="w-4 h-4 mr-2" />
                          Log In
                        </Button>
                      </Link>
                      <Link href="/register">
                        <Button className="btn-primary-gradient">
                          Sign Up
                        </Button>
                      </Link>
                    </div>
                  )}
                </>
              )}

              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden h-10 w-10"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-border/50 bg-background/98 backdrop-blur-xl">
            <div className="container mx-auto px-4 py-6 space-y-6">
              
              {/* Mobile Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input 
                  type="search" 
                  placeholder="Search courses..." 
                  className="pl-12 h-12 rounded-full"
                />
              </div>

              {/* Mobile Navigation */}
              <div className="space-y-2">
                <Link 
                  href="/courses" 
                  className="block p-4 rounded-lg text-base font-medium hover:bg-muted/50 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  All Courses
                </Link>
                <Link 
                  href="/become-instructor" 
                  className="block p-4 rounded-lg text-base font-medium hover:bg-muted/50 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Become an Instructor
                </Link>
                <Link 
                  href="/business" 
                  className="block p-4 rounded-lg text-base font-medium hover:bg-muted/50 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  MoonGlade Business
                </Link>
              </div>

              {/* Mobile Categories */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Categories</h3>
                <div className="grid grid-cols-2 gap-3">
                  {categories.map((category) => (
                    <Link
                      key={category.title}
                      href={`/courses?category=${category.title.toLowerCase()}`}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border/30 hover:bg-muted/50 transition-colors"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        {category.icon}
                      </div>
                      <span className="font-medium text-sm">{category.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}