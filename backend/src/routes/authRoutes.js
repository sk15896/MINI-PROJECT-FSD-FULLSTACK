import express from 'express';
import {
  forgotPassword,
  getProfile,
  login,
  signup,
  updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/profile', protect, getProfile);
router.patch('/profile', protect, updateProfile);

export default router;
