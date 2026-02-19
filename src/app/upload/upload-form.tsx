
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import React from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

import { Button } from '@/components/ui/button';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CalendarIcon, UploadCloud, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/auth-context';


const bscItSubjects = {
  '1': ['Imperative Programming', 'Digital Electronics', 'Operating Systems', 'Discrete Mathematics', 'Technical Communication Skills'],
  '2': ['Object Oriented Programming', 'Microprocessor Architecture', 'Web Programming', 'Numerical and Statistical Methods', 'Green Computing'],
  '3': ['Python Programming', 'Data Structures', 'Computer Networks', 'Database Management Systems', 'Applied Mathematics'],
  '4': ['Core Java', 'Introduction to Embedded Systems', 'Computer Oriented Statistical Techniques', 'Software Engineering', 'Computer Graphics and Animation'],
  '5': ['Software Project Management', 'Internet of Things', 'Advanced Web Programming', 'Artificial Intelligence', 'Linux System Administration', 'Enterprise Java'],
  '6': ['Software Quality Assurance', 'Security in Computing', 'Business Intelligence', 'IT Service Management', 'Principles of Geographic Information Systems'],
};

const bscCsSubjects = {
  '1': ['Computer Organization and Design', 'Programming with Python-I', 'Free and Open-Source Software', 'Database Systems', 'Discrete Mathematics', 'Descriptive Statistics and Introduction to Probability', 'Soft Skills Development'],
  '2': ['Programming with C', 'Programming with Python-II', 'Linux', 'Data Structures', 'Calculus', 'Statistical Methods and Testing of Hypothesis', 'Green Technologies'],
  '3': ['Theory of Computation', 'Core JAVA', 'Operating Systems', 'Database Management Systems', 'Combinatorics and Graph Theory', 'Physical Computing and IoT Programming', 'Web Programming'],
  '4': ['Fundamentals of Algorithms', 'Advanced JAVA', 'Computer Networks', 'Software Engineering', 'Linear Algebra using Python', 'NET Technologies', 'Android Developer Fundamentals'],
  '5': ['Artificial Intelligence', 'Linux Server Administration', 'Software Testing and Quality Assurance', 'Information and Network Security', 'Architecting of IoT', 'Web Services', 'Game Programming'],
  '6': ['Wireless Sensor Networks & Mobile Communication', 'Cloud Computing', 'Cyber Forensics', 'Information Retrieval', 'Digital Image Processing', 'Data Science', 'Ethical Hacking'],
};


const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/jpg', 'application/pdf'];

const uploadFormSchema = z.object({
  title: z.string({ required_error: "A title is required." }).min(5, "Title must be at least 5 characters."),
  course: z.string({ required_error: "Please select a course." }).nonempty("Course is required."),
  semester: z.string({ required_error: "Please select a semester." }).nonempty("Semester is required."),
  subject: z.string({ required_error: "Please select a subject." }).nonempty("Subject is required."),
  uploadDate: z.date({ required_error: "An upload date is required." }),
  unitNumber: z.string({ required_error: "Please select a unit number." }).nonempty("Unit number is required."),
  content: z.string().min(50, 'Note content must be at least 50 characters.'),
  status: z.enum(['Public', 'Private', 'Draft']).default('Public'),
  file: z.any().optional()
});


