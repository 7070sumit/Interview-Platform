import { Router } from 'express'
import express from "express";
import multer from "multer";


import { addClient } from '../controllers/Internal/addClient.controller.js';
import { addInterviewer } from '../controllers/Internal/addInterviewer.controller.js';
import { signInInternal } from '../controllers/Internal/auth.controller.js';
import {registerInternalUser} from "../controllers/Internal/auth.controller.js"


const router=express.Router()

router.route('/signUp').post(registerInternalUser)
router.route('/signIn').post(signInInternal)
router.route('/add-client').post(addClient)
router.route('/add-interviewer').post(addInterviewer)


export default router