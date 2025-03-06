import { Router } from 'express'
import express from "express";
import multer from "multer";


import { addClient } from '../controllers/Internal/addClient.controller.js';
import { addInterviewer } from '../controllers/Internal/addInterviewer.controller.js';

const router=express.Router()

router.route('/add-client').post(addClient)
router.route('/add-interviewer').post(addInterviewer)

export default router