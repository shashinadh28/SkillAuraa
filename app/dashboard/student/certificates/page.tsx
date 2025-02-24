"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { Course } from '@/types/course';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Medal } from 'lucide-react';
import Image from 'next/image';

export default function CertificatesPage() {
  const { user } = useAuth();
  const { getEnrolledCourses } = useCourses();
  const [completedCourses, setCompletedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadCompletedCourses();
    }
  }, [user]);

  const loadCompletedCourses = async () => {
    try {
      setLoading(true);
      const enrolledCourses = await getEnrolledCourses(user!.id);
      const completed = enrolledCourses.filter(course => course.certificateUrl);
      setCompletedCourses(completed);
    } catch (error) {
      console.error('Error loading completed courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Your Certificates</h1>
        <p className="text-muted-foreground">
          View and download certificates for your completed courses
        </p>
      </div>

      {completedCourses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {completedCourses.map((course) => (
            <Card key={course.id} className="overflow-hidden">
              <div className="aspect-[16/9] relative bg-muted">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Medal className="h-16 w-16 text-yellow-400" />
                </div>
              </div>
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
                <CardDescription>
                  Completed Course
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" asChild>
                  <a href={course.certificateUrl} download>
                    <Download className="mr-2 h-4 w-4" />
                    Download Certificate
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Medal className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No certificates yet</h3>
          <p className="text-muted-foreground">
            Complete courses to earn certificates and showcase your achievements.
          </p>
        </div>
      )}
    </div>
  );
}