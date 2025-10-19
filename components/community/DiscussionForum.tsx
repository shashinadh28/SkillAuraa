"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  ThumbsUp,
  Eye,
  Pin,
  Lock,
  CheckCircle,
  MoreVertical,
  Send,
  Filter,
  TrendingUp,
  Clock,
  Star,
  Award
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorRole: 'student' | 'tutor' | 'admin';
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: Date;
  updatedAt?: Date;
  isPinned: boolean;
  isLocked: boolean;
  isSolved: boolean;
  views: number;
  likes: number;
  replies: number;
}

interface DiscussionForumProps {
  courseId: string;
  posts: ForumPost[];
  currentUserId?: string;
}

export function DiscussionForum({ 
  courseId, 
  posts, 
  currentUserId 
}: DiscussionForumProps) {
  const [sortBy, setSortBy] = useState('recent');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const handleCreatePost = () => {
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    // TODO: Implement post creation API call
    toast.success('Post created successfully!');
    setShowNewPost(false);
    setNewPostTitle('');
    setNewPostContent('');
  };

  const handleLikePost = (postId: string) => {
    // TODO: Implement like functionality
    toast.success('Post liked!');
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'tutor':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Award className="w-3 h-3" />;
      case 'tutor':
        return <Star className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const filteredPosts = posts
    .filter(post => {
      if (filterCategory !== 'all' && post.category !== filterCategory) return false;
      if (searchQuery && !post.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'popular':
          return b.likes - a.likes;
        case 'replies':
          return b.replies - a.replies;
        default:
          return 0;
      }
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-border/50 shadow-lg bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">Discussion Forum</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Connect with fellow learners and instructors
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowNewPost(!showNewPost)}
              className="bg-primary hover:bg-primary/90"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              New Post
            </Button>
          </div>
        </CardHeader>

        {/* New Post Form */}
        {showNewPost && (
          <CardContent className="space-y-4 border-t border-border/30 pt-6">
            <Input
              placeholder="Post title..."
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
              className="border-border focus:border-primary"
            />
            <Textarea
              placeholder="Share your thoughts, ask a question..."
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              rows={4}
              className="resize-none border-border focus:border-primary"
            />
            <div className="flex gap-3">
              <Button
                onClick={handleCreatePost}
                className="bg-primary hover:bg-primary/90"
              >
                <Send className="w-4 h-4 mr-2" />
                Post
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowNewPost(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search discussions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-12"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[200px] h-12">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="questions">Questions</SelectItem>
            <SelectItem value="resources">Resources</SelectItem>
            <SelectItem value="feedback">Feedback</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-[200px] h-12">
            <TrendingUp className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="popular">Most Popular</SelectItem>
            <SelectItem value="replies">Most Replies</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post, index) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
          >
            <Card className="border-border/50 hover:shadow-lg transition-all duration-300 bg-white group cursor-pointer">
              <CardContent className="p-6">
                <div className="flex gap-4">
                  {/* Avatar */}
                  <Avatar className="h-12 w-12 flex-shrink-0">
                    <AvatarImage src={post.authorAvatar} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {post.authorName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-3">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-foreground">
                            {post.authorName}
                          </span>
                          <Badge className={`${getRoleColor(post.authorRole)} text-xs`}>
                            {getRoleIcon(post.authorRole)}
                            <span className="ml-1 capitalize">{post.authorRole}</span>
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(post.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>

                        {/* Title with badges */}
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          {post.isPinned && (
                            <Pin className="w-4 h-4 text-primary fill-current" />
                          )}
                          {post.isLocked && (
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          )}
                          <h3 className="font-bold text-lg group-hover:text-primary transition-colors duration-300 flex-1">
                            {post.title}
                          </h3>
                          {post.isSolved && (
                            <Badge className="bg-green-100 text-green-700 border-green-200">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Solved
                            </Badge>
                          )}
                        </div>

                        {/* Content Preview */}
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3">
                          {post.content}
                        </p>

                        {/* Tags */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {post.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="outline"
                              className="text-xs bg-muted hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* Actions Menu */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Edit Post</DropdownMenuItem>
                          <DropdownMenuItem>Pin Post</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">
                            Delete Post
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-sm text-muted-foreground pt-3 border-t border-border/30">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikePost(post.id)}
                        className="gap-2 hover:text-primary"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>{post.likes}</span>
                      </Button>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.replies} replies</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4" />
                        <span>{post.views} views</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Empty State */}
        {filteredPosts.length === 0 && (
          <Card className="border-border/50 bg-white">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No discussions yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Be the first to start a conversation!
              </p>
              <Button
                onClick={() => setShowNewPost(true)}
                className="bg-primary hover:bg-primary/90"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Create First Post
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


