import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiHeart, FiSend, FiLock } from 'react-icons/fi';

const API = import.meta.env.VITE_API_URL || '/api';
const BACKEND = API.replace(/\/api$/, '');

export default function GuestPage() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [config, setConfig] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(null);

  useEffect(() => {
    fetch(`${API}/config`)
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => {});
    fetch(`${API}/photo`)
      .then((r) => r.json())
      .then((data) => setPhotoUrl(data.url ? BACKEND + data.url : null))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Please enter your name');
    if (!message.trim()) return toast.error('Please write a greeting message');

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/greetings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), message: message.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit');
      }

      setSubmitted(true);
      setName('');
      setMessage('');
      toast.success('Your wishes have been sent!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const bride = config?.brideName || 'Bride';
  const groom = config?.groomName || 'Groom';
  const weddingDate = config?.weddingDate
    ? new Date(config.weddingDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero section */}
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative py-16 md:py-24 text-center bg-gradient-to-b from-wedding-blush via-wedding-cream to-wedding-cream"
      >
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSIjQzlBODRDIi8+PC9zdmc+')] bg-repeat" />
        <motion.p
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-sans text-sm tracking-[0.3em] uppercase text-wedding-gold mb-4"
        >
          You are cordially invited to celebrate
        </motion.p>
        {photoUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8, type: 'spring', stiffness: 100 }}
            className="mb-5"
          >
            <img
              src={photoUrl}
              alt="The Happy Couple"
              className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover mx-auto border-4 border-white shadow-lg ring-2 ring-wedding-gold/30"
            />
          </motion.div>
        )}
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="font-script text-5xl md:text-7xl text-wedding-wine mb-2"
        >
          {bride} & {groom}
        </motion.h1>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="w-24 h-[1px] bg-wedding-gold mx-auto my-4"
        />
        {weddingDate && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="font-serif text-lg text-wedding-charcoal/70"
          >
            {weddingDate}
          </motion.p>
        )}
        {config?.venue && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="font-sans text-sm text-wedding-charcoal/50 mt-1"
          >
            {config.venue}
          </motion.p>
        )}
      </motion.header>

      {/* Form section */}
      <main className="flex-1 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="w-full max-w-lg"
        >
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center bg-white rounded-2xl shadow-lg p-10 border border-wedding-gold/20"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-5xl mb-4 inline-block"
                >
                  <FiHeart className="text-wedding-rose-dark mx-auto" size={48} />
                </motion.div>
                <h2 className="font-serif text-2xl text-wedding-wine mb-3">
                  Thank You!
                </h2>
                <p className="text-wedding-charcoal/70 mb-8 font-sans">
                  Your heartfelt wishes mean the world to {bride} & {groom}.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-8 py-3 bg-wedding-gold text-white rounded-full font-sans text-sm tracking-wider uppercase hover:bg-wedding-wine transition-colors duration-300"
                >
                  Send Another Wish
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl shadow-lg p-8 md:p-10 border border-wedding-gold/20"
              >
                <div className="text-center mb-8">
                  <h2 className="font-serif text-2xl md:text-3xl text-wedding-wine mb-2">
                    Share Your Wishes
                  </h2>
                  <p className="text-wedding-charcoal/60 font-sans text-sm">
                    Leave a special message for the happy couple
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block font-sans text-sm font-medium text-wedding-charcoal/70 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ravi & Family"
                      maxLength={100}
                      className="w-full px-4 py-3 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 focus:border-wedding-gold transition-all font-sans text-sm placeholder:text-wedding-charcoal/30"
                    />
                  </div>

                  <div>
                    <label className="block font-sans text-sm font-medium text-wedding-charcoal/70 mb-1.5">
                      Your Message
                    </label>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your heartfelt wishes here..."
                      rows={5}
                      maxLength={1000}
                      className="w-full px-4 py-3 border border-wedding-gold/30 rounded-lg bg-wedding-cream/50 focus:outline-none focus:ring-2 focus:ring-wedding-gold/40 focus:border-wedding-gold transition-all font-sans text-sm placeholder:text-wedding-charcoal/30 resize-none"
                    />
                    <p className="text-right text-xs text-wedding-charcoal/40 mt-1">
                      {message.length}/1000
                    </p>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 bg-gradient-to-r from-wedding-gold to-wedding-wine text-white rounded-lg font-sans text-sm tracking-wider uppercase flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-shadow duration-300"
                  >
                    {submitting ? (
                      <span className="animate-pulse">Sending...</span>
                    ) : (
                      <>
                        <FiSend size={16} />
                        Send Your Wishes
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 border-t border-wedding-gold/10">
             Copyright@2026 Inba software solutions
      </footer>
    </div>
  );
}
