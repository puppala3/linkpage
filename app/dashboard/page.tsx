import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Editor from './Editor';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, username, name, bio, avatar_url, theme, shape')
    .eq('id', user.id)
    .single();

  const { data: links } = await supabase
    .from('links')
    .select('id, title, url, position, clicks')
    .eq('user_id', user.id)
    .order('position');

  return (
    <Editor
      userId={user.id}
      email={user.email ?? ''}
      initialProfile={profile ?? { id: user.id, username: null, name: '', bio: '', avatar_url: null, theme: 'clean', shape: 'round' }}
      initialLinks={links ?? []}
    />
  );
}
