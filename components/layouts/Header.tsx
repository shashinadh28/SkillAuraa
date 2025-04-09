import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import {
    Menu,
    X,
    ChevronDown,
    Bell,
} from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { NotificationBell } from '@/components/notifications/NotificationBell';

// Styled component for the search bar
const StyledSearchWrapper = styled.div`
  .container-input {
    position: relative;
  }

  .input {
    width: 150px;
    padding: 10px 0px 10px 40px;
    border-radius: 9999px;
    border: solid 1px #333;
    transition: all .2s ease-in-out;
    outline: none;
    opacity: 0.8;
  }

  .container-input svg {
    position: absolute;
    top: 50%;
    left: 10px;
    transform: translate(0, -50%);
  }

  .input:focus {
    opacity: 1;
    width: 250px;
  }
`;

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();
    const { user } = useAuth();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        
        // Debug mobile buttons after component mounts
        setTimeout(() => {
            const mobileLoginButton = document.querySelector('.mobile-login-button');
            const mobileSignupButton = document.querySelector('.mobile-signup-button');
            
            if (mobileLoginButton) {
                console.log('Mobile login button found');
                mobileLoginButton.addEventListener('click', () => {
                    console.log('Mobile login button clicked via direct listener');
                });
            } else {
                console.log('Mobile login button not found in DOM');
            }
            
            if (mobileSignupButton) {
                console.log('Mobile signup button found');
                mobileSignupButton.addEventListener('click', () => {
                    console.log('Mobile signup button clicked via direct listener');
                });
            } else {
                console.log('Mobile signup button not found in DOM');
            }
        }, 2000);
        
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        // Implement your search functionality here
        console.log("Searching for:", searchQuery);
        // Optionally navigate to search results page
        // router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    };

    const handleNavigateToLogin = () => {
        console.log('Navigating to login page');
        setIsMobileMenuOpen(false); // Close mobile menu before navigation
        router.push('/login');
    };

    const handleNavigateToRegister = () => {
        console.log('Navigating to register page');
        setIsMobileMenuOpen(false); // Close mobile menu before navigation
        router.push('/register');
    };

    // Alternative navigation methods for mobile
    const handleMobileLogin = () => {
        console.log('Mobile navigation to login page');
        setIsMobileMenuOpen(false);
        // Try direct navigation if the router is having issues
        window.location.href = '/login';
    };

    const handleMobileRegister = () => {
        console.log('Mobile navigation to register page');
        setIsMobileMenuOpen(false);
        // Try direct navigation if the router is having issues
        window.location.href = '/register';
    };

    const navigation = [
        {
            name: 'Courses',
            submenu: ['Web Development', 'Data Science', 'Design', 'Business', 'Marketing']
        },
        {
            name: 'Resources',
            submenu: ['Blog', 'Tutorials', 'Workshops', 'Community']
        },
        {
            name: 'About',
            submenu: ['Our Story', 'Instructors', 'Careers', 'Contact']
        }
    ];

    return (
        <header className="fixed w-full z-50 bg-white shadow-md">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <motion.div
                        className="text-2xl font-bold" 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="text-primary">
                            <Image src="/images/moonglade-logo-main.png" alt="Logo" width={200} height={140} />
                        </span>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-8">
                        {navigation.map((item) => (
                            <div key={item.name} className="relative group">
                                <button
                                    className="flex items-center space-x-1 py-2 text-gray-700"
                                >
                                    <span>{item.name}</span>
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                                <div className="absolute top-full left-0 hidden group-hover:block">
                                    <div className="bg-white py-2 rounded-lg shadow-lg w-48">
                                        {item.submenu.map((subitem) => (
                                            <a
                                                key={subitem}
                                                href="#"
                                                className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                                            >
                                                {subitem}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </nav>

                    {/* Right Section */}
                    <div className="hidden lg:flex items-center space-x-6">
                        {/* UI Verse Search Bar */}
                        <StyledSearchWrapper>
                            <form onSubmit={handleSearch}>
                                <div className="container-input">
                                    <input 
                                        type="text" 
                                        placeholder="Search" 
                                        name="text" 
                                        className="input"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)} 
                                    />
                                    <svg fill="#000000" width="20px" height="20px" viewBox="0 0 1920 1920" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M790.588 1468.235c-373.722 0-677.647-303.924-677.647-677.647 0-373.722 303.925-677.647 677.647-677.647 373.723 0 677.647 303.925 677.647 677.647 0 373.723-303.924 677.647-677.647 677.647Zm596.781-160.715c120.396-138.692 193.807-319.285 193.807-516.932C1581.176 354.748 1226.428 0 790.588 0S0 354.748 0 790.588s354.748 790.588 790.588 790.588c197.647 0 378.24-73.411 516.932-193.807l516.028 516.142 79.963-79.963-516.142-516.028Z" fillRule="evenodd" />
                                    </svg>
                                </div>
                            </form>
                        </StyledSearchWrapper>

                        {user ? (
                            <>
                                <NotificationBell />
                                <motion.button
                                    className="bg-primary text-white px-6 py-2 rounded-lg"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => router.push('/dashboard')}
                                >
                                    Dashboard
                                </motion.button>
                            </>
                        ) : (
                            <>
                                <motion.button
                                    className="bg-primary text-white px-6 py-2 rounded-lg"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleNavigateToRegister}
                                >
                                    Sign Up
                                </motion.button>

                                <motion.button
                                    className='bg-white text-primary px-6 py-2 rounded-lg border border-primary'
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleNavigateToLogin}
                                >
                                    Log in
                                </motion.button>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="lg:hidden"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? (
                            <X className="w-6 h-6 text-gray-700" />
                        ) : (
                            <Menu className="w-6 h-6 text-gray-700" />
                        )}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <motion.div
                        className="lg:hidden bg-white"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        <div className="px-4 py-6 space-y-4">
                            {/* UI Verse Search Bar for Mobile */}
                            <StyledSearchWrapper>
                                <form onSubmit={handleSearch}>
                                    <div className="container-input">
                                        <input 
                                            type="text" 
                                            placeholder="Search" 
                                            name="text" 
                                            className="input w-full"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)} 
                                        />
                                        <svg fill="#000000" width="20px" height="20px" viewBox="0 0 1920 1920" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M790.588 1468.235c-373.722 0-677.647-303.924-677.647-677.647 0-373.722 303.925-677.647 677.647-677.647 373.723 0 677.647 303.925 677.647 677.647 0 373.723-303.924 677.647-677.647 677.647Zm596.781-160.715c120.396-138.692 193.807-319.285 193.807-516.932C1581.176 354.748 1226.428 0 790.588 0S0 354.748 0 790.588s354.748 790.588 790.588 790.588c197.647 0 378.24-73.411 516.932-193.807l516.028 516.142 79.963-79.963-516.142-516.028Z" fillRule="evenodd" />
                                        </svg>
                                    </div>
                                </form>
                            </StyledSearchWrapper>

                            {navigation.map((item) => (
                                <div key={item.name} className="space-y-2">
                                    <div className="font-semibold text-gray-700">{item.name}</div>
                                    <div className="pl-4 space-y-2">
                                        {item.submenu.map((subitem) => (
                                            <a
                                                key={subitem}
                                                href="#"
                                                className="block text-gray-600 hover:text-primary"
                                            >
                                                {subitem}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ))}

                            {/* Mobile buttons */}
                            <div className="flex flex-col space-y-3 mt-4">
                                {user ? (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <button 
                                                className="text-gray-700"
                                                onClick={() => router.push('/dashboard')}
                                            >
                                                Dashboard
                                            </button>
                                            <NotificationBell />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <button 
                                            className="bg-primary text-white px-4 py-2 rounded-lg mobile-signup-button"
                                            onClick={handleMobileRegister}
                                        >
                                            Sign Up
                                        </button>
                                        <button 
                                            className="bg-white text-primary px-4 py-2 rounded-lg border border-primary mobile-login-button"
                                            onClick={handleMobileLogin}
                                        >
                                            Log in
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </header>
    );
};

export { Header };