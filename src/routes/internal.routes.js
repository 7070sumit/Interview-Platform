import { Router } from 'express'
import express from "express";
import multer from "multer";
import fs from 'fs';
import path from 'path';
import { upload } from '../middlewares/multer.middlewares.js';
import { authenticateInternal } from '../middlewares/auth.internal.middlewares.js'


import { addClient } from '../controllers/Internal/addClient.controller.js';
import { addInterviewer } from '../controllers/Internal/addInterviewer.controller.js';
import { signInInternal } from '../controllers/Internal/auth.controller.js';
import { registerInternalUser } from "../controllers/Internal/auth.controller.js"
import { getAllClients,getAllInterviewers,getRecentInterviews,getAllInternalUsers,getRecentInterviewerCandidateMappings } from '../controllers/Internal/features.internals.js';
import { sendEmail } from '../utils/sendEmail.js';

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







router.route('/send-email').post((req, res) => {
    const interviewerName="Sumit" 
    const email="sumit.kumar.mahto341@gmail.com" 
    const password="1234" 
    const loginUrl="http://localhost:3000/login"
    // Resolve the correct path to the email template
    const emailTemplatePath = path.resolve('src/utils/interviewerSignup.html');

    fs.readFile(emailTemplatePath, 'utf8', (err, htmlContent) => {
        if (err) {
            console.error("Error reading email template:", err);
            return res.status(500).json({ error: "Failed to read email template" });
        }

        // Replace placeholders with actual values
        const customizedHtml = htmlContent
            .replace('${interviewerName}', interviewerName)
            .replace('${email}', email)
            .replace('${password}', password)
            .replace('${loginUrl}', loginUrl);

        // Send the email
        sendEmail(email, "Welcome to Interview Platform!", customizedHtml)
            .then(() => res.json({ message: "Email sent successfully" }))
            .catch(error => {
                console.error("Error sending email:", error);
                res.status(500).json({ error: "Failed to send email" });
            });
    });
});


router.route('/get-recent-interviewer-candidate-mappings').get(authenticateInternal, getRecentInterviewerCandidateMappings)



export default router