import express from 'express';
import { submitFeedback, getFeedbackList } from '../controllers/feedback.controller.js';
import { authenticateStaff, requireRole } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/index.js';

const router = express.Router();

// Public: Ticket buyers submit platform feedback
router.post('/', submitFeedback);

// Protected: Admins view platform feedback & rating summary
router.get('/', authenticateStaff, requireRole(ROLES.SUPER_ADMIN, ROLES.EVENT_ADMIN, ROLES.ADMIN), getFeedbackList);

export default router;
