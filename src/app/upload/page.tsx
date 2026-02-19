
'use client';

import { UploadForm } from "./upload-form";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import Loading from "../loading";
import { useEffect } from "react";


export default function UploadPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <Loading />;
  }
  
  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold font-headline tracking-tight">Share Your Knowledge</h1>
        <p className="mt-2 text-lg text-muted-foreground">Upload your notes and help the community grow.</p>
      </header>
      <div className="max-w-6xl mx-auto">
        <UploadForm />
      </div>
    </div>
  );
}
