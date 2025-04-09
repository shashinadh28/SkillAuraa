"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useModules } from '@/hooks/use-modules';
import { useQuizzes } from '@/hooks/use-quizzes';
import { Course, Module, ModuleContent, Quiz, QuizQuestion } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { toast } from 'sonner';
import {
  Video,
  FileText,
  ListChecks,
  Grip,
  Pencil,
  Trash2,
  Plus,
  PlayCircle,
  FileQuestion
} from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import Link from 'next/link';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function EditCoursePage({ params }: { params: { courseId: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getCourse, updateCourse } = useCourses();
  const {
    getModules,
    createModule,
    deleteModule,
    addContent,
    updateContent,
    deleteContent,
    reorderContents
  } = useModules();
  const { createQuiz, updateQuiz, deleteQuiz } = useQuizzes();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [isAddingModule, setIsAddingModule] = useState(false);
  const [isAddingContent, setIsAddingContent] = useState(false);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [selectedContent, setSelectedContent] = useState<ModuleContent | null>(null);
  const [newModule, setNewModule] = useState({
    title: '',
    description: '',
  });
  const [newContent, setNewContent] = useState<{
    moduleId: string;
    title: string;
    type: 'text' | 'video' | 'quiz';
    content: string;
    description?: string;
    videoFile: File | null;
  }>({
    moduleId: '',
    title: '',
    type: 'text',
    content: '',
    description: '',
    videoFile: null,
  });
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);

  useEffect(() => {
    loadCourseData();
  }, [params.courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const courseData = await getCourse(params.courseId);
      const moduleData = await getModules(params.courseId);

      setCourse(courseData);
      setModules(moduleData || []);
    } catch (error) {
      toast.error('Failed to load course data');
      router.push('/dashboard/tutor/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleAddModule = async () => {
    try {
      if (!newModule.title || !newModule.description) {
        toast.error('Please fill in all required fields');
        return;
      }

      await createModule(params.courseId, {
        ...newModule,
        order: modules.length,
      });

      await loadCourseData();
      setIsAddingModule(false);
      setNewModule({ title: '', description: '' });
      toast.success('Module added successfully');
    } catch (error) {
      console.error('Error adding module:', error);
      toast.error('Failed to add module');
    }
  };

  const handleAddContent = async () => {
    try {
      if (!newContent.title || !newContent.content || !selectedModule) {
        toast.error('Please fill in all required fields');
        return;
      }

      const contentData = {
        moduleId: selectedModule.id,
        title: newContent.title,
        type: newContent.type,
        content: newContent.content,
        order: selectedModule.contents?.length || 0,
      };

      await addContent(params.courseId, selectedModule.id, contentData, newContent.videoFile || undefined);
      await loadCourseData();
      setIsAddingContent(false);
      setNewContent({
        moduleId: '',
        title: '',
        type: 'text',
        content: '',
        videoFile: null,
      });
      toast.success('Content added successfully');
    } catch (error) {
      toast.error('Failed to add content');
    }
  };

  const handleEditContent = async () => {
    try {
      if (!selectedContent || !selectedModule) {
        toast.error('Please fill in all required fields');
        return;
      }

      const contentData = {
        title: selectedContent.title,
        type: selectedContent.type,
        content: selectedContent.content,
      };

      await updateContent(params.courseId, selectedModule.id, selectedContent.id, contentData);
      await loadCourseData();
      setIsEditingContent(false);
      setSelectedContent(null);
      toast.success('Content updated successfully');
    } catch (error) {
      toast.error('Failed to update content');
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    try {
      await deleteModule(params.courseId, moduleId);
      await loadCourseData();
      toast.success('Module deleted successfully');
    } catch (error) {
      toast.error('Failed to delete module');
    }
  };

  const handleDeleteContent = async (contentId: string, type: string, contentUrl?: string) => {
    try {
      await deleteContent(params.courseId, contentId, type, contentUrl || '');
      await loadCourseData();
      toast.success('Content deleted successfully');
    } catch (error) {
      toast.error('Failed to delete content');
    }
  };

  const handleDragEnd = async (result: any) => {
    if (!result.destination || !result.source.droppableId) return;

    const moduleId = result.source.droppableId;
    const module = modules.find(m => m.id === moduleId);
    if (!module) return;

    const items = Array.from(module.contents || []);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    try {
      await reorderContents(params.courseId, moduleId, items.map(item => item.id));
      await loadCourseData();
    } catch (error) {
      toast.error('Failed to reorder content');
    }
  };

  const handleSubmitForApproval = async () => {
    try {
      setIsSubmitting(true);
      
      // Check if the course has at least one module
      if (!modules || modules.length === 0) {
        toast.error('You must add at least one module before submitting for approval');
        setIsSubmitting(false);
        return;
      }
      
      // Check if all modules have at least one content item
      const emptyModules = modules.filter(module => !module.contents || module.contents.length === 0);
      if (emptyModules.length > 0) {
        toast.error(`Module "${emptyModules[0].title}" has no content. All modules must have content.`);
        setIsSubmitting(false);
        return;
      }
      
      // Get tutor name from user object
      const tutorName = user?.name || 'Unknown Tutor';
      
      // Update course status to 'pending'
      await updateCourse(params.courseId, {
        status: 'pending',
        tutorName,
        modules: modules
      });
      
      toast.success('Course submitted for approval. You will be notified once it is reviewed.');
      router.push('/dashboard/tutor/courses');
    } catch (error) {
      console.error('Error submitting course for approval:', error);
      toast.error('Failed to submit course for approval');
    } finally {
      setIsSubmitting(false);
      setShowSubmitDialog(false);
    }
  };

  if (loading || !course) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Edit Course</h1>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => router.push('/dashboard/tutor/courses')}>
            Back to Courses
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button 
                disabled={loading || !course || course.status === 'pending' || course.status === 'approved'}
              >
                {course?.status === 'pending' && 'Under Review'}
                {course?.status === 'approved' && 'Approved'}
                {(course?.status === 'draft' || !course?.status) && 'Submit for Approval'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Submit Course for Approval</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to submit this course for approval? 
                  Once submitted, you won't be able to make further changes until it's reviewed by an admin.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleSubmitForApproval}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">{course.title}</h1>
            <p className="text-muted-foreground">Manage course content</p>
          </div>
          <Dialog open={isAddingModule} onOpenChange={setIsAddingModule}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Module
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Module</DialogTitle>
                <DialogDescription>
                  Create a new module for your course.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <Input
                    value={newModule.title}
                    onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
                    placeholder="Enter module title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <Textarea
                    value={newModule.description}
                    onChange={(e) => setNewModule({ ...newModule, description: e.target.value })}
                    placeholder="Enter module description"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddingModule(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleAddModule}>
                    Add Module
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {modules.map((module) => (
            <AccordionItem key={module.id} value={module.id} className="border rounded-lg">
              <AccordionTrigger className="px-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-semibold">{module.title}</h3>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-4">
                  <p className="text-muted-foreground">{module.description}</p>

                  <div className="flex justify-between items-center">
                    <div className='flex flex-row gap-5'>
                      <Dialog open={isAddingContent && selectedModule?.id === module.id}
                        onOpenChange={(open) => {
                          setIsAddingContent(open);
                          if (open) setSelectedModule(module);
                        }}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Plus className="mr-2 h-4 w-4" /> Add Content
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Module Content</DialogTitle>
                            <DialogDescription>
                              Add a new lesson, video, or quiz to this module.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="block text-sm font-medium mb-1">Content Type</label>
                              <Select
                                value={newContent.type}
                                onValueChange={(value: 'text' | 'video' | 'quiz') =>
                                  setNewContent({ ...newContent, type: value, content: '' })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select content type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="text">Text Lesson</SelectItem>
                                  <SelectItem value="video">Video</SelectItem>
                                  <SelectItem value="quiz">Quiz</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium mb-1">Title</label>
                              <Input
                                value={newContent.title}
                                onChange={(e) => setNewContent({ ...newContent, title: e.target.value })}
                                placeholder="Enter content title"
                              />
                            </div>
                            {newContent.type === 'text' && (
                              <div>
                                <label className="block text-sm font-medium mb-1">Content</label>
                                <Textarea
                                  value={newContent.content}
                                  onChange={(e) => setNewContent({ ...newContent, content: e.target.value })}
                                  placeholder="Enter lesson content"
                                  className="h-32"
                                />
                              </div>
                            )}
                            {newContent.type === 'video' && (
                              <div className="space-y-4">
                                <div>
                                  <label className="block text-sm font-medium mb-1">Video File</label>
                                  <Input
                                    type="file"
                                    accept="video/*"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        setNewContent({
                                          ...newContent,
                                          videoFile: file,
                                          content: file.name
                                        });
                                      }
                                    }}
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                                  <Textarea
                                    value={newContent.description || ''}
                                    onChange={(e) => setNewContent({ ...newContent, description: e.target.value })}
                                    placeholder="Add text content to display below the video"
                                    className="h-24"
                                  />
                                </div>
                              </div>
                            )}
                            {newContent.type === 'quiz' && (
                              <div>
                                <label className="block text-sm font-medium mb-1">Quiz Questions</label>
                                <Textarea
                                  value={newContent.content}
                                  onChange={(e) => setNewContent({ ...newContent, content: e.target.value })}
                                  placeholder="Enter quiz questions in JSON format"
                                  className="h-32"
                                />
                              </div>
                            )}
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                onClick={() => setIsAddingContent(false)}
                              >
                                Cancel
                              </Button>
                              <Button onClick={handleAddContent}>
                                Add Content
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/tutor/courses/${params.courseId}/edit/${module.id}/quiz`}>
                          <FileQuestion className="mr-2 h-4 w-4" /> Add Quiz
                        </Link>
                      </Button>
                    </div>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteModule(module.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId={module.id}>
                      {(provided) => (
                        <div
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className="space-y-2"
                        >
                          {module.contents?.map((content, index) => (
                            <Draggable key={content.id} draggableId={content.id} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="bg-white border rounded-md p-3 flex items-center justify-between"
                                >
                                  <div className="flex items-center space-x-3">
                                    <Grip className="h-4 w-4 text-muted-foreground" />
                                    {content.type === 'video' && <PlayCircle className="h-4 w-4" />}
                                    {content.type === 'text' && <FileText className="h-4 w-4" />}
                                    {content.type === 'quiz' && <FileQuestion className="h-4 w-4" />}
                                    <span>{content.title}</span>
                                  </div>
                                  <div className="flex space-x-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedContent(content);
                                        setSelectedModule(module);
                                        setIsEditingContent(true);
                                      }}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDeleteContent(content.id, content.type, content.content)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <Dialog open={isEditingContent} onOpenChange={setIsEditingContent}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Module Content</DialogTitle>
              <DialogDescription>
                Edit the content of this module.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Content Type</label>
                <Select
                  value={selectedContent?.type}
                  onValueChange={(value: 'text' | 'video' | 'quiz') =>
                    setSelectedContent(selectedContent ? { ...selectedContent, type: value, content: '' } : null)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Lesson</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <Input
                  value={selectedContent?.title}
                  onChange={(e) => setSelectedContent(selectedContent ? { ...selectedContent, title: e.target.value } : null)}
                  placeholder="Enter content title"
                />
              </div>

              {selectedContent?.type === 'text' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Content</label>
                  <Textarea
                    value={selectedContent?.content}
                    onChange={(e) => setSelectedContent(selectedContent ? { ...selectedContent, content: e.target.value } : null)}
                    placeholder="Enter lesson content"
                    className="h-32"
                  />
                </div>
              )}

              {selectedContent?.type === 'video' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Video File</label>
                    <Input
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSelectedContent(selectedContent ? {
                            ...selectedContent,
                            content: file.name
                          } : null);
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                    <Textarea
                      value={selectedContent?.description || ''}
                      onChange={(e) => setSelectedContent(selectedContent ?
                        { ...selectedContent, description: e.target.value } : null)}
                      placeholder="Add text content to display below the video"
                      className="h-24"
                    />
                  </div>
                </div>
              )}

              {selectedContent?.type === 'quiz' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Quiz Questions</label>
                  <Textarea
                    value={selectedContent?.content}
                    onChange={(e) => setSelectedContent({ ...selectedContent, content: e.target.value })}
                    placeholder="Enter quiz questions in JSON format"
                    className="h-32"
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditingContent(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleEditContent}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}