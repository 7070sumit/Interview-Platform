import { Router } from 'express'
import express from "express";
import multer from "multer";
import { upload } from '../middlewares/multer.middlewares.js';
import { authenticateInternal } from '../middlewares/auth.internal.middlewares.js'

import { getInterviewDetails } from '../controllers/Client/assignInterviewer.js';


const router = express.Router()
router.route('/getInterviewerDetails').post(getInterviewDetails)


export default router