import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FiTrash2,
  FiSearch,
  FiPrinter,
  FiDownload,
  FiArrowLeft,
  FiLock,
  FiLogOut,
  FiCalendar,
  FiUser,
  FiMessageCircle,
  FiSettings,
  FiX,
  FiSave,
  FiCamera,
} from 'react-icons/fi';

const API = import.meta.env.VITE_API_URL || '/api';
const BACKEND = API.replace(/\/api$/, '');

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [greetings, setGreetings] = useState([]);
  const [config, setConfig] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [editConfig, setEditConfig] = useState({ brideName: '', groomName: '', weddingDate: '', venue: '' });
  const [saving, setSaving] = useState(false);
  const [photoUrl, setPhotoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pdfRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (authenticated) {
      fetchGreetings();
      fetchConfig();
      fetchPhoto();
    }
  }, [authenticated]);

  const fetchGreetings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/greetings`);
      const data = await res.json();
      setGreetings(data);
    } catch {
      toast.error('Failed to load greetings');
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch(`${API}/config`);
      const data = await res.json();
      setConfig(data);
      setEditConfig({
        brideName: data.brideName || '',
        groomName: data.groomName || '',
        weddingDate: data.weddingDate || '',
        venue: data.venue || '',
      });
    } catch {}
  };

  const fetchPhoto = async () => {
    try {
      const res = await fetch(`${API}/photo`);
      const data = await res.json();
      setPhotoUrl(data.url ? BACKEND + data.url : null);
    } catch {}
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await fetch(`${API}/photo`, { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        setPhotoUrl(BACKEND + data.url + '?t=' + Date.now());
        toast.success('Couple photo updated!');
      } else {
        const err = await res.json();
        toast.error(err.error || 'Upload failed');
      }
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePhotoRemove = async () => {
    try {
      await fetch(`${API}/photo`, { method: 'DELETE' });
      setPhotoUrl(null);
      toast.success('Photo removed');
    } catch {
      toast.error('Failed to remove photo');
    }
  };

  const openSettings = () => {
    if (config) {
      setEditConfig({
        brideName: config.brideName || '',
        groomName: config.groomName || '',
        weddingDate: config.weddingDate || '',
        venue: config.venue || '',
      });
    }
    setShowSettings(true);
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    if (!editConfig.brideName.trim() || !editConfig.groomName.trim()) {
      return toast.error('Bride and Groom names are required');
    }
    setSaving(true);
    try {
      const res = await fetch(`${API}/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editConfig),
      });
      if (res.ok) {
        const updated = await res.json();
        setConfig(updated);
        setShowSettings(false);
        toast.success('Wedding details updated!');
      }
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim()) return;
    setAuthLoading(true);
    try {
      const res = await fetch(`${API}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthenticated(true);
        toast.success('Welcome, Admin!');
      } else {
        toast.error('Invalid password');
      }
    } catch {
      toast.error('Connection error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this greeting?')) return;
    try {
      const res = await fetch(`${API}/greetings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGreetings((prev) => prev.filter((g) => g.id !== id));
        toast.success('Greeting deleted');
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm(`Delete all ${greetings.length} greetings? This cannot be undone.`)) return;
    try {
      const res = await fetch(`${API}/greetings`, { method: 'DELETE' });
      if (res.ok) {
        setGreetings([]);
        toast.success('All greetings deleted');
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handlePrint = () => {
    window.open('/print', '_blank');
  };

  const handleDownloadPDF = async () => {
    const toastId = toast.loading('Generating PDF...');
    try {
      const html2pdf = (await import('html2pdf.js')).default;

      const container = document.createElement('div');
      container.style.width = '210mm';
      container.style.padding = '20mm';
      container.style.fontFamily = 'Georgia, serif';
      container.style.color = '#2D2D2D';
      container.style.background = 'white';

      const bride = config?.brideName || 'Bride';
      const groom = config?.groomName || 'Groom';
      const weddingDate = config?.weddingDate
        ? new Date(config.weddingDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : '';

      const photoSrc = photoUrl ? photoUrl.split('?')[0] : null;

      let html = `
        <div style="text-align:center; padding: 60px 20px 40px; border-bottom: 2px solid #C9A84C; margin-bottom: 30px;">
          ${photoSrc ? `<img src="${photoSrc}" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 3px solid #C9A84C; margin: 0 auto 16px;" />` : ''}
          <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 4px; text-transform: uppercase; color: #C9A84C; margin-bottom: 12px;">
            Wedding Wishes
          </p>
          <h1 style="font-family: Georgia, serif; font-size: 36px; color: #722F37; margin: 0 0 8px;">
            ${bride} &amp; ${groom}
          </h1>
          ${weddingDate ? `<p style="color: #888; font-size: 14px;">${weddingDate}</p>` : ''}
          ${config?.venue ? `<p style="color: #aaa; font-size: 12px; margin-top: 4px;">${config.venue}</p>` : ''}
        </div>
      `;

      greetings.forEach((g) => {
        const date = new Date(g.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
        html += `
          <div style="border: 1px solid #E8D48B; border-radius: 10px; padding: 20px 24px; margin-bottom: 18px; page-break-inside: avoid;">
            <p style="font-size: 16px; line-height: 1.7; color: #333; margin: 0 0 12px; font-style: italic;">
              &ldquo;${g.message}&rdquo;
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f0e6d0; padding-top: 10px;">
              <span style="font-weight: bold; color: #722F37; font-size: 14px;">${g.name}</span>
              <span style="color: #aaa; font-size: 11px;">${date}</span>
            </div>
          </div>
        `;
      });

      container.innerHTML = html;
      document.body.appendChild(container);

      await html2pdf()
        .set({
          margin: 0,
          filename: `Wedding_Wishes_${bride}_${groom}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(container)
        .save();

      document.body.removeChild(container);
      toast.success('PDF downloaded!', { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF', { id: toastId });
    }
  };

  const filtered = greetings.filter((g) => {
    const q = search.toLowerCase();
    return g.name.toLowerCase().includes(q) || g.message.toLowerCase().includes(q);
  });

  const bride = config?.brideName || 'Bride';
  const groom = config?.groomName || 'Groom';

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-wedding-blush to-wedding-cream">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleLogin}
          className="bg-white rounded-2xl shadow-lg p-8 md:p-10 w-full max-w-sm border border-wedding-gold/20"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-wedding-cream rounded-full flex items-center justify-center mx-auto mb-4">
              <FiLock className="text-wedding-gold" size={24} />
            </div>
            <h1 className="font-serif text-2xl text-wedding-wine">Admin Access</h1>
            <p className="text-sm text-wedding-charcoal/50 mt-1 font-sans">
              Enter the admin password to continue
            </p>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-3 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 font-sans text-sm mb-4"
          />
          <button
            type="submit"
            disabled={authLoading}
            className="w-full py-3 bg-wedding-gold text-white rounded-lg font-sans text-sm tracking-wider uppercase hover:bg-wedding-wine transition-colors disabled:opacity-50"
          >
            {authLoading ? 'Verifying...' : 'Sign In'}
          </button>
          <Link
            to="/"
            className="block text-center mt-4 text-xs text-wedding-charcoal/40 hover:text-wedding-gold transition-colors"
          >
            <FiArrowLeft className="inline mr-1" size={12} />
            Back to Guest Page
          </Link>
        </motion.form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-wedding-cream to-white">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-wedding-gold/10 no-print">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-wedding-charcoal/40 hover:text-wedding-gold transition-colors"
            >
              <FiArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="font-serif text-lg text-wedding-wine">
                Wedding Wishes Dashboard
              </h1>
              <p className="text-xs text-wedding-charcoal/50 font-sans">
                {bride} & {groom} &middot; {greetings.length} greeting{greetings.length !== 1 && 's'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openSettings}
              title="Wedding Settings"
              className="p-2.5 rounded-lg border border-wedding-gold/30 text-wedding-gold hover:bg-wedding-gold hover:text-white transition-all text-sm"
            >
              <FiSettings size={16} />
            </button>
            <button
              onClick={handlePrint}
              title="Print Greetings"
              className="p-2.5 rounded-lg border border-wedding-gold/30 text-wedding-gold hover:bg-wedding-gold hover:text-white transition-all text-sm"
            >
              <FiPrinter size={16} />
            </button>
            <button
              onClick={handleDownloadPDF}
              title="Download as PDF"
              className="p-2.5 rounded-lg border border-wedding-wine/30 text-wedding-wine hover:bg-wedding-wine hover:text-white transition-all text-sm"
            >
              <FiDownload size={16} />
            </button>
            {greetings.length > 0 && (
              <button
                onClick={handleDeleteAll}
                title="Delete All Greetings"
                className="p-2.5 rounded-lg border border-red-200 text-red-400 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all text-sm"
              >
                <FiTrash2 size={16} />
              </button>
            )}
            <button
              onClick={() => setAuthenticated(false)}
              title="Logout"
              className="p-2.5 rounded-lg border border-wedding-charcoal/10 text-wedding-charcoal/40 hover:bg-red-50 hover:text-red-400 hover:border-red-200 transition-all text-sm"
            >
              <FiLogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Search bar */}
        <div className="mb-6 no-print">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-wedding-charcoal/30" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or message..."
              className="w-full pl-10 pr-4 py-2.5 border border-wedding-gold/20 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-wedding-gold/30 font-sans text-sm"
            />
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-20">
            <div className="animate-pulse text-wedding-gold font-sans">Loading greetings...</div>
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <FiMessageCircle className="mx-auto text-wedding-gold/30 mb-3" size={48} />
            <p className="text-wedding-charcoal/40 font-sans">
              {search ? 'No greetings match your search.' : 'No greetings yet.'}
            </p>
          </div>
        )}

        {/* Greetings grid */}
        <div ref={pdfRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filtered.map((g, i) => (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white rounded-xl border border-wedding-gold/15 p-5 shadow-sm hover:shadow-md transition-shadow group relative"
              >
                <button
                  onClick={() => handleDelete(g.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-md text-wedding-charcoal/20 hover:text-red-400 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                  title="Delete"
                >
                  <FiTrash2 size={14} />
                </button>

                <p className="font-serif text-sm leading-relaxed text-wedding-charcoal/80 mb-4 italic">
                  &ldquo;{g.message}&rdquo;
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-wedding-gold/10">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-wedding-wine">
                    <FiUser size={12} className="text-wedding-gold" />
                    {g.name}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-wedding-charcoal/35">
                    <FiCalendar size={10} />
                    {new Date(g.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveConfig}
              className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md border border-wedding-gold/20"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-serif text-xl text-wedding-wine">Wedding Details</h2>
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 rounded-md text-wedding-charcoal/30 hover:text-wedding-charcoal hover:bg-wedding-cream transition-all"
                >
                  <FiX size={18} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Couple Photo Upload */}
                <div>
                  <label className="block text-xs font-medium text-wedding-charcoal/60 mb-2 font-sans">
                    Couple Photo
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-wedding-gold/30 bg-wedding-cream flex-shrink-0">
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt="Couple"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiCamera className="text-wedding-gold/40" size={24} />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="px-4 py-1.5 text-xs font-sans tracking-wide border border-wedding-gold/30 text-wedding-gold rounded-lg hover:bg-wedding-gold hover:text-white transition-all disabled:opacity-50"
                      >
                        {uploading ? 'Uploading...' : photoUrl ? 'Change Photo' : 'Upload Photo'}
                      </button>
                      {photoUrl && (
                        <button
                          type="button"
                          onClick={handlePhotoRemove}
                          className="px-4 py-1.5 text-xs font-sans text-red-400 border border-red-200 rounded-lg hover:bg-red-50 transition-all"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-wedding-charcoal/60 mb-1 font-sans">
                      Bride's Name
                    </label>
                    <input
                      type="text"
                      value={editConfig.brideName}
                      onChange={(e) => setEditConfig({ ...editConfig, brideName: e.target.value })}
                      className="w-full px-3 py-2.5 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 font-sans text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-wedding-charcoal/60 mb-1 font-sans">
                      Groom's Name
                    </label>
                    <input
                      type="text"
                      value={editConfig.groomName}
                      onChange={(e) => setEditConfig({ ...editConfig, groomName: e.target.value })}
                      className="w-full px-3 py-2.5 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 font-sans text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-wedding-charcoal/60 mb-1 font-sans">
                    Wedding Date
                  </label>
                  <input
                    type="date"
                    value={editConfig.weddingDate}
                    onChange={(e) => setEditConfig({ ...editConfig, weddingDate: e.target.value })}
                    className="w-full px-3 py-2.5 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 font-sans text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-wedding-charcoal/60 mb-1 font-sans">
                    Venue
                  </label>
                  <input
                    type="text"
                    value={editConfig.venue}
                    onChange={(e) => setEditConfig({ ...editConfig, venue: e.target.value })}
                    placeholder="e.g. Grand Palace Hall"
                    className="w-full px-3 py-2.5 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 font-sans text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-6 py-3 bg-gradient-to-r from-wedding-gold to-wedding-wine text-white rounded-lg font-sans text-sm tracking-wider uppercase flex items-center justify-center gap-2 hover:shadow-lg transition-shadow disabled:opacity-50"
              >
                {saving ? (
                  <span className="animate-pulse">Saving...</span>
                ) : (
                  <>
                    <FiSave size={14} />
                    Save Changes
                  </>
                )}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
