import express from 'express';
import { getEventInfo, getAllPublicEvents, getPublicStats, downloadSponsorshipProposal } from '../controllers/event.controller.js';
import { generalLimiter } from '../middleware/rateLimiter.middleware.js';

const router = express.Router();

router.get('/all', generalLimiter, getAllPublicEvents);
router.get('/stats', generalLimiter, getPublicStats);
router.get('/:eventId/sponsorship-proposal', generalLimiter, downloadSponsorshipProposal);
router.get('/', generalLimiter, getEventInfo);

export default router;

