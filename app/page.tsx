import Link from 'next/link';
import BioPage from '@/components/BioPage';

const sample = {
  name: 'Maya Ortiz',
  bio: 'Small-batch sourdough baker. Weekend pre-orders open every Wednesday.',
  avatar_url: null,
  theme: 'sunset',
  shape: 'pill',
};
const sampleLinks = [
  { id: '1', title: 'Order this weekend’s bread', url: '#' },
  { id: '2', title: 'Sourdough starter guide', url: '#' },
  { id: '3', title: 'Book a baking class', url: '#' },
];

export default function Home() {
  return (
    <>
      <header className="wrap top">
        <Link href="/" className="logo">Linkpage</Link>
        <div className="row">
          <Link href="/login" className="btn ghost">Log in</Link>
          <Link href="/login?mode=signup" className="btn main">Sign up free</Link>
        </div>
      </header>
      <section className="wrap dash" style={{ alignItems: 'center' }}>
        <div>
          <h1>One link for everything you do.</h1>
          <p className="lead">Put all your links on one page, share it in your Instagram, TikTok or email bio, and see which ones people click.</p>
          <div className="row">
            <Link href="/login?mode=signup" className="btn main">Claim your page</Link>
            <span className="note">Free · takes two minutes</span>
          </div>
        </div>
        <div className="side" style={{ position: 'static' }}>
          <div className="phone"><div className="screen">
            <BioPage profile={sample} links={sampleLinks} linkHref={() => '#'} inPhone />
          </div></div>
          <p className="note">Example page (sample content)</p>
        </div>
      </section>
    </>
  );
}
