import express from 'express';
import { createInquiry, getAllInquiries, getUserInquiries, trackInquiryByRef, getInquiryById, updateInquiryStatus, deleteInquiry } from '../controllers/inquiryController.js';
import { protect, optionalAuth, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', optionalAuth, createInquiry);
router.get('/track/:trackingId', trackInquiryByRef);
router.get('/my', protect, getUserInquiries);
router.get('/', protect, authorize('ADMIN'), getAllInquiries);
router.get('/:id', protect, getInquiryById);
router.put('/:id', protect, authorize('ADMIN'), updateInquiryStatus);
router.delete('/:id', protect, authorize('ADMIN'), deleteInquiry);

export default router;
