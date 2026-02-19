
'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Book, Search, School } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { allSubjects, Course, Subject } from '@/lib/subjects-data';
import { Button } from '@/components/ui/button';

export default function BrowsePage() {
  const searchParams = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';

  const [searchQuery, setSearchQuery] = useState(initialSubject);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedSemester, setSelectedSemester] = useState<string>('');

  useEffect(() => {
    const subjectParam = searchParams.get('subject');
    if (subjectParam) {
      setSearchQuery(subjectParam);
    }
  }, [searchParams]);

  const filteredSubjects = useMemo(() => {
    let subjects: { name: string; description: string; course: string; semester: string }[] = [];

    // Flatten the subjects from all courses
    allSubjects.forEach(course => {
      Object.entries(course.semesters).forEach(([semester, semesterSubjects]) => {
        semesterSubjects.forEach(subject => {
          subjects.push({
            name: subject.name,
            description: subject.description,
            course: course.name,
            semester: semester,
          });
        });
      });
    });

    if (searchQuery) {
      subjects = subjects.filter(subject =>
        subject.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCourse) {
      subjects = subjects.filter(subject => subject.course === selectedCourse);
    }

    if (selectedSemester) {
      subjects = subjects.filter(subject => subject.semester === selectedSemester);
    }

    return subjects;
  }, [searchQuery, selectedCourse, selectedSemester]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCourse('');
    setSelectedSemester('');
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold font-headline tracking-tight">Browse Subjects</h1>
        <p className="mt-2 text-lg text-muted-foreground">Select a subject to discover and download notes.</p>
      </header>

      {/* Filter Bar */}
      <Card className="mb-8 p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end">
          <div className="relative sm:col-span-2 md:col-span-3 lg:col-span-2">
            <label htmlFor="search-subjects" className="text-sm font-medium text-muted-foreground">
              Search Subjects
            </label>
            <Search className="absolute left-3 top-1/2 -translate-y-[-0.3rem] h-5 w-5 text-muted-foreground" />
            <Input
              id="search-subjects"
              type="search"
              placeholder="Search by subject name..."
              className="pl-10 h-10 mt-1 transition-shadow duration-300 ease-in-out hover:shadow-md hover:shadow-primary/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger>
              <SelectValue placeholder="Select Course" />
            </SelectTrigger>
            <SelectContent>
              {allSubjects.map(course => (
                <SelectItem key={course.name} value={course.name}>{course.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedSemester} onValueChange={setSelectedSemester}>
            <SelectTrigger>
              <SelectValue placeholder="Select Semester" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 6 }, (_, i) => i + 1).map(sem => (
                <SelectItem key={sem} value={String(sem)}>Semester {sem}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button onClick={handleReset} variant="outline" className="w-full">
              Reset Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSubjects.length > 0 ? (
          filteredSubjects.map((subject, index) => (
            <Link key={index} href={`/browse/${encodeURIComponent(subject.name.toLowerCase())}`} className="no-underline">
              <Card className="flex flex-col h-full transition-all duration-300 hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 text-primary p-3 rounded-full">
                      <Book className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="font-headline">{subject.name}</CardTitle>
                      <CardDescription>{subject.course} - Sem {subject.semester}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-muted-foreground">{subject.description}</p>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">View Notes</Button>
                </CardFooter>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground text-lg">No subjects found for the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
