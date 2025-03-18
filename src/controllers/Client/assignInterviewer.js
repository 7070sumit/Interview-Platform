import { Job, Candidate, Client, Interviewer,Interview } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { Op } from "sequelize";
import jwt from "jsonwebtoken"
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"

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

        console.log(`Assigned interviewer: ${availableInterviewer.firstName} ${availableInterviewer.lastName}`);
        console.log(availableInterviewer.interviewerId);

        const interviewCandidateAssigned = {
            interviewerId: availableInterviewer.interviewerId,
            candidateId: candidate.candidateId
        }
        const interviewerToken = jwt.sign(interviewCandidateAssigned, process.env.URL_TOKEN_SECRET)
        console.log("Interviewer Token ", interviewerToken);
    } catch (error) {
        console.log(error);
    }


})




const getInterviewDetails = asyncHandler(async (req, res) => {
    try {
        const { token,interviewDate,interviewTime,interviewStatus  } = req.body;
        if (!token) {
            throw new ApiError(400, "Token is required");
        }
        if(!interviewDate||!interviewTime||!interviewStatus){
            throw new ApiError(400,"Please enter all the required fields.")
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

        //Generate indivisual meeting link for joining interviewer and candidate with token params
        const interviewerMeetingLink="https://xyz.com"
        const candidateMeetingLink="https://xyz.com"

        const scheduledInterview=await Interview.create({
            interviewerMeetingLink,
            candidateMeetingLink,
            interviewDate,
            interviewTime,
            interviewStatus,
            interviewerId:interviewer.interviewerId,
            candidateId:candidate.candidateId,
        })

        if(!scheduledInterview){
            throw new ApiError(400,"Error occurred while creating interview data in the database.")
        }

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