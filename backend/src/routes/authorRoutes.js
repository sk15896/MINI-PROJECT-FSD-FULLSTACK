import express from 'express';
import {
  followAuthor,
  getAuthorByEmail,
  getAuthorById,
  getAuthors,
  unfollowAuthor,
} from '../controllers/authorController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getAuthors);
router.get('/email/:email', getAuthorByEmail);
router.post('/:id/follow', protect, followAuthor);
router.delete('/:id/follow', protect, unfollowAuthor);
router.get('/:id', getAuthorById);

export default router;
