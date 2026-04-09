import { useState, useEffect } from 'react';
import { FiPrinter, FiArrowLeft } from 'react-icons/fi';

const API = import.meta.env.VITE_API_URL || '/api';
const BACKEND = API.replace(/\/api$/, '');

export default function PrintView() {
  const [greetings, setGreetings] = useState([]);
  const [config, setConfig] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/greetings/export`).then((r) => r.json()),
      fetch(`${API}/config`).then((r) => r.json()),
      fetch(`${API}/photo`).then((r) => r.json()),
    ])
      .then(([exportData, cfg, photo]) => {
        setGreetings(exportData.greetings || []);
        setConfig(cfg);
        setPhotoUrl(photo.url ? BACKEND + photo.url : null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePrint = () => window.print();

  const bride = config?.brideName || 'Bride';
  const groom = config?.groomName || 'Groom';
  const weddingDate = config?.weddingDate
    ? new Date(config.weddingDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-wedding-charcoal/50 font-sans animate-pulse">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Toolbar -- hidden during print */}
      <div className="no-print sticky top-0 z-10 bg-white border-b border-wedding-gold/20 px-6 py-3 flex items-center justify-between">
        <button
          onClick={() => window.close()}
          className="flex items-center gap-1.5 text-sm text-wedding-charcoal/50 hover:text-wedding-gold transition-colors font-sans"
        >
          <FiArrowLeft size={14} />
          Close
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-2 bg-wedding-gold text-white rounded-lg font-sans text-sm tracking-wider uppercase hover:bg-wedding-wine transition-colors"
        >
          <FiPrinter size={14} />
          Print
        </button>
      </div>

      {/* Printable content */}
      <div className="max-w-[700px] mx-auto px-8 py-12">
        {/* Header */}
        <div className="print-header text-center mb-12">
          {photoUrl && (
            <img
              src={photoUrl}
              alt="The Happy Couple"
              className="w-28 h-28 rounded-full object-cover mx-auto mb-4 border-[3px] border-wedding-gold/40 shadow-md"
            />
          )}
          <p className="font-sans text-xs tracking-[0.35em] uppercase text-wedding-gold mb-3">
            Wedding Wishes
          </p>
          <h1 className="font-serif text-4xl text-wedding-wine mb-2">
            {bride} & {groom}
          </h1>
          <div className="w-16 h-[1px] bg-wedding-gold mx-auto my-4" />
          {weddingDate && (
            <p className="font-serif text-sm text-wedding-charcoal/60">{weddingDate}</p>
          )}
          {config?.venue && (
            <p className="font-sans text-xs text-wedding-charcoal/40 mt-1">{config.venue}</p>
          )}
          <p className="font-sans text-xs text-wedding-charcoal/30 mt-4">
            {greetings.length} heartfelt message{greetings.length !== 1 && 's'}
          </p>
        </div>

        {/* Greeting cards */}
        <div className="space-y-5">
          {greetings.map((g) => {
            const date = new Date(g.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });
            return (
              <div key={g.id} className="print-card">
                <p className="font-serif text-[15px] leading-[1.8] text-wedding-charcoal/80 italic mb-3">
                  &ldquo;{g.message}&rdquo;
                </p>
                <div className="flex items-center justify-between pt-2.5 border-t border-wedding-gold/20">
                  <span className="font-sans text-sm font-semibold text-wedding-wine">
                    {g.name}
                  </span>
                  <span className="font-sans text-[11px] text-wedding-charcoal/40">{date}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-16 pt-8 border-t border-wedding-gold/15">
          <p className="font-script text-2xl text-wedding-gold">With Love</p>
          <p className="font-sans text-xs text-wedding-charcoal/30 mt-2">
            A keepsake of heartfelt wishes
          </p>
        </div>
      </div>
    </div>
  );
}
