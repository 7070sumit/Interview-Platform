import { Router } from 'express'
import express from "express";
import multer from "multer";
import { upload } from '../middlewares/multer.middlewares.js';
import { authenticateInternal } from '../middlewares/auth.internal.middlewares.js'

import { authenticateInterviewer } from '../middlewares/auth.interviewer.middleware.js';
import { getAppointment } from '../controllers/Interviewer/features.js';


import {signInInterviewer} from "../controllers/Interviewer/auth.controller.js"

const router=express.Router()

router.route('/signIn').post(signInInterviewer)
router.route('/my-appointments').get(authenticateInterviewer,getAppointment)


export default router