// app/(auth)/login/page.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from '@/components/ui/card';
import { toast } from 'sonner'; // Use sonner for API feedback
import Link from 'next/link';
import { useEffect } from 'react';

const formSchema = z.object({
  email: z.string().email('Invalid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuthStore();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  // Show "session expired" toast if redirected from API interceptor
  useEffect(() => {
    if (searchParams.get('sessionExpired') === 'true') {
      toast.error('Session Expired', {
        description: 'Please log in again to continue.',
      });
    }
  }, [searchParams]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await api.post('/auth/login', values);
      const { user, token } = response.data;

      // Save to Zustand/localStorage
      login(user, token);

      toast.success('Login Successful', {
        description: `Welcome back, ${user.email}`,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast.error('Login Failed', {
        description: error.response?.data?.message || 'An error occurred.',
      });
    }
  }

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">HealthChain</CardTitle>
        <CardDescription>Sign in to access your secure EHR dashboard</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="name@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col">
            <Button
              type="submit"
              className="w-full mt-4"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
            <Button variant="link" asChild className="mt-4 text-sm">
              <Link href="/register">Don't have an account? Register</Link>
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}