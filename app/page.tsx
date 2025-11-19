import RainScene from '@/components/RainScene';
import './globals.css';

export default function Page() {
  return (
    <main className="main">
      <section className="hero">
        <div className="canvasWrap">
          <RainScene />
          <div className="overlayTitle">
            <h1 className="title">Kisah Hangat di Tengah Hujan</h1>
            <p className="subtitle">Close-up emosional, slow-motion, warna warm di sekitar induk kucing.</p>
          </div>
        </div>
      </section>
      <footer className="footer">\u00A9 {new Date().getFullYear()} ? Cinematic study</footer>
    </main>
  );
}
