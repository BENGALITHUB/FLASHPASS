import crypto from 'crypto';
import Feedback from '../models/Feedback.js';

/**
 * Public endpoint: Submit software/booking feedback right after ticket purchase.
 * POST /api/v1/feedback
 */
export const submitFeedback = async (req, res) => {
  try {
    const {
      orderId = '',
      eventId = '',
      eventName = '',
      holderName = '',
      phone = '',
      email = '',
      rating,
      tags = [],
      comment = '',
      source = 'pass_popup'
    } = req.body || {};

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ ok: false, error: 'Please select a rating from 1 to 5 stars.' });
    }

    const cleanOrderId = String(orderId || '').trim().toUpperCase();
    const cleanTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 8)
      : [];
    const cleanComment = String(comment || '').trim().slice(0, 1000);

    // Prevent duplicate feedback for the same orderId
    if (cleanOrderId) {
      const existing = await Feedback.findOne({ orderId: cleanOrderId });
      if (existing) {
        existing.rating = numRating;
        existing.tags = cleanTags;
        existing.comment = cleanComment;
        await existing.save();
        return res.json({ ok: true, data: { feedbackId: existing.feedbackId, updated: true } });
      }
    }

    const feedbackId = `FB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const doc = await Feedback.create({
      feedbackId,
      orderId: cleanOrderId,
      eventId: String(eventId || '').trim().toLowerCase(),
      eventName: String(eventName || '').trim(),
      holderName: String(holderName || '').trim() || 'Guest',
      phone: String(phone || '').trim(),
      email: String(email || '').trim().toLowerCase(),
      rating: numRating,
      tags: cleanTags,
      comment: cleanComment,
      source: String(source || 'pass_popup').trim()
    });

    res.status(201).json({ ok: true, data: { feedbackId: doc.feedbackId } });
  } catch (err) {
    console.error('submitFeedback error:', err);
    res.status(500).json({ ok: false, error: 'Could not save feedback right now.' });
  }
};

/**
 * Admin endpoint: List software feedback & rating summary.
 * GET /api/v1/feedback
 */
export const getFeedbackList = async (req, res) => {
  try {
    const { eventId, rating } = req.query;
    const filter = {};
    if (eventId && eventId !== 'ALL') {
      filter.eventId = String(eventId).trim().toLowerCase();
    }
    if (rating && Number(rating) >= 1 && Number(rating) <= 5) {
      filter.rating = Number(rating);
    }

    const [items, allForStats] = await Promise.all([
      Feedback.find(filter).sort({ createdAt: -1 }).limit(300).lean(),
      Feedback.find(eventId && eventId !== 'ALL' ? { eventId: filter.eventId } : {}).select('rating').lean()
    ]);

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let sum = 0;
    for (const row of allForStats) {
      const r = Number(row.rating) || 0;
      if (distribution[r] !== undefined) distribution[r] += 1;
      sum += r;
    }
    const total = allForStats.length;
    const averageRating = total > 0 ? Number((sum / total).toFixed(2)) : 0;

    res.json({
      ok: true,
      data: {
        items,
        stats: { total, averageRating, distribution }
      }
    });
  } catch (err) {
    console.error('getFeedbackList error:', err);
    res.status(500).json({ ok: false, error: 'Failed to load feedback.' });
  }
};
