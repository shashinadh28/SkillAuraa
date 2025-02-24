"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizzes } from '@/hooks/use-quizzes';
import { QuizQuestion } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const questionSchema = z.object({
  question: z.string().min(1, 'Question is required'),
  type: z.enum(['single', 'multiple']),
  options: z.array(z.string()).min(2, 'At least 2 options are required'),
  correctAnswers: z.array(z.number()).min(1, 'At least one correct answer is required'),
  points: z.number().min(1, 'Points must be at least 1'),
});

const quizSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  passingScore: z.number().min(1, 'Passing score must be at least 1'),
  timeLimit: z.number().optional(),
  questions: z.array(questionSchema),
});

type QuizForm = z.infer<typeof quizSchema>;

export default function QuizBuilder({ params }: { params: { courseId: string, moduleId: string } }) {
  const router = useRouter();
  const { createQuiz } = useQuizzes();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Partial<QuizQuestion>>({
    type: 'single',
    options: [''],
    correctAnswers: [],
    points: 1,
  });

  const form = useForm<QuizForm>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: '',
      description: '',
      passingScore: 70,
      questions: [],
    },
  });

  const addOption = () => {
    setCurrentQuestion({
      ...currentQuestion,
      options: [...(currentQuestion.options || []), ''],
    });
  };

  const removeOption = (index: number) => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions.splice(index, 1);
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...(currentQuestion.options || [])];
    newOptions[index] = value;
    setCurrentQuestion({
      ...currentQuestion,
      options: newOptions,
    });
  };

  const toggleCorrectAnswer = (index: number) => {
    const currentAnswers = currentQuestion.correctAnswers || [];
    if (currentQuestion.type === 'single') {
      setCurrentQuestion({
        ...currentQuestion,
        correctAnswers: [index],
      });
    } else {
      const newAnswers = currentAnswers.includes(index)
        ? currentAnswers.filter(a => a !== index)
        : [...currentAnswers, index];
      setCurrentQuestion({
        ...currentQuestion,
        correctAnswers: newAnswers,
      });
    }
  };

  const addQuestion = () => {
    if (!currentQuestion.question || !currentQuestion.options?.length) {
      toast.error('Please fill in all question fields');
      return;
    }

    setQuestions([...questions, currentQuestion as QuizQuestion]);
    setCurrentQuestion({
      type: 'single',
      options: [''],
      correctAnswers: [],
      points: 1,
    });
  };

  const removeQuestion = (index: number) => {
    const newQuestions = [...questions];
    newQuestions.splice(index, 1);
    setQuestions(newQuestions);
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(questions);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setQuestions(items);
  };

  const onSubmit = async (data: QuizForm) => {
    try {
      if (questions.length === 0) {
        toast.error('Please add at least one question');
        return;
      }

      await createQuiz(params.courseId, params.moduleId, {
              title: data.title,
              description: data.description,
              passingScore: data.passingScore,
              timeLimit: data.timeLimit,
              moduleId: params.courseId,
            }, questions);

      toast.success('Quiz created successfully');
      router.push(`/dashboard/tutor/courses/${params.courseId}/edit`);
    } catch (error) {
      toast.error('Failed to create quiz');
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Create Quiz</h1>
          <p className="text-muted-foreground">
            Add questions and configure quiz settings
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Quiz Details</CardTitle>
                <CardDescription>
                  Set up the basic information for your quiz
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quiz Title</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="passingScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Passing Score (%)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="100"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeLimit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Limit (minutes, optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Questions</CardTitle>
                <CardDescription>
                  Add and manage quiz questions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="questions">
                    {(provided) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="space-y-4"
                      >
                        {questions.map((question, index) => (
                          <Draggable
                            key={index}
                            draggableId={`question-${index}`}
                            index={index}
                          >
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                className="border rounded-lg p-4 bg-white"
                              >
                                <div className="flex items-center justify-between mb-4">
                                  <div
                                    {...provided.dragHandleProps}
                                    className="flex items-center gap-2"
                                  >
                                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                                    <h3 className="font-medium">
                                      Question {index + 1}
                                    </h3>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeQuestion(index)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                                <div className="space-y-2">
                                  <p className="font-medium">{question.question}</p>
                                  <div className="space-y-1">
                                    {question.options.map((option, optionIndex) => (
                                      <div
                                        key={optionIndex}
                                        className="flex items-center gap-2"
                                      >
                                        <input
                                          type={question.type === 'single' ? 'radio' : 'checkbox'}
                                          checked={question.correctAnswers.includes(optionIndex)}
                                          readOnly
                                          className="h-4 w-4"
                                        />
                                        <span>{option}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    Points: {question.points} | Type: {question.type}
                                  </div>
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

                <Card>
                  <CardHeader>
                    <CardTitle>Add New Question</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <FormLabel>Question</FormLabel>
                      <Textarea
                        value={currentQuestion.question || ''}
                        onChange={(e) =>
                          setCurrentQuestion({
                            ...currentQuestion,
                            question: e.target.value,
                          })
                        }
                        placeholder="Enter your question"
                      />
                    </div>

                    <div>
                      <FormLabel>Question Type</FormLabel>
                      <Select
                        value={currentQuestion.type}
                        onValueChange={(value: 'single' | 'multiple') =>
                          setCurrentQuestion({
                            ...currentQuestion,
                            type: value,
                            correctAnswers: [],
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single">Single Choice</SelectItem>
                          <SelectItem value="multiple">Multiple Choice</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <FormLabel>Points</FormLabel>
                      <Input
                        type="number"
                        min="1"
                        value={currentQuestion.points}
                        onChange={(e) =>
                          setCurrentQuestion({
                            ...currentQuestion,
                            points: parseInt(e.target.value),
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <FormLabel>Options</FormLabel>
                      {currentQuestion.options?.map((option, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <input
                            type={currentQuestion.type === 'single' ? 'radio' : 'checkbox'}
                            checked={currentQuestion.correctAnswers?.includes(index)}
                            onChange={() => toggleCorrectAnswer(index)}
                            className="h-4 w-4"
                          />
                          <Input
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            placeholder={`Option ${index + 1}`}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOption(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addOption}
                      >
                        <Plus className="h-4 w-4 mr-2" /> Add Option
                      </Button>
                    </div>

                    <Button
                      type="button"
                      onClick={addQuestion}
                      className="w-full"
                    >
                      Add Question
                    </Button>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit">Create Quiz</Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}