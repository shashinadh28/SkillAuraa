"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, BookmarkPlus, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface CourseWishlistProps {
  courseId: string;
  isWishlisted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'button';
}

export function CourseWishlist({
  courseId,
  isWishlisted = false,
  size = 'md',
  variant = 'icon'
}: CourseWishlistProps) {
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [isLoading, setIsLoading] = useState(false);

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleToggleWishlist = async () => {
    setIsLoading(true);
    try {
      // TODO: Implement actual wishlist API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setWishlisted(!wishlisted);
      
      if (!wishlisted) {
        toast.success('Added to wishlist', {
          description: 'You can find this course in your wishlist',
          icon: <Heart className="w-4 h-4 fill-current text-red-500" />
        });
      } else {
        toast.info('Removed from wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === 'icon') {
    return (
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={handleToggleWishlist}
        disabled={isLoading}
        className="p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-colors shadow-md disabled:opacity-50"
      >
        <Heart
          className={`${iconSizes[size]} transition-all duration-300 ${
            wishlisted 
              ? 'text-red-500 fill-current' 
              : 'text-gray-600 hover:text-red-500'
          }`}
        />
      </motion.button>
    );
  }

  return (
    <Button
      variant={wishlisted ? 'default' : 'outline'}
      size={size}
      onClick={handleToggleWishlist}
      disabled={isLoading}
      className={`gap-2 transition-all duration-300 ${
        wishlisted 
          ? 'bg-red-500 hover:bg-red-600 text-white' 
          : 'border-2 hover:border-red-500 hover:text-red-500'
      }`}
    >
      {wishlisted ? (
        <>
          <Check className={iconSizes[size]} />
          <span>Wishlisted</span>
        </>
      ) : (
        <>
          <BookmarkPlus className={iconSizes[size]} />
          <span>Add to Wishlist</span>
        </>
      )}
    </Button>
  );
}


