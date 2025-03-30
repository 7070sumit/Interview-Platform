import fs from 'fs';
import path, { join } from 'path';
import { Job, Candidate, Client, Interviewer, Interview } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { Op } from "sequelize";
import jwt from "jsonwebtoken"
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { sendEmail } from "../../utils/sendEmail.js"
import { log } from 'console';

const RANK = {
    "SDE-I": 1,
    "SDET-I": 1,
    "DEVOPS-I": 1,
    "SDE-II": 2,
    "SDET-II": 2,
    "DEVOPS-II": 2,
    "SDE-III": 3,
    "EM": 4,
    "PM": 4
}

const assignInterviewer = asyncHandler(async (c) => {

    try {
        const candidate = await Candidate.findOne({
            where: { candidateId: c.dataValues.candidateId }
        });


        const job = await Job.findOne({
            where: { jobId: candidate.dataValues.jobId }
        });

        const candidateRank = RANK[job.dataValues.jobRole];


        const availableInterviewer = await Interviewer.findOne({
            where: {
                isAvailable: true,
                isActive: true,
                currentDesignation: {
                    [Op.in]: Object.keys(RANK).filter(currentDesignation => RANK[currentDesignation] > candidateRank)
                }
            },
            order: [['interviewExperience', 'DESC']]
        })

        await Promise.all([
            candidate.update({ interviewerId: availableInterviewer.interviewerId }),
            availableInterviewer.update({ isAvailable: false })
        ]);


        const interviewCandidateAssigned = {
            interviewerId: availableInterviewer.interviewerId,
            candidateId: candidate.candidateId
        }
        const interviewerToken = jwt.sign(interviewCandidateAssigned, process.env.URL_TOKEN_SECRET)
        console.log(interviewerToken);
        

        const emailTemplatePath = path.resolve('src/utils/interviewerFetchDetails.html');
        const htmlContent = await fs.promises.readFile(emailTemplatePath, 'utf8');
        const formLink = `${process.env.CORS_ORIGIN}/fetch-interview-details?token=${interviewerToken}`

        const customizedHtml = htmlContent
            .replace('${interviewerName}', availableInterviewer.firstName)
            .replace('${candidateName}', candidate.firstName)
            .replace(/\${position}/g, job.jobRole)
            .replace('${interviewScheduleForm}', formLink)
        await sendEmail(availableInterviewer.email, "Welcome to Recrumeta Platform!", customizedHtml)

    } catch (error) {
        console.log(error);
    }


})




const getInterviewDetails = asyncHandler(async (req, res) => {
    try {
        const { token, interviewDate, interviewTime, interviewStatus } = req.body;
        if (!token) {
            throw new ApiError(400, "Token is required");
        }
        if (!interviewDate || !interviewTime || !interviewStatus) {
            throw new ApiError(400, "Please enter all the required fields.")
        }

        const decoded = jwt.verify(token, process.env.URL_TOKEN_SECRET);
        if (!decoded || !decoded.interviewerId) {
            throw new ApiError(401, "Invalid or expired token");
        }



        const interviewer = await Interviewer.findOne({
            where: { interviewerId: decoded.interviewerId }
        });
        if (!interviewer) {
            throw new ApiError(404, "Interviewer not found");
        }

        const candidate = await Candidate.findOne({
            where: { candidateId: decoded.candidateId }
        });

        if (!candidate) {
            throw new ApiError(404, "Candidate not found");
        }



        const scheduledInterview = await Interview.create({
            interviewDate,
            interviewTime,
            interviewStatus,
            interviewerId: interviewer.interviewerId,
            candidateId: candidate.candidateId,
        })

        const interview= await Interview.findOne({
            where: { interviewerId:interviewer.interviewerId},
        })

        if (!scheduledInterview) {
            throw new ApiError(400, "Error occurred while creating interview data in the database.")
        }


        const emailTemplatePath = path.resolve('src/utils/candidateMail.html')

        fs.readFile(emailTemplatePath, 'utf8', (err, htmlContent) => {
            if (err) {
                console.error("Error reading email template:", err);
                return res.status(500).json({ error: "Failed to read email template" });
            }

            const user = {
                name: candidate.firstName,
            };

           
            const token = jwt.sign(user, process.env.MEETING_NAME_MASK);

            const joinInterviewLink = `${process.env.CORS_ORIGIN}/interview/${interview.meetingLink}?token=${token}`
            log(joinInterviewLink);

            const customizedHtml = htmlContent
                .replace('${candidateName}', candidate.firstName)
                .replace('${interviewDate}', scheduledInterview.interviewDate)
                .replace('${interviewTime}', scheduledInterview.interviewTime)
                .replace('${interviewerName}', interviewer.firstName)
                .replace('${duration}', "60")
                .replace('${joinInterviewLink}', joinInterviewLink)

            sendEmail(candidate.email, "Welcome to Recrumeta Platform!", customizedHtml)
        });






        return res.status(200).json(
            new ApiResponse(200, scheduledInterview, "Interview details fetched successfully")
        );

    } catch (error) {
        console.error(error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
});








export { assignInterviewer, getInterviewDetails }