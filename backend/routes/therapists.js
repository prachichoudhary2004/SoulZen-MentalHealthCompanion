import { Router } from 'express';
import { getTherapists, bookAppointment } from '../controllers/therapistController.js';
import { auth } from '../middlewares/auth.js';

const router = Router();

// Public route to get all therapists
router.get('/', getTherapists);

// Protected route to book an appointment
router.post('/book', auth, bookAppointment);

export default router;
