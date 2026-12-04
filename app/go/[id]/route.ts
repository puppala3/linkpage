import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { normalizeUrl } from '@/lib/themes';

// Every button on a public page points here. We count the click, then send the visitor on.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.redirect(new URL('/', request.url));
  const supabase = await createClient();
  const { data: url } = await supabase.rpc('record_click', { p_link_id: id });
  const target = typeof url === 'string' ? normalizeUrl(url) : null;
  return NextResponse.redirect(target ?? new URL('/', request.url), { status: 302 });
}
