'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import BioPage from '@/components/BioPage';
import { createClient } from '@/lib/supabase/client';
import { THEMES, RESERVED, normalizeUrl, initials } from '@/lib/themes';

type ProfileRow = { id: string; username: string | null; name: string; bio: string; avatar_url: string | null; theme: string; shape: string };
type LinkRow = { id: string; title: string; url: string; position: number; clicks: number; isNew?: boolean };

let tmpId = 0;

export default function Editor({ userId, email, initialProfile, initialLinks }: {
  userId: string; email: string; initialProfile: ProfileRow; initialLinks: LinkRow[];
}) {
  const supabase = useMemo(() => createClient(), []);
  const [profile, setProfile] = useState<ProfileRow>(initialProfile);
  const [links, setLinks] = useState<LinkRow[]>(initialLinks);
  const [removed, setRemoved] = useState<string[]>([]);
  const [username, setUsername] = useState(initialProfile.username ?? '');
  const [status, setStatus] = useState<{ kind: 'ok' | 'err' | ''; text: string }>({ kind: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const totalClicks = links.reduce((s, l) => s + (l.clicks || 0), 0);
  const set = (p: Partial<ProfileRow>) => { setProfile({ ...profile, ...p }); setDirty(true); };
  const setLink = (i: number, p: Partial<LinkRow>) => { setLinks(links.map((l, j) => (j === i ? { ...l, ...p } : l))); setDirty(true); };
  const move = (i: number, d: number) => {
    const n = [...links]; const j = i + d; if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]]; setLinks(n); setDirty(true);
  };
  const del = (i: number) => {
    const l = links[i];
    if (!l.isNew) setRemoved([...removed, l.id]);
    setLinks(links.filter((_, j) => j !== i)); setDirty(true);
  };
  const add = () => { setLinks([...links, { id: `new-${++tmpId}`, title: '', url: '', position: links.length, clicks: 0, isNew: true }]); setDirty(true); };

  async function uploadAvatar(file: File) {
    if (!file.type.startsWith('image/')) return;
    setStatus({ kind: '', text: 'Uploading photo…' });
    const img = await createImageBitmap(file);
    const s = Math.min(img.width, img.height), z = 400;
    const c = document.createElement('canvas'); c.width = c.height = z;
    c.getContext('2d')!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, z, z);
    const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.85));
    const path = `${userId}/avatar-${Date.now()}.jpg`;
    const { error } = await supabase.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (error) return setStatus({ kind: 'err', text: 'Photo upload failed: ' + error.message });
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    set({ avatar_url: data.publicUrl });
    setStatus({ kind: '', text: 'Photo ready. Press Save to publish it.' });
  }

  async function save() {
    setSaving(true); setStatus({ kind: '', text: 'Saving…' });
    const uname = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,30}$/.test(uname)) { setSaving(false); return setStatus({ kind: 'err', text: 'Username must be 3–30 characters: letters, numbers or _' }); }
    if (RESERVED.has(uname)) { setSaving(false); return setStatus({ kind: 'err', text: 'That username is reserved. Try another.' }); }
    for (const l of links) {
      if (l.url.trim() && !normalizeUrl(l.url)) { setSaving(false); return setStatus({ kind: 'err', text: `“${l.title || l.url}” isn't a valid web address.` }); }
    }

    const { error: pErr } = await supabase.from('profiles').update({
      username: uname, name: profile.name.trim(), bio: profile.bio.trim(),
      avatar_url: profile.avatar_url, theme: profile.theme, shape: profile.shape,
    }).eq('id', userId);
    if (pErr) {
      setSaving(false);
      return setStatus({ kind: 'err', text: pErr.code === '23505' ? 'That username is taken. Try another.' : pErr.message });
    }

    if (removed.length) {
      const { error } = await supabase.from('links').delete().in('id', removed);
      if (error) { setSaving(false); return setStatus({ kind: 'err', text: error.message }); }
    }

    const next: LinkRow[] = [];
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      const row = { title: l.title.trim(), url: l.url.trim() ? normalizeUrl(l.url)! : '', position: i };
      if (l.isNew) {
        const { data, error } = await supabase.from('links').insert({ ...row, user_id: userId }).select('id, title, url, position, clicks').single();
        if (error) { setSaving(false); return setStatus({ kind: 'err', text: error.message }); }
        next.push(data as LinkRow);
      } else {
        const { error } = await supabase.from('links').update(row).eq('id', l.id);
        if (error) { setSaving(false); return setStatus({ kind: 'err', text: error.message }); }
        next.push({ ...l, ...row });
      }
    }
    setLinks(next); setRemoved([]); setProfile({ ...profile, username: uname }); setUsername(uname);
    setDirty(false); setSaving(false);
    setStatus({ kind: 'ok', text: 'Saved. Your page is live.' });
  }

  const liveUrl = profile.username ? `/${profile.username}` : null;

  return (
    <>
      <header className="wrap top">
        <Link href="/" className="logo">Linkpage</Link>
        <div className="row">
          {liveUrl && <a className="btn" href={liveUrl} target="_blank" rel="noopener">View my page</a>}
          <form action="/auth/signout" method="post"><button className="btn ghost">Log out</button></form>
        </div>
      </header>

      <div className="wrap dash">
        <div style={{ display: 'grid', gap: 22 }}>
          <section className="card">
            <h2>Your address</h2>
            <label className="f">Username
              <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                <span className="note" style={{ fontSize: 16 }}>yoursite.com/</span>
                <input type="text" value={username} onChange={(e) => { setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')); setDirty(true); }} placeholder="yourname" maxLength={30} />
              </div>
            </label>
            <p className="note">Signed in as {email}</p>
          </section>

          <section className="card">
            <h2>Profile</h2>
            <div className="row">
              <div className="thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {profile.avatar_url ? <img src={profile.avatar_url} alt="" /> : initials(profile.name || username || '?')}
              </div>
              <label className="btn">Upload photo
                <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadAvatar(f); e.target.value = ''; }} />
              </label>
              {profile.avatar_url && <button className="btn ghost" onClick={() => set({ avatar_url: null })}>Remove</button>}
            </div>
            <label className="f">Name<input type="text" maxLength={60} value={profile.name} onChange={(e) => set({ name: e.target.value })} /></label>
            <label className="f">Bio<textarea maxLength={160} value={profile.bio} onChange={(e) => set({ bio: e.target.value })} /></label>
            <span className="note" style={{ justifySelf: 'end' }}>{profile.bio.length}/160</span>
          </section>

          <section className="card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h2>Links</h2>
              <span className="clicks">{totalClicks} total clicks</span>
            </div>
            {links.length === 0 && <p className="note">No links yet. Add your first one.</p>}
            {links.map((l, i) => (
              <div className="lkrow" key={l.id}>
                <div className="ins">
                  <input type="text" placeholder="Button text" value={l.title} onChange={(e) => setLink(i, { title: e.target.value })} aria-label={`Link ${i + 1} title`} />
                  <input type="url" inputMode="url" placeholder="https://" value={l.url} onChange={(e) => setLink(i, { url: e.target.value })} aria-label={`Link ${i + 1} address`} />
                  <span className="clicks">{l.isNew ? 'New, not saved yet' : `${l.clicks} click${l.clicks === 1 ? '' : 's'}`}</span>
                </div>
                <div className="act">
                  <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                  <button onClick={() => move(i, 1)} disabled={i === links.length - 1} aria-label="Move down">↓</button>
                  <button onClick={() => del(i)} aria-label="Delete link">×</button>
                </div>
              </div>
            ))}
            <button className="btn main" onClick={add} style={{ justifySelf: 'start' }}>+ Add link</button>
          </section>

          <section className="card">
            <h2>Appearance</h2>
            <div className="sws" role="group" aria-label="Theme">
              {THEMES.map((t) => (
                <button key={t.id} className="sw" aria-pressed={profile.theme === t.id} onClick={() => set({ theme: t.id })}>
                  <i style={{ background: t.bg }}><b style={{ background: t.btn }} /></i><span>{t.name}</span>
                </button>
              ))}
            </div>
            <div className="seg" role="group" aria-label="Button shape">
              {(['round', 'pill', 'square'] as const).map((s) => (
                <button key={s} aria-pressed={profile.shape === s} onClick={() => set({ shape: s })}>{s === 'round' ? 'Rounded' : s === 'pill' ? 'Pill' : 'Square'}</button>
              ))}
            </div>
          </section>

          <div className="savebar">
            <button className="btn main" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save and publish'}</button>
            {dirty && !saving && <span className="note">You have unsaved changes</span>}
            {status.text && <span className={status.kind === 'err' ? 'err' : status.kind === 'ok' ? 'ok' : 'note'} role="status">{status.text}</span>}
          </div>
        </div>

        <aside className="side" aria-label="Preview">
          <div className="phone"><div className="screen">
            <BioPage profile={{ ...profile, username }} links={links} linkHref={(l) => normalizeUrl(l.url) ?? '#'} inPhone />
          </div></div>
          <p className="note">Live preview</p>
        </aside>
      </div>
    </>
  );
}
