import { Job, Candidate, Client, Interview } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { assignInterviewer } from "./assignInterviewer.js"
import { Sequelize } from 'sequelize';

const addJob = asyncHandler(async (req, res) => {
    try {

        const { jobTitle, jobRole, jobDescription, employmentType, hiringManagerEmail, totalPositions, essentials, focusArea } = req.body
        const { clientId, clientEmail, CompanyName } = req.client;

        if (!jobTitle || !jobRole || !jobDescription || !essentials || !hiringManagerEmail || !focusArea) {
            throw new ApiError(400, "Please enter all the required fields")
        }
        const requiredEssentials = Array.isArray(essentials) ? essentials : essentials.split(",");
        const requiredFocusArea = Array.isArray(focusArea) ? focusArea : focusArea.split(",");
        const createJob = await Job.create({
            jobTitle,
            jobRole,
            jobDescription,
            employmentType,
            hiringManagerEmail,
            totalPositions,
            essentials: requiredEssentials,
            clientId,
            focusArea: requiredFocusArea,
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

        const { firstName, lastName, email, phoneNumber, jobId } = req.body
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


const getAllCandidatesForClient = asyncHandler(async (req, res) => {

    try {
        if (!req.client) {
            throw new ApiError(401, "Unauthorized: Client information missing.");
        }
        
        const clientId = req.client.clientId;
        
        // Fetch Candidates
        const candidates = await Candidate.findAll({
            where: { clientId },
            attributes: ['candidateId', 'firstName', 'lastName', 'email', 'jobId', 'createdAt']
        });
        
        // Fetch Jobs
        const jobIds = candidates.map(candidate => candidate.jobId).filter(Boolean);
        const jobs = jobIds.length > 0 
            ? await Job.findAll({
                where: { jobId: jobIds },
                attributes: ['jobId', 'jobRole']
            }) 
            : [];
        const jobMap = new Map(jobs.map(job => [job.jobId, job.jobRole]));
        
        // Fetch Interviews
        const candidateIds = candidates.map(candidate => candidate.candidateId);
        const interviews = candidateIds.length > 0
            ? await Interview.findAll({
                where: { candidateId: candidateIds },
                attributes: ['candidateId', 'interviewStatus', 'score']
            })
            : [];
        
        const interviewMap = new Map(interviews.map(interview => [
            interview.candidateId, 
            { 
                interviewStatus: interview.interviewStatus || 'Not Scheduled',
                score: interview.score || 'NA'
            }
        ]));
        
        // Date Formatting Function
        const formatDate = (date) => {
            if (!date) return 'N/A';
            const options = { weekday: 'short', day: 'numeric', month: 'short' }; 
            return new Date(date).toLocaleDateString('en-GB', options).toUpperCase();
        };
        
        // Tracking Counts
        let totalCandidates = candidates.length;
        let toBeScheduled = 0;
        let scheduled = 0;
        let recommended = 0;
        let rejected = 0;
        
        // Finalizing Candidate Data
        candidates.forEach(candidate => {
            candidate.dataValues.jobRole = jobMap.get(candidate.jobId) || 'N/A';
        
            const interviewDetails = interviewMap.get(candidate.candidateId) || {
                interviewStatus: 'Not Scheduled',
                score: 'NA'
            };
            
            candidate.dataValues.interviewStatus = interviewDetails.interviewStatus;
            candidate.dataValues.score = interviewDetails.score;
            candidate.dataValues.createdAt = formatDate(candidate.createdAt);
        
            // Count logic (case-insensitive)
            const status = interviewDetails.interviewStatus.toLowerCase();
            switch (status) {
                case 'not scheduled':
                    toBeScheduled++;
                    break;
                case 'scheduled':
                    scheduled++;
                    break;
                case 'recommended':
                    recommended++;
                    break;
                case 'rejected':
                    rejected++;
                    break;
            }
        });
        
        // Create Statistics Object
        const statistics = {
            totalCandidates,
            toBeScheduled,
            scheduled,
            recommended,
            rejected
        };
        
        res.status(200).json(new ApiResponse(200, { candidates,statistics }, "Candidates retrieved successfully."))

    } catch (error) {
        console.error("Error retrieving all jobs.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
})




const getAllJobsForClient = asyncHandler(async (req, res) => {
    try {
        if (!req.client) {
            throw new ApiError(401, "Unauthorized: Client information missing.");
        }

        const clientId = req.client.clientId;

        const jobs = await Job.findAll({ where: { clientId },
            attributes:['jobId','jobRole']
        });

        if (!jobs || jobs.length === 0) {
            throw new ApiError(401, "No Jobs found");
        }

        // Fetch candidate count for each job
        const jobsWithCandidateCount = await Promise.all(
            jobs.map(async (job) => {
                const candidateCount = await Candidate.count({ where: { jobId: job.jobId } });
                return { ...job.toJSON(), candidateCount };
            })
        );

        res.status(200).json(new ApiResponse(200, { jobs: jobsWithCandidateCount }, "Jobs and candidate counts retrieved successfully."));
    } catch (error) {
        console.error("Error retrieving all jobs.", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" });
    }
});



export { addJob, addCandidate, getAllJobs, getAllCandidatesForClient,getAllJobsForClient }