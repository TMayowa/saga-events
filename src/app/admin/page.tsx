import { redirect } from 'next/navigation';

export default async function AdminPage() {
  // Redirect to new admin panel
  redirect('/admin/users');
}
