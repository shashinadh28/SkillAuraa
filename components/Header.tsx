"use client";

import { useState } from 'react';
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
import { Search, ShoppingCart, User, Menu, X, ArrowRight } from 'lucide-react';

export function Header() {
  const { user, signOut, loading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const categories = [
    {
      title: "Development",
      subcategories: ["Web Development", "Mobile Development", "Game Development", "Database Design"]
    },
    {
      title: "Business",
      subcategories: ["Entrepreneurship", "Marketing", "Finance", "Business Strategy"]
    },
    {
      title: "IT & Software",
      subcategories: ["IT Certification", "Network & Security", "Hardware", "Operating Systems"]
    },
    {
      title: "Design",
      subcategories: ["Web Design", "Graphic Design", "UI/UX Design", "3D & Animation"]
    }
  ];

  const handleSignOut = () => {
    signOut();
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-sm shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex h-20 items-center justify-between">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link 
                href="/" 
                className="text-xl font-bold text-slate-900 hover:text-blue-600 transition-colors duration-200"
              >
                MoonGlade
              </Link>
            </div>

            {/* Main Navigation */}
            <div className="hidden lg:flex items-center space-x-14 ml-16">
              <Link 
                href="/" 
                className="text-[15px] text-slate-700 hover:text-blue-600 font-medium relative group py-7"
              >
                Home
                <span className="absolute bottom-5 left-0 w-full h-0.5 bg-blue-600 transform scale-x-0 transition-transform duration-200 group-hover:scale-x-100"></span>
              </Link>
              
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="text-slate-700 hover:text-blue-600 font-medium text-[15px] h-12 px-4">
                      Categories
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <div className="grid gap-4 p-6 w-[600px] grid-cols-2 bg-white rounded-xl shadow-lg border border-slate-100">
                        {categories.map((category) => (
                          <div key={category.title} className="space-y-3">
                            <h4 className="font-semibold leading-none text-slate-900 text-[15px]">{category.title}</h4>
                            <ul className="space-y-2">
                              {category.subcategories.map((sub) => (
                                <li key={sub}>
                                  <NavigationMenuLink asChild>
                                    <Link
                                      href={`/courses?category=${sub.toLowerCase().replace(/\s+/g, "-")}`}
                                      className="block p-2.5 text-[14px] text-slate-600 hover:text-blue-600 hover:bg-blue-50/50 rounded-md transition-all duration-150"
                                    >
                                      {sub}
                                    </Link>
                                  </NavigationMenuLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>

              <Link 
                href="/courses" 
                className="text-[15px] text-slate-700 hover:text-blue-600 font-medium relative group py-7"
              >
                All Courses
                <span className="absolute bottom-5 left-0 w-full h-0.5 bg-blue-600 transform scale-x-0 transition-transform duration-200 group-hover:scale-x-100"></span>
              </Link>

              <Link 
                href="/become-instructor" 
                className="text-[15px] text-slate-700 hover:text-blue-600 font-medium relative group py-7"
              >
                Become an Instructor
                <span className="absolute bottom-5 left-0 w-full h-0.5 bg-blue-600 transform scale-x-0 transition-transform duration-200 group-hover:scale-x-100"></span>
              </Link>

              <Link 
                href="/contact" 
                className="text-[15px] text-slate-700 hover:text-blue-600 font-medium relative group py-7"
              >
                Contact
                <span className="absolute bottom-5 left-0 w-full h-0.5 bg-blue-600 transform scale-x-0 transition-transform duration-200 group-hover:scale-x-100"></span>
              </Link>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 mx-8 max-w-md lg:max-w-xl">
              <div className="relative w-full">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="search"
                  placeholder="Search for anything"
                  className="w-full h-11 pl-12 pr-4 text-[15px] border-slate-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl"
                />
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-3">
              {!loading && (
                <>
                  {user ? (
                    <>
                      {user.role === 'tutor' && (
                        <Link href="/dashboard/tutor">
                          <Button 
                            variant="outline" 
                            className="hidden sm:inline-flex h-11 px-6 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 text-[15px]"
                          >
                            Tutor Dashboard
                          </Button>
                        </Link>
                      )}
                      {user.role === 'student' && (
                        <Link href="/dashboard/student">
                          <Button 
                            variant="outline" 
                            className="hidden sm:inline-flex h-11 px-6 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-all duration-200 text-[15px]"
                          >
                            Student Dashboard
                          </Button>
                        </Link>
                      )}
                      <Link href="/cart">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="h-11 w-11 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-200"
                        >
                          <ShoppingCart className="h-5 w-5" />
                        </Button>
                      </Link>
                      <Button 
                        variant="ghost" 
                        className="h-11 px-6 text-red-600 hover:text-red-700 hover:bg-red-50 text-[15px]"
                        onClick={handleSignOut}
                      >
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Link href="/login">
                        <div className='group relative cursor-pointer p-2 w-32 border bg-white rounded-full overflow-hidden text-black text-center font-semibold'>
                          <span className='translate-x-1 group-hover:translate-x-12 group-hover:opacity-0 transition-all duration-300 inline-block'>
                            Log in
                          </span>
                          <div className='flex gap-2 text-white z-10 items-center absolute top-0 h-full w-full justify-center translate-x-12 opacity-0 group-hover:-translate-x-1 group-hover:opacity-100 transition-all duration-300'>
                            <span>Log in</span>
                            <ArrowRight />
                          </div>
                          <div className='absolute top-[40%] left-[20%] h-2 w-2 group-hover:h-full group-hover:w-full rounded-lg bg-black scale-[1] dark:group-hover:bg-[#e7cb6e] group-hover:bg-[#263381] group-hover:scale-[1.8] transition-all duration-300 group-hover:top-[0%] group-hover:left-[0%] '></div>
                        </div>
                      </Link>
                      <Link href="/signup">
                        <div className='group relative cursor-pointer p-2 w-32 border bg-black rounded-full overflow-hidden text-white text-center font-semibold'>
                          <span className='translate-y-0 group-hover:-translate-y-12 group-hover:opacity-0 transition-all duration-300 inline-block'>
                            Sign up
                          </span>
                          <div className='flex gap-2 text-white bg-green-400 z-10 items-center absolute left-0 top-0 h-full w-full justify-center translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 rounded-full group-hover:rounded-none '>
                            <span>Sign up</span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  )}
                </>
              )}

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden hover:bg-slate-100 transition-colors duration-200"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Search (visible on mobile only) */}
          <div className="md:hidden py-2 border-t border-slate-100">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                placeholder="Search for anything"
                className="w-full pl-10 pr-4 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50" onClick={() => setIsMenuOpen(false)}>
          <div className="absolute top-16 left-0 right-0 bg-white border-b shadow-lg" onClick={(e) => e.stopPropagation()}>
            <div className="container mx-auto px-4 py-4">
              <div className="space-y-4">
                {/* Mobile Categories */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-slate-900">Categories</h3>
                  {categories.map((category) => (
                    <div key={category.title} className="space-y-2">
                      <h4 className="font-medium text-slate-700 text-sm">{category.title}</h4>
                      <ul className="grid grid-cols-2 gap-1">
                        {category.subcategories.map((sub) => (
                          <li key={sub}>
                            <Link
                              href={`/courses?category=${sub.toLowerCase().replace(/\s+/g, "-")}`}
                              className="block p-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              {sub}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Mobile Navigation Links */}
                <div className="flex flex-col space-y-2">
                  <Link href="/courses" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-sm">
                      All Courses
                    </Button>
                  </Link>
                  <Link href="/become-instructor" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-sm">
                      Become an Instructor
                    </Button>
                  </Link>
                  <Link href="/contact" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-start text-sm">
                      Contact
                    </Button>
                  </Link>
                </div>

                {/* Mobile Auth Buttons */}
                {!loading && (
                  <>
                    {!user ? (
                      <div className="flex flex-col space-y-2 pt-4 border-t border-slate-200">
                        <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                          <Button variant="outline" className="w-full text-sm">
                            Log in
                          </Button>
                        </Link>
                        <Link href="/signup" onClick={() => setIsMenuOpen(false)}>
                          <Button className="w-full bg-black hover:bg-gray-800 text-white text-sm">
                            Sign up
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-2 pt-4 border-t border-slate-200">
                        {user.role === 'tutor' && (
                          <Link href="/dashboard/tutor" onClick={() => setIsMenuOpen(false)}>
                            <Button variant="outline" className="w-full justify-start text-sm">
                              Tutor Dashboard
                            </Button>
                          </Link>
                        )}
                        {user.role === 'student' && (
                          <Link href="/dashboard/student" onClick={() => setIsMenuOpen(false)}>
                            <Button variant="outline" className="w-full justify-start text-sm">
                              Student Dashboard
                            </Button>
                          </Link>
                        )}
                        <Link href="/cart" onClick={() => setIsMenuOpen(false)}>
                          <Button variant="ghost" className="w-full justify-start text-sm">
                            <ShoppingCart className="h-4 w-4 mr-2" />
                            Cart
                          </Button>
                        </Link>
                        <Button 
                          variant="ghost" 
                          className="w-full justify-start text-red-600 text-sm"
                          onClick={() => {
                            handleSignOut();
                            setIsMenuOpen(false);
                          }}
                        >
                          Sign Out
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}