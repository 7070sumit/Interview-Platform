import { Router } from 'express';
import { joinInterviewerApplication } from '../controllers/Landing/joinInterviewer.controller.js';

const router = Router();

router.route('/').post(joinInterviewerApplication);

export default router;