'use client';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const OAUTH_ONLY = process.env.NEXT_PUBLIC_OAUTH_ONLY === '1';

export default function SignInClient() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCredentialsSignIn = async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await signIn('credentials', {
        redirect: false,
        username,
        password,
      });
      if (res?.error) {
        setErr('Invalid credentials');
      } else {
        window.location.href = '/explore';
      }
    } catch (error) {
      setErr('Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md p-4 min-h-screen flex items-center">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Welcome back to Saga</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {err && <p className="text-sm text-red-400 bg-red-400/10 p-3 rounded-xl">{err}</p>}
          
          {!OAUTH_ONLY && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="username">Email or Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="you@example.com"
                  onKeyDown={(e) => e.key === 'Enter' && handleCredentialsSignIn()}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCredentialsSignIn()}
                />
              </div>
              <Button
                onClick={handleCredentialsSignIn}
                disabled={loading}
                className="w-full"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-zinc-950 px-2 text-zinc-400">Or continue with</span>
                </div>
              </div>
            </>
          )}

          <div className="grid gap-2">
            <Button
              variant="secondary"
              onClick={() => signIn('google', { callbackUrl: '/explore' })}
              className="w-full"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
            <Button
              variant="secondary"
              onClick={() => signIn('apple', { callbackUrl: '/explore' })}
              className="w-full"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
              </svg>
              Continue with Apple
            </Button>
          </div>

          {!OAUTH_ONLY && (
            <>
              <p className="text-xs text-center text-zinc-400">
                Don't have an account?{' '}
                <Link className="underline hover:text-zinc-300" href="/sign-up">
                  Create one
                </Link>
              </p>
              <p className="text-xs text-center">
                <Link className="underline hover:text-zinc-300" href="/forgot-password">
                  Forgot password?
                </Link>
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
