'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      setMsg('Please enter your email');
      return;
    }

    setLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/password/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setMsg(data.message || data.error || 'Check your email if the account exists.');
    } catch (error) {
      setMsg('Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md p-4 min-h-screen flex items-center">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Reset your password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-zinc-400">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading ? 'Sending...' : 'Send reset link'}
          </Button>

          {msg && (
            <p className={`text-sm ${msg.includes('error') || msg.includes('Failed') ? 'text-red-400 bg-red-400/10' : 'text-green-400 bg-green-400/10'} p-3 rounded-xl`}>
              {msg}
            </p>
          )}

          <p className="text-xs text-center text-zinc-400">
            Remember your password?{' '}
            <Link className="underline hover:text-zinc-300" href="/sign-in">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
