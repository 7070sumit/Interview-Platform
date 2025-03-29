import { Router } from 'express'
import express from "express";
import multer from "multer";
import { upload } from '../middlewares/multer.middlewares.js';
import { authenticateInternal } from '../middlewares/auth.internal.middlewares.js'


import { addClient } from '../controllers/Internal/addClient.controller.js';
import { addInterviewer } from '../controllers/Internal/addInterviewer.controller.js';
import { signInInternal } from '../controllers/Internal/auth.controller.js';
import { registerInternalUser } from "../controllers/Internal/auth.controller.js"
import { getAllClients,getAllInterviewers,getRecentInterviews,getAllInternalUsers } from '../controllers/Internal/features.internals.js';


const router = express.Router()


router.route('/getAllClients').get(authenticateInternal, getAllClients)
router.route('/getAllInterviewers').get(authenticateInternal,getAllInterviewers)
router.route('/signUp').post(registerInternalUser)
router.route('/signIn').post(signInInternal)
router.route('/add-client').post(
    upload.fields([
        {
            name: "companyLogo",
            maxCount: 1
        },
    ]),
    addClient
)
router.route('/add-interviewer').post(upload.fields([
    {
        name: "profilePhoto",
        maxCount: 1
    },
]),
    addInterviewer
)

router.route('/get-recents-interviews').get(authenticateInternal, getRecentInterviews)
router.route('/get-internal-users').get(authenticateInternal, getAllInternalUsers)


export default router