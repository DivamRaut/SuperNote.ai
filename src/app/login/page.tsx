'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import Loading from "../loading";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.union([z.boolean(), z.string()])
    .transform((val) => val === true || val === 'true' || val === 'on')
    .default(false),
});

type LoginSchema = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { signInWithEmail, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
  });

  // Admin Credentials
  const ADMIN_EMAIL = "admin@supernote.ai";
  const ADMIN_PASS = "divam3000";

  const { register: registerAdmin, handleSubmit: handleSubmitAdmin, formState: { errors: adminErrors } } = useForm<LoginSchema>();

  const handleAdminLogin: SubmitHandler<LoginSchema> = (data) => {
    if (data.email === ADMIN_EMAIL && data.password === ADMIN_PASS) {
      localStorage.setItem('isAdmin', 'true');
      localStorage.setItem('adminToken', 'secure-token-' + Date.now());

      toast({
        title: "Access Granted",
        description: "Welcome to the Command Center.",
      });

      router.push('/admin/dashboard');
    } else {
      toast({
        title: "Access Denied",
        description: "Invalid admin credentials.",
        variant: "destructive"
      });
      setAuthError("Invalid admin credentials.");
    }
  };

  const onSubmit: SubmitHandler<LoginSchema> = async (data) => {
    setAuthError(null);

    // --- USER AUTH FLOW (Firebase) ---
    try {
      await signInWithEmail(data.email, data.password, data.rememberMe);
      toast({
        title: "Signed In Successfully",
        description: "Welcome back!",
      });
      router.push('/profile');
    } catch (error: any) {
      console.error("User Login Error:", error);
      let errorMessage = "Failed to sign in.";

      // DEBUGGING: Force alert to see the real error
      alert(`LOGIN FAILED:\nCode: ${error.code}\nMessage: ${error.message}`);

      if (error.code === 'auth/invalid-credential') errorMessage = "Invalid email or password.";
      else if (error.code === 'auth/user-not-found') errorMessage = "User not found.";
      else if (error.code === 'auth/wrong-password') errorMessage = "Incorrect password.";
      else if (error.code === 'auth/too-many-requests') errorMessage = "Too many failed attempts. Try again later.";
      else errorMessage = `Error: ${error.message || error.code}`; // Show actual error for debugging

      setAuthError(errorMessage);
    }
  };

  const onError = (errors: any) => {
    // Extract messages safely to avoid circular JSON (DOM refs)
    const messages = Object.keys(errors).map(key => `${key}: ${errors[key]?.message}`).join('\n');
    alert(`VALIDATION FAILED:\n${messages}`);
    console.error("Validation Errors:", errors);
  };

  if (loading) return <Loading />;

  return (
    <div className="flex items-center justify-center min-h-screen container mx-auto px-4 py-12">
      <Card className={`w-full max-w-md shadow-2xl transition-colors duration-500 ${isAdminLogin ? 'border-destructive/50' : ''}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-3xl font-bold font-headline flex justify-center items-center gap-2 ${isAdminLogin ? 'text-destructive' : ''}`}>
            {isAdminLogin && <ShieldAlert className="w-8 h-8" />}
            {isAdminLogin ? "Admin Portal" : "Welcome Back"}
          </CardTitle>
          <CardDescription>
            {isAdminLogin ? "Restricted System Access" : "Sign in to access your notes"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Toggle */}
          <div className="flex justify-center mb-6">
            <div className="bg-muted p-1 rounded-lg inline-flex relative">
              <button
                type="button"
                onClick={() => { setIsAdminLogin(false); setAuthError(null); }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 z-10 ${!isAdminLogin ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                User
              </button>
              <button
                type="button"
                onClick={() => { setIsAdminLogin(true); setAuthError(null); }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 z-10 ${isAdminLogin ? 'bg-destructive text-destructive-foreground shadow' : 'text-muted-foreground hover:text-destructive'}`}
              >
                Admin
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {authError && (
              <div className={`p-3 text-sm rounded-md font-medium text-center ${isAdminLogin ? 'bg-destructive text-destructive-foreground' : 'bg-destructive/10 text-destructive'}`}>
                {authError}
              </div>
            )}

            {/* Unified Form Field Rendering (Used for both User and Admin) */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                {isAdminLogin ? (
                  <Input
                    type="email"
                    {...registerAdmin("email", { required: "Admin email is required" })}
                    placeholder="name@example.com"
                  />
                ) : (
                  <Input
                    type="email"
                    {...register("email")}
                    placeholder="name@example.com"
                  />
                )}
                {isAdminLogin && adminErrors.email && <p className="text-sm text-destructive">{adminErrors.email.message}</p>}
                {!isAdminLogin && errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Password</Label>
                <div className="relative">
                  {isAdminLogin ? (
                    <Input
                      type={showPassword ? "text" : "password"}
                      {...registerAdmin("password", { required: "Admin password is required" })}
                      placeholder="••••••••"
                    />
                  ) : (
                    <Input
                      type={showPassword ? "text" : "password"}
                      {...register("password")}
                      placeholder="••••••••"
                    />
                  )}
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-muted-foreground">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {isAdminLogin && adminErrors.password && <p className="text-sm text-destructive">{adminErrors.password.message}</p>}
                {!isAdminLogin && errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>
            </div>

            {!isAdminLogin && (
              <div className="flex items-center space-x-2">
                <Checkbox id="rememberMe" {...register("rememberMe")} />
                <label htmlFor="rememberMe" className="text-sm font-medium">Remember me</label>
              </div>
            )}

            {isAdminLogin ? (
              <Button
                type="button"
                onClick={handleSubmitAdmin(handleAdminLogin)}
                className="w-full bg-destructive hover:bg-destructive/90 transition-colors"
              >
                Access Dashboard
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit(onSubmit)}
                className="w-full transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Sign In
              </Button>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          {!isAdminLogin && (
            <p className="text-sm text-muted-foreground">
              Don't have an account? <Link href="/signup" className="text-primary hover:underline">Sign Up</Link>
            </p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
