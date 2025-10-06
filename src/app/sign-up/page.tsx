'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function SignUpPage() {
  const router = useRouter();
  
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_OAUTH_ONLY === '1') {
      router.replace('/sign-in');
    }
  }, [router]);

  if (process.env.NEXT_PUBLIC_OAUTH_ONLY === '1') {
    return null;
  }

  return (
    <main className="mx-auto max-w-md p-4 min-h-screen flex items-center">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Sign up for Saga</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-400">
            Sign up is currently only available through OAuth providers (Google, Apple).
          </p>
          <p className="text-sm text-zinc-400">
            Please use the <a href="/sign-in" className="underline">sign in page</a> to create an account via OAuth.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
