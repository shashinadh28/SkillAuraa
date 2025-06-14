import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Globe,
  BookOpen,
  Users,
  Award,
  TrendingUp,
  ArrowRight,
  Heart,
  Smartphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Top section with newsletter */}
      <div className="border-b border-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h3 className="text-3xl md:text-4xl font-black mb-4">
                Start Your Learning Journey{" "}
                <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  Today
                </span>
              </h3>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join millions of learners and get access to high-quality courses from expert instructors
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <Input 
                  type="email" 
                  placeholder="Enter your email address"
                  className="h-12 bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 focus:border-blue-500 rounded-lg"
                />
                <Button className="btn-primary-gradient h-12 px-8">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
              <p className="text-sm text-gray-400 mt-4">
                ✓ Free to start • ✓ Cancel anytime • ✓ 30-day money-back guarantee
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 mb-12">
          
          {/* Company Info - Spanning 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                MG
              </div>
              <div>
                <span className="text-2xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  MoonGlade
                </span>
                <div className="text-xs text-gray-400 font-medium -mt-1">
                  Learn • Grow • Succeed
                </div>
              </div>
            </Link>
            <p className="text-gray-300 leading-relaxed max-w-md">
              Empowering learners worldwide with quality education, practical skills, and 
              expert guidance to achieve their professional goals.
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-4">
              {[
                { icon: Facebook, href: "https://www.facebook.com/people/Moonglade-TECH/61574159473571/", label: "Facebook" },
                { icon: Twitter, href: "https://x.com/MoongladeT30693", label: "Twitter" },
                { icon: Instagram, href: "https://www.instagram.com/moongladetech/", label: "Instagram" },
                { icon: Linkedin, href: "https://www.linkedin.com/company/moonglade-tech/", label: "LinkedIn" },
                { icon: Youtube, href: "https://www.youtube.com/channel/UCvbreV8zy5Zc2Ye6NaSUjsw", label: "YouTube" }
              ].map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400">50M+</div>
                <div className="text-xs text-gray-400">Happy Students</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400">200K+</div>
                <div className="text-xs text-gray-400">Expert Courses</div>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Top Categories</h4>
            <ul className="space-y-3">
              {[
                { name: "Web Development", count: "2.5M+" },
                { name: "Data Science", count: "1.8M+" },
                { name: "Mobile Development", count: "1.2M+" },
                { name: "UI/UX Design", count: "950K+" },
                { name: "Digital Marketing", count: "850K+" },
                { name: "Business Strategy", count: "700K+" }
              ].map((category) => (
                <li key={category.name}>
                  <Link 
                    href={`/courses?category=${category.name.toLowerCase().replace(/\s+/g, "-")}`}
                    className="flex items-center justify-between text-gray-400 hover:text-blue-400 transition-colors group"
                  >
                    <span className="group-hover:translate-x-1 transition-transform duration-200">
                      {category.name}
                    </span>
                    <span className="text-xs text-gray-500">{category.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { name: "All Courses", href: "/courses" },
                { name: "Become Instructor", href: "/become-instructor" },
                { name: "Success Stories", href: "/success-stories" },
                { name: "Corporate Training", href: "/business" },
                { name: "Mobile App", href: "/mobile" },
                { name: "Gift Cards", href: "/gift" }
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors hover:translate-x-1 transform duration-200 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Support</h4>
            <ul className="space-y-3">
              {[
                { name: "Help Center", href: "/help" },
                { name: "Contact Us", href: "/contact" },
                { name: "Terms of Service", href: "/terms" },
                { name: "Privacy Policy", href: "/privacy" },
                { name: "Cookie Policy", href: "/cookies" },
                { name: "Accessibility", href: "/accessibility" }
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors hover:translate-x-1 transform duration-200 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold mb-6 text-white">Contact</h4>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3 text-gray-400">
                <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail className="w-3 h-3" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Email</div>
                  <a href="mailto:moongladetech.info@gmail.com" className="text-sm hover:text-blue-400 transition-colors">
                    moongladetech.info@gmail.com
                  </a>
                </div>
              </li>
              <li className="flex items-start space-x-3 text-gray-400">
                <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Phone className="w-3 h-3" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Phone</div>
                  <a href="tel:+919030840808" className="text-sm hover:text-blue-400 transition-colors">
                    +91 90308 40808
                  </a>
                </div>
              </li>
              <li className="flex items-start space-x-3 text-gray-400">
                <div className="w-6 h-6 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-3 h-3" />
                </div>
                <div>
                  <div className="text-sm font-medium text-white">Location</div>
                  <span className="text-sm">Hyderabad, Telangana 500072</span>
                </div>
              </li>
            </ul>

            {/* Language Selector */}
            <div className="mt-6 pt-4 border-t border-gray-800">
              <Button variant="outline" size="sm" className="w-full border-gray-700 text-gray-400 hover:text-white hover:border-gray-600">
                <Globe className="w-4 h-4 mr-2" />
                English (US)
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 text-gray-400 text-sm mb-4 md:mb-0">
              <span>© 2024 MoonGlade, Inc. Made with</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>in India</span>
            </div>
            
            <div className="flex flex-wrap items-center space-x-6 text-sm text-gray-400">
              <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="/sitemap" className="hover:text-white transition-colors">Sitemap</Link>
              <div className="flex items-center space-x-2">
                <span>Available on:</span>
                <div className="flex space-x-2">
                  <div className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center">
                    <Smartphone className="w-3 h-3" />
                  </div>
                  <div className="w-6 h-6 rounded bg-gray-800 flex items-center justify-center">
                    <Globe className="w-3 h-3" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
