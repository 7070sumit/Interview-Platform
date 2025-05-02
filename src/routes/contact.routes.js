import { Router } from 'express';
import { sendContactEmail } from '../controllers/Landing/contact.controller.js';

const router = Router();

router.route('/').post(sendContactEmail);

export default router;