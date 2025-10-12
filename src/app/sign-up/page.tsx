import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import SignUpClient from './sign-up-client';

export default async function SignUpPage() {
  // Redirect if already authenticated
  const session = await auth();
  if (session?.user?.id) {
    redirect('/explore');
  }
  
  return <SignUpClient />;
}
