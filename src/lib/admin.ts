import 'server-only';
import { redirect } from 'next/navigation';
import { serverClient } from './supabase/server';

/** Use at the top of every admin page/action. Returns a database client acting as the admin. */
export async function requireAdmin() {
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/admin/login');
  const { data: ok } = await db.rpc('is_admin');
  if (!ok) redirect('/admin/login?error=not-admin');
  return { db, user };
}