export function UploadForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const uploadForm = useForm<z.infer<typeof uploadFormSchema>>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      title: '',
      content: '',
      uploadDate: new Date(),
      status: 'Public',
    },
  });

  const selectedCourse = uploadForm.watch('course');
  const selectedSemester = uploadForm.watch('semester') as keyof typeof bscItSubjects | keyof typeof bscCsSubjects;

  React.useEffect(() => {
    if (selectedCourse) {
      uploadForm.resetField('subject');
    }
  }, [selectedCourse, uploadForm]);

  React.useEffect(() => {
    if (selectedSemester) {
      uploadForm.resetField('subject');
    }
  }, [selectedSemester, uploadForm]);


  const getSubjects = () => {
    if (selectedCourse === 'BSc IT' && selectedSemester) {
      return bscItSubjects[selectedSemester] || [];
    }
    if (selectedCourse === 'BSc CS' && selectedSemester) {
      return bscCsSubjects[selectedSemester] || [];
    }
    return [];
  };

  const subjects = getSubjects();

  const onUploadSubmit = async (values: z.infer<typeof uploadFormSchema>) => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to upload a note.",
        variant: "destructive"
      });
      return;
    }
    setIsSubmitting(true);

    try {
      const token = await user.getIdToken();
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (key === 'file' && value?.[0]) {
          formData.append(key, value[0]);
        } else if (value instanceof Date) {
          formData.append(key, value.toISOString());
        } else {
          formData.append(key, value);
        }
      });

      formData.append('uploaderUid', user.uid);
      formData.append('uploaderName', user.displayName || 'Anonymous');

      // Changed port to 5000 and added Authorization header
      const response = await axios.post('http://localhost:5000/api/notes/upload', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setUploadProgress(percentCompleted);
        }
      });

      toast({
        title: "Upload Complete!",
        description: "Your note has been successfully shared.",
      });

      router.push(`/notes/${response.data.note._id}`);

    } catch (error: any) {
      console.error("Error uploading note: ", error);
      toast({
        title: "Upload Failed",
        description: error.response?.data?.message || error.message || "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const RequiredLabel = ({ children }: { children: React.ReactNode }) => (
    <FormLabel>
      {children} <span className="text-destructive">*</span>
    </FormLabel>
  );

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <UploadCloud className="h-6 w-6" />
            Upload Your Note
          </CardTitle>
          <CardDescription>
            Share your study materials with the community. Fill in the details below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...uploadForm}>
            <form onSubmit={uploadForm.handleSubmit(onUploadSubmit)} className="space-y-6">

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-3">
                  <FormField
                    control={uploadForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <RequiredLabel>Title</RequiredLabel>
                        <FormControl>
                          <Input placeholder="e.g. Introduction to Python Unit 1" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormDescription>
                          Give your note a clear and descriptive title.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="md:col-span-1">
                  <FormField
                    control={uploadForm.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <RequiredLabel>Privacy</RequiredLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select privacy" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Public">Public</SelectItem>
                            <SelectItem value="Private">Private</SelectItem>
                            <SelectItem value="Draft">Draft</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={uploadForm.control}
                  name="course"
                  render={({ field }) => (
                    <FormItem>
                      <RequiredLabel>Course</RequiredLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a course" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="BSc IT">BSc IT</SelectItem>
                          <SelectItem value="BSc CS">BSc CS</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={uploadForm.control}
                  name="semester"
                  render={({ field }) => (
                    <FormItem>
                      <RequiredLabel>Semester</RequiredLabel>
                      <Select onValueChange={field.onChange} value={field.value || ''} disabled={!selectedCourse}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a semester" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.from({ length: 6 }, (_, i) => i + 1).map(sem => (
                            <SelectItem key={sem} value={String(sem)}>Semester {sem}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={uploadForm.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <RequiredLabel>Subject</RequiredLabel>
                    <Select onValueChange={field.onChange} value={field.value || ""} disabled={!selectedSemester || subjects.length === 0}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {subjects.map(subject => (
                          <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select a course and semester first to see subjects.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={uploadForm.control}
                  name="uploadDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Upload Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn(
                                "pl-3 text-left font-normal w-full",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP")
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) =>
                              date > new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={uploadForm.control}
                  name="unitNumber"
                  render={({ field }) => (
                    <FormItem>
                      <RequiredLabel>Unit Number</RequiredLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value || ''}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a unit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.from({ length: 5 }, (_, i) => i + 1).map(unit => (
                            <SelectItem key={unit} value={String(unit)}>Unit {unit}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>


              <FormField
                control={uploadForm.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <RequiredLabel>Note Content</RequiredLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Paste the main content of your note here..."
                        className="min-h-[200px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      This is the main content of your note that will be displayed to others and used for AI features.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={uploadForm.control}
                name="file"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Note File (Optional)</FormLabel>
                    <FormControl>
                      <Input type="file" {...uploadForm.register("file")} />
                    </FormControl>
                    <FormDescription>
                      Optionally, upload a PDF, JPEG, or JPG file to accompany your note.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? (uploadProgress === 100 ? 'Saving to Cloud...' : 'Uploading...') : 'Upload Now'}
              </Button>
              {isSubmitting && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-center text-muted-foreground">
                    {uploadProgress === 100 ? 'Finalizing...' : `${uploadProgress}% Uploaded`}
                  </p>
                </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
