import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BioPage from '@/components/BioPage';
import { createClient } from '@/lib/supabase/server';

type Props = { params: Promise<{ username: string }> };

async function load(username: string) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, username, name, bio, avatar_url, theme, shape')
    .eq('username', username.toLowerCase())
    .maybeSingle();
  if (!profile) return null;
  const { data: links } = await supabase
    .from('links')
    .select('id, title, url')
    .eq('user_id', profile.id)
    .order('position');
  return { profile, links: links ?? [] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const data = await load(username);
  if (!data) return { title: 'Page not found' };
  const title = data.profile.name || '@' + data.profile.username;
  return { title, description: data.profile.bio || `${title}'s links` };
}

export default async function PublicPage({ params }: Props) {
  const { username } = await params;
  const data = await load(username);
  if (!data) notFound();
  return <BioPage profile={data.profile} links={data.links} linkHref={(l) => `/go/${l.id}`} />;
}
