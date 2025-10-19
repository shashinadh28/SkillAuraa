"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  Flag,
  MoreVertical,
  Edit,
  Trash2,
  CheckCircle
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: Date;
  helpful: number;
  notHelpful: number;
  verified: boolean;
}

interface CourseReviewsProps {
  courseId: string;
  reviews: Review[];
  averageRating: number;
  totalReviews: number;
  userHasReviewed?: boolean;
}

export function CourseReviews({
  courseId,
  reviews,
  averageRating,
  totalReviews,
  userHasReviewed = false
}: CourseReviewsProps) {
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Calculate rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => {
    const count = reviews.filter(r => r.rating === rating).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { rating, count, percentage };
  });

  const handleSubmitReview = async () => {
    // TODO: Implement review submission
    console.log('Submit review:', { rating: selectedRating, text: reviewText });
    setShowReviewForm(false);
    setSelectedRating(0);
    setReviewText('');
  };

  const handleHelpful = (reviewId: string, helpful: boolean) => {
    // TODO: Implement helpful/not helpful functionality
    console.log('Mark review:', reviewId, helpful ? 'helpful' : 'not helpful');
  };

  return (
    <div className="space-y-8">
      {/* Rating Overview */}
      <Card className="border-border/50 shadow-lg bg-white">
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Average Rating */}
            <div className="space-y-4">
              <div className="flex items-end gap-4">
                <span className="text-6xl font-black text-foreground">
                  {averageRating.toFixed(1)}
                </span>
                <div className="flex flex-col pb-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-6 h-6 ${
                          star <= Math.round(averageRating)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground mt-1">
                    {totalReviews.toLocaleString()} ratings
                  </span>
                </div>
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="space-y-3">
              {ratingDistribution.map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 min-w-[80px]">
                    <span className="text-sm font-medium text-foreground w-4">
                      {rating}
                    </span>
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  </div>
                  <Progress value={percentage} className="h-2 flex-1" />
                  <span className="text-sm text-muted-foreground min-w-[40px] text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Add Review Button */}
          {!userHasReviewed && !showReviewForm && (
            <Button
              onClick={() => setShowReviewForm(true)}
              className="w-full mt-6 bg-primary hover:bg-primary/90 text-white"
            >
              <Star className="w-4 h-4 mr-2" />
              Write a Review
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Review Form */}
      <AnimatePresence>
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-primary/20 shadow-lg bg-white">
              <CardHeader>
                <CardTitle>Share Your Experience</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Star Rating Input */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Rate this course
                  </span>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <motion.button
                        key={star}
                        type="button"
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setSelectedRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 transition-colors duration-200 ${
                            star <= (hoverRating || selectedRating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Review Text */}
                <Textarea
                  placeholder="Share your thoughts about this course..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                  className="resize-none border-border focus:border-primary"
                />

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleSubmitReview}
                    disabled={!selectedRating || !reviewText.trim()}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white"
                  >
                    Submit Review
                  </Button>
                  <Button
                    onClick={() => {
                      setShowReviewForm(false);
                      setSelectedRating(0);
                      setReviewText('');
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-foreground">Student Reviews</h3>
        {reviews.length === 0 ? (
          <Card className="border-border/50 bg-white">
            <CardContent className="p-12 text-center">
              <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                No reviews yet. Be the first to review this course!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Card className="border-border/50 hover:shadow-lg transition-all duration-300 bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      {/* User Info */}
                      <div className="flex gap-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={review.userAvatar} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {review.userName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {review.userName}
                            </span>
                            {review.verified && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>

                          {/* Rating Stars */}
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`w-4 h-4 ${
                                    star <= review.rating
                                      ? 'text-yellow-400 fill-current'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-muted-foreground">
                              {new Date(review.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </span>
                          </div>

                          {/* Review Text */}
                          <p className="text-foreground leading-relaxed">
                            {review.comment}
                          </p>

                          {/* Helpful Actions */}
                          <div className="flex items-center gap-4 pt-2">
                            <span className="text-sm text-muted-foreground">
                              Was this helpful?
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleHelpful(review.id, true)}
                              className="text-muted-foreground hover:text-primary gap-2"
                            >
                              <ThumbsUp className="w-4 h-4" />
                              <span>{review.helpful}</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleHelpful(review.id, false)}
                              className="text-muted-foreground hover:text-primary gap-2"
                            >
                              <ThumbsDown className="w-4 h-4" />
                              <span>{review.notHelpful}</span>
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Review Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Review
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Review
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Flag className="w-4 h-4 mr-2" />
                            Report Review
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


