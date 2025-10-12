import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SignInClient from './sign-in-client';

export default async function SignInPage() {
  // Redirect if already authenticated
  const session = await auth();
  if (session?.user?.id) {
    redirect('/explore');
  }
  
  return <SignInClient />;
}
