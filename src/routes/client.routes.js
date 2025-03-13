import { Router } from 'express'
import express from "express";
import multer from "multer";
import { upload } from '../middlewares/multer.middlewares.js';

import { authenticateClient } from '../middlewares/verifyJWT.client.js';


import { signInClient } from '../controllers/Client/auth.controller.js';
import { addJob,addCandidate } from '../controllers/Client/features.js';



const router=express.Router()


router.route('/signIn').post(signInClient)

//features
router.route('/add-job').post(authenticateClient,addJob)
router.route('/add-candidate').post(
    authenticateClient,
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
    addCandidate
);

export default router