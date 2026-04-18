import express from 'express';
import { getPosts, createPost, supportPost, addComment } from '../controllers/community.js';
import { auth } from '../middlewares/auth.js';

const router = express.Router();

router.get('/', getPosts);
router.post('/', auth, createPost);
router.put('/:id/support', auth, supportPost);
router.post('/:id/comment', auth, addComment);

export default router;
