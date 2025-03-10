import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Menu,
    X,
    ChevronDown,
    Search,
    Bell,
} from 'lucide-react';
import Image from 'next/image';

const Header = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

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
        <header className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-transparent'
            }`}>
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-20">
                    {/* Logo */}
                    <motion.div
                        className="text-2xl font-bold"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className={isScrolled ? 'text-primary' : 'text-white'}>
                            <Image src="/images/moonglade-logo-main.png" alt="Logo" width={200} height={140} />
                        </span>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-8">
                        {navigation.map((item) => (
                            <div key={item.name} className="relative group">
                                <button
                                    className={`flex items-center space-x-1 py-2 ${isScrolled ? 'text-gray-700' : 'text-white'
                                        }`}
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
                        <button className={`${isScrolled ? 'text-gray-700' : 'text-white'
                            }`}>
                            <Search className="w-5 h-5" />
                        </button>
                        <button className={`${isScrolled ? 'text-gray-700' : 'text-white'
                            }`}>
                            <Bell className="w-5 h-5" />
                        </button>
                        <motion.button
                            className="bg-primary text-white px-6 py-2 rounded-lg"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { router.push('/register') }}
                        >
                            Sign In
                        </motion.button>

                        <motion.button
                            className='bg-white text-primary px-6 py-2 rounded-lg'
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { router.push('/login') }}
                        >
                            Log in
                        </motion.button>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="lg:hidden"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? (
                            <X className={`w-6 h-6 ${isScrolled ? 'text-gray-700' : 'text-white'}`} />
                        ) : (
                            <Menu className={`w-6 h-6 ${isScrolled ? 'text-gray-700' : 'text-white'}`} />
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
                            <div className="pt-4">
                                <button className="w-full bg-primary text-white px-6 py-2 rounded-lg"
                                    onClick={() => { router.push('/register') }}
                                >
                                    Sign In
                                </button>
                            </div>
                            <div className="pt-4">
                                <button className="w-full bg-white text-primary px-6 py-2 rounded-lg border-2 border-primary"
                                    onClick={() => { router.push('/login') }}
                                >
                                    Log in
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </header>
    );
};


export { Header };