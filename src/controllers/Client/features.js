import { Job, Candidate, Client } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { assignInterviewer } from "./assignInterviewer.js"

const addJob = asyncHandler(async (req, res) => {
    try {

        const { jobTitle, jobRole, jobDescription, employmentType, hiringManagerEmail, totalPositions, essentials,focusArea } = req.body
        const { clientId, clientEmail, CompanyName } = req.client;

        if (!jobTitle || !jobRole || !jobDescription || !essentials || !hiringManagerEmail ||! focusArea) {
            throw new ApiError(400, "Please enter all the required fields")
        }
        const requiredEssentials = Array.isArray(essentials) ? essentials : essentials.split(",");
        const requiredFocusArea=Array.isArray(focusArea) ? focusArea : focusArea.split(",");
        const createJob = await Job.create({
            jobTitle,
            jobRole,
            jobDescription,
            employmentType,
            hiringManagerEmail,
            totalPositions,
            essentials: requiredEssentials,
            clientId,
            focusArea:requiredFocusArea,
        })
        const newJob = await Job.findOne({
            where: { jobId: createJob.jobId },
            attributes: { exclude: ["clientId", "updatedAt", "createdAt", "candidateId"] }
        })

        return res.status(201).json(
            new ApiResponse(200, newJob, "New Job Added Successfully")
        )
    } catch (error) {

        console.error("Error Adding a new Job.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
})


const addCandidate = asyncHandler(async (req, res) => {
    try {
        if (!req.client) {
            throw new ApiError(401, "Unauthorized: Client information missing.")
        }

        const { firstName, lastName, email, phoneNumber,jobId } = req.body
        const { clientId, clientEmail, CompanyName } = req.client

        
         


        if (!firstName || !email || !phoneNumber) {
            throw new ApiError(400, "Please enter all required fields.")
        }

        const existingCandidate = await Candidate.findOne({ where: { email } })
        if (existingCandidate) {
            throw new ApiError(400, "A candidate with this email is already registered for an interview.")
        }
        const resumeLocalPath = req.files?.resume?.[0]?.path
        const photoLocalPath = req.files?.photo?.[0]?.path
        if (!resumeLocalPath || !photoLocalPath) {
            throw new ApiError(400, "Resume and Photo are required.")
        }

        const resume = await uploadOnCloudinary(resumeLocalPath)
        const photo = await uploadOnCloudinary(photoLocalPath)

        if (!resume || !photo) {
            throw new ApiError(400, "Error occurred while uploading the files.");
        }


        const createCandidate = await Candidate.create({
            firstName,
            lastName,
            email,
            phoneNumber,
            resumeLink: resume?.url || "",
            photoLink: resume?.url || "",
            clientId,
            jobId,
        })
        const newCandidate = await Candidate.findOne({
            where: { candidateId: createCandidate.candidateId },
            attributes: { exclude: [, "skills", "currentJobTitle", "yearsOfExperience", "clientId", "updatedAt", "createdAt",] }
        })

        
        assignInterviewer(newCandidate)
        return res.status(201).json(
            new ApiResponse(200, newCandidate, "New Candidate Added Successfully")
        )
      
    } catch (error) {
        console.error("Error Adding a Candidate Job.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }

})


const getAllJobs = asyncHandler(async (req, res) => {
    try {
        if (!req.client) {
            throw new ApiError(401, "Unauthorized: Client information missing.")
        }
        const clientId = req.client.clientId
        const jobs = await Job.findAll({ clientId })
        if (!jobs || jobs.length === 0) {
            throw new ApiError(404, "No jobs found for this client.")
        }
        res.status(200).json(new ApiResponse(200, jobs, "Jobs retrieved successfully."))
    } catch (error) {
        console.error("Error retrieving all jobs.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
})


const getAllCandidatesForClient=asyncHandler(async(req,res)=>{
    try {
        if (!req.client) {
            throw new ApiError(401, "Unauthorized: Client information missing.")
        }
        
        console.log("------",req.client);
        
    } catch (error) {
        console.error("Error retrieving all jobs.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
})


export { addJob, addCandidate, getAllJobs,getAllCandidatesForClient }