import type { CSSProperties } from 'react';
import { getTheme, SHAPES, initials } from '@/lib/themes';

export type Profile = { name: string; bio: string; avatar_url: string | null; theme: string; shape: string; username?: string | null };
export type BioLink = { id: string; title: string; url: string };

// Renders a bio page. Used both for the live public page and the phone preview in the dashboard.
// `linkHref` decides where each button goes (the click-tracking route on the live page).
export default function BioPage({ profile, links, linkHref, inPhone = false }: {
  profile: Profile;
  links: BioLink[];
  linkHref: (l: BioLink) => string;
  inPhone?: boolean;
}) {
  const t = getTheme(profile.theme);
  const style = { '--bg': t.bg, '--ink': t.ink, '--btn': t.btn, '--bi': t.btnInk, '--r': SHAPES[profile.shape] ?? SHAPES.round } as CSSProperties;
  const visible = links.filter((l) => l.title.trim() || l.url.trim());

  return (
    <main className={inPhone ? 'bio inphone' : 'bio'} style={style}>
      {profile.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="av" src={profile.avatar_url} alt="" />
      ) : (
        <div className="av ini">{initials(profile.name || profile.username || '?')}</div>
      )}
      <h1>{profile.name || (profile.username ? '@' + profile.username : 'Your name')}</h1>
      {profile.bio ? <p>{profile.bio}</p> : null}
      {visible.length ? (
        visible.map((l) => (
          <a key={l.id} className="lk" href={linkHref(l)} target={inPhone ? '_blank' : undefined} rel="noopener noreferrer">
            {l.title.trim() || l.url}
          </a>
        ))
      ) : (
        <div className="none">No links yet</div>
      )}
      <a className="ft" href="/">Made with Linkpage</a>
    </main>
  );
}
