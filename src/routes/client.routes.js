import { Router } from 'express'
import express from "express";
import multer from "multer";
import { upload } from '../middlewares/multer.middlewares.js';

import { authenticateCompany } from '../middlewares/auth.company.middleware.js';


import { signInClient } from '../controllers/Client/auth.controller.js';
import { addJob,addCandidate,getAllJobs,getAllCandidatesForClient,getAllJobsForClient } from '../controllers/Client/features.js';
import { assignInterviewer } from '../controllers/Client/assignInterviewer.js';



const router=express.Router()


router.route('/signIn').post(signInClient)

//features
router.route('/add-job').post(authenticateCompany,addJob)
router.route('/add-candidate').post(
    authenticateCompany,
    upload.fields([
        {
            name:"resume",
            maxCount:1
        },
        {
            name:"photo",
            maxCount:1
        }
    ]),
    addCandidate,
    assignInterviewer
);
router.route('/getAllJobs').get(authenticateCompany,getAllJobs)
router.route('/getAllCandidatesForClient').get(authenticateCompany,getAllCandidatesForClient)
router.route('/getAllJobsForClient').get(authenticateCompany,getAllJobsForClient)

export default router