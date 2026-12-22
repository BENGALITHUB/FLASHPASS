import React, { useState, useEffect } from 'react';
import { Star, X, Send, CheckCircle2, Sparkles, Loader2 } from 'lucide-react';
import { api } from '../../services/api';

const RATING_LABELS = {
  1: { text: 'Needs Work', color: 'text-danger' },
  2: { text: 'Okay', color: 'text-warning' },
  3: { text: 'Good', color: 'text-info' },
  4: { text: 'Great!', color: 'text-primary' },
  5: { text: 'Awesome!', color: 'text-success' }
};

const QUICK_TAGS = [
  'Fast Booking',
  'Smooth Payment',
  'Instant Pass',
  'Cool Design'
];

// Official Bengal IT Hub social profiles
const SOCIAL_LINKS = [
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/bengalithub?jplx=cW9kZGM1am0xdHlr',
    bgStyle: {
      background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)'
    },
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z" />
      </svg>
    )
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61585519843303',
    bgStyle: { background: '#1877F2' },
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
        <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13c-.3-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26v2.34H7.35v3.2h2.8V22h3.35Z" />
      </svg>
    )
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/bengal-it-hub/posts/?viewAsMember=true',
    bgStyle: { background: '#0A66C2' },
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    )
  }
];

export default function FeedbackPopupModal({ isOpen, onClose, passData }) {
  const [canClose, setCanClose] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Reveal the close (X) button silently after 6 seconds (no visible countdown)
  useEffect(() => {
    if (!isOpen) return;
    setCanClose(false);
    const timer = setTimeout(() => {
      setCanClose(true);
    }, 6000);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Allow Escape key only after the 6-second window
  useEffect(() => {
    if (!isOpen || !canClose) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, canClose, onClose]);

  if (!isOpen) return null;

  const displayRating = hoveredRating || rating;
  const ratingMeta = RATING_LABELS[displayRating];

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please tap a star rating first.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.submitFeedback({
        orderId: passData?.orderId || '',
        eventId: passData?.event?.slug || passData?.eventId || '',
        eventName: passData?.event?.name || '',
        holderName: passData?.holderName || '',
        phone: passData?.phone || '',
        email: passData?.email || '',
        rating,
        tags: selectedTags,
        comment,
        source: 'pass_popup'
      });
      setSubmitted(true);
      setTimeout(() => {
        onClose?.(true);
      }, 900);
    } catch (err) {
      setError(err?.message || 'Could not save feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fb-modal-title"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-[#11121c] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top accent bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-accent to-info" />

        {/* Delayed Cross (X) button — appears silently after 6 seconds */}
        {canClose && !submitted && (
          <button
            type="button"
            onClick={() => onClose?.(false)}
            aria-label="Close feedback and view QR pass"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-all duration-200 animate-in fade-in zoom-in-75"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="p-5 sm:p-6">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-success/15 border border-success/40 flex items-center justify-center text-success">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-comic text-2xl text-white uppercase tracking-wide">
                Thank You!
              </h3>
              <p className="text-xs font-mono text-text-muted">
                Revealing your QR pass now...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Header */}
              <div className="pr-8">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-primary font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-3 h-3" /> Quick Feedback
                </div>
                <h3 id="fb-modal-title" className="font-comic text-2xl sm:text-[26px] text-white leading-tight tracking-wide">
                  HOW WAS <span className="text-primary">FLASHPASS</span>?
                </h3>
                <p className="text-xs font-sans text-text-muted mt-1">
                  Your pass is ready behind this card! Rate your booking experience in 5 seconds.
                </p>
              </div>

              {/* Star Rating */}
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 text-center">
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= displayRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => { setRating(star); setError(''); }}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="p-1 transition-transform hover:scale-115 active:scale-95 focus:outline-none"
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            active
                              ? 'fill-primary text-primary drop-shadow-[0_0_8px_rgba(255,214,10,0.45)]'
                              : 'text-white/25 hover:text-white/50'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="h-4 mt-1.5 font-mono text-[11px] font-bold uppercase tracking-wider">
                  {ratingMeta ? (
                    <span className={ratingMeta.color}>{ratingMeta.text}</span>
                  ) : (
                    <span className="text-white/35">Tap a star to rate</span>
                  )}
                </div>
              </div>

              {/* Quick Experience Chips */}
              <div className="flex flex-wrap gap-1.5 justify-center">
                {QUICK_TAGS.map((tag) => {
                  const selected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-2.5 py-1 rounded-full font-mono text-[11px] font-bold border transition-all ${
                        selected
                          ? 'bg-info/20 border-info text-info'
                          : 'bg-white/[0.03] border-white/10 text-text-muted hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              {/* Optional Comment */}
              <div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={500}
                  placeholder="Any suggestions or thoughts? (Optional)"
                  className="w-full rounded-xl bg-white/[0.04] border border-white/10 focus:border-primary/60 focus:outline-none px-3 py-2 text-xs font-sans text-white placeholder:text-white/35 resize-none"
                />
              </div>

              {error && (
                <p className="text-center text-xs font-mono font-bold text-danger">
                  {error}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary/90 text-black font-comic text-lg uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-[0_6px_20px_rgba(255,214,10,0.25)] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit &amp; View QR Pass</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Follow us on + Powered by Bengal IT Hub */}
          <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Follow us on
              </span>
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow Bengal IT Hub on ${soc.name}`}
                    title={soc.name}
                    style={soc.bgStyle}
                    className="w-7 h-7 rounded-lg flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                  >
                    {soc.icon}
                  </a>
                ))}
              </div>
            </div>
            <div className="font-mono text-[10px] tracking-widest uppercase text-white/45">
              Powered by <span className="text-white/85 font-bold">Bengal IT Hub</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
