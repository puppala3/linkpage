import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap" style={{ textAlign: 'center', paddingTop: 80 }}>
      <h1>This page doesn’t exist yet.</h1>
      <p className="lead" style={{ margin: '0 auto 24px' }}>The username might be free. Claim it before someone else does.</p>
      <Link href="/login?mode=signup" className="btn main">Claim it</Link>
    </div>
  );
}
