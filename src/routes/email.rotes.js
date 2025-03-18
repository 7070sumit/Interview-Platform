import express from "express";


import { getInterviewDetails } from '../controllers/Client/assignInterviewer.js';


const router = express.Router()
router.route('/getInterviewerDetails').post(getInterviewDetails)


export default router