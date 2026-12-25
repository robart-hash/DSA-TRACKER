export default function OfflinePage() {
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: 24, background: '#08070D', color: '#F4F1FA', fontFamily: 'Arial, sans-serif' }}>
      <section style={{ width: 'min(100%, 460px)', textAlign: 'center' }}>
        <div aria-hidden="true" style={{ width: 72, height: 72, margin: '0 auto 24px', borderRadius: 22, background: 'linear-gradient(135deg,#9B5CFF,#397BFF)', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 800 }}>Q</div>
        <p style={{ color: '#A78BFA', letterSpacing: '.18em', fontSize: 12, fontWeight: 700 }}>DSA QUEST</p>
        <h1 style={{ fontSize: 30, margin: '12px 0' }}>You’re offline</h1>
        <p style={{ color: '#A8A3B5', lineHeight: 1.7 }}>Reconnect to the internet and reload DSA QUEST to sign in. Your already-saved guest progress remains available on this device.</p>
        <a href="/" style={{ display: 'inline-block', marginTop: 24, borderRadius: 12, padding: '13px 20px', background: '#8B5CF6', color: 'white', fontWeight: 700, textDecoration: 'none' }}>Try again</a>
      </section>
    </main>
  );
}
