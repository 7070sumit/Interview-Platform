import { Client, Job, Candidate, Interviewer, Interview, Internal } from "../../db/index.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/apiError.js";
import { ApiResponse } from "../../utils/apiResponse.js";
import { Sequelize, Op } from "sequelize";
import jwt from 'jsonwebtoken';

const getAllClients = asyncHandler(async (req, res) => {
    try {
        const clientsData = await Client.findAll({
            attributes: [
                'clientId',
                'companyName',
                [Sequelize.literal('(SELECT COUNT(*) FROM "Jobs" WHERE "Jobs"."clientId" = "Client"."clientId")'), 'totalJobs'],
                [Sequelize.literal('(SELECT COUNT(*) FROM "Candidates" WHERE "Candidates"."clientId" = "Client"."clientId")'), 'totalCandidates']
            ],
        });
        

        res.status(200).json(new ApiResponse(200, clientsData, "Clients data fetched successfully"));
    } catch (error) {
        console.log(error);
        return next(new ApiError(500, "Failed to fetch client data", error));
    }
});

const getAllInterviewers=asyncHandler(async(req,res)=>{
    try {
        const interviewers=await Interviewer.findAll({
            attributes:['firstName','lastName','email','phone','strength','technicalSkills','experienceInYears']
        })
        res.status(200).json(new ApiResponse(200, interviewers, "Interviewers data fetched successfully"));

    } catch (error) {
        console.log(error);
        return next(new ApiError(500, "Failed to fetch Interviewer data", error));
    }
})

// Add utility function for calculating time ago
const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return `${seconds} second${seconds !== 1 ? 's' : ''} ago`;
};

const getRecentInterviews = asyncHandler(async (req, res) => {
    try {
        const twoHoursAgo = new Date(Date.now() - (2 * 60 * 60 * 1000));

        const recentInterviews = await Interview.findAll({
            where: {
                createdAt: {
                    [Op.gte]: twoHoursAgo
                }
            },
            attributes: ['interviewId', 'interviewStatus', 'createdAt', 'meetingLink', 'interviewerId', 'candidateId'],
            order: [['createdAt', 'DESC']]
        });

        // 2. Get interviewers for these interviews
        const interviewerIds = recentInterviews.map(interview => interview.interviewerId);
        const interviewers = await Interviewer.findAll({
            where: {
                interviewerId: interviewerIds
            },
            attributes: ['interviewerId', 'firstName', 'lastName']
        });

        // 3. Get candidates for these interviews
        const candidateIds = recentInterviews.map(interview => interview.candidateId);
        const candidates = await Candidate.findAll({
            where: {
                candidateId: candidateIds
            },
            attributes: ['candidateId', 'firstName', 'lastName', 'jobId']
        });

        // 4. Get jobs for these candidates
        const jobIds = candidates.map(candidate => candidate.jobId);
        const jobs = await Job.findAll({
            where: {
                jobId: jobIds
            },
            attributes: ['jobId', 'jobRole']
        });

        // 5. Create a map for quick lookups
        const interviewerMap = new Map(interviewers.map(i => [i.interviewerId, i]));
        const candidateMap = new Map(candidates.map(c => [c.candidateId, c]));
        const jobMap = new Map(jobs.map(j => [j.jobId, j]));

        // 6. Format the final response
        const formattedInterviews = recentInterviews.map(interview => {
            const interviewer = interviewerMap.get(interview.interviewerId);
            const candidate = candidateMap.get(interview.candidateId);
            const job = candidate ? jobMap.get(candidate.jobId) : null;

            return {
                interviewId: interview.interviewId,
                interviewerName: interviewer ? 
                    `${interviewer.firstName} ${interviewer.lastName}` : 
                    'Unknown Interviewer',
                candidateName: candidate ? 
                    `${candidate.firstName} ${candidate.lastName}` : 
                    'Unknown Candidate',
                jobRole: job ? job.jobRole : 'Unknown Role',
                interviewStatus: interview.interviewStatus,
                createdAt: interview.createdAt,
                timeAgo: getTimeAgo(interview.createdAt),
                meetingLink: interview.meetingLink
            };
        });

        return res.status(200).json(
            new ApiResponse(
                200, 
                { interviews: formattedInterviews }, 
                "Recent interviews fetched successfully"
            )
        );

    } catch (error) {
        console.error("Error fetching recent interviews:", error);
        throw new ApiError(500, "Failed to fetch recent interviews");
    }
});

const getAllInternalUsers = asyncHandler(async (req, res) => {
    try {
        const internalUsers = await Internal.findAll({
            attributes: [
                'firstName',
                'lastName',
                'email',
                'contactNumber',
                'profilePhoto',
                [
                    Sequelize.fn(
                        'to_char',
                        Sequelize.col('createdAt'),
                        'DD-MM-YYYY HH24:MI:SS'
                    ),
                    'addedOn'
                ]
            ],
            order: [['createdAt', 'DESC']]
        });

        const formattedUsers = internalUsers.map(user => ({
            name: `${user.firstName} ${user.lastName}`,
            email: user.email,
            contactNumber: user.contactNumber,
            profilePhoto: user.profilePhoto,
            addedOn: user.dataValues.addedOn
        }));
        

        return res.status(200).json(
            new ApiResponse(
                200,
                { users: formattedUsers },
                "Internal users fetched successfully"
            )
        );

    } catch (error) {
        console.error("Error fetching internal users:", error);
        throw new ApiError(500, "Failed to fetch internal users");
    }
});

const getRecentInterviewerCandidateMappings = asyncHandler(async (req, res) => {
    try {
        const twoHoursAgo = new Date(Date.now() - (2 * 60 * 60 * 1000));

        // Get all recent candidates
        const allRecentCandidates = await Candidate.findAll({
            where: {
                createdAt: {
                    [Op.gte]: twoHoursAgo
                }
            },
            attributes: ['candidateId', 'firstName', 'lastName', 'email', 'jobId', 'interviewerId', 'createdAt'],
            order: [['createdAt', 'DESC']]
        });

        // Get all interviews for these candidates
        const existingInterviews = await Interview.findAll({
            where: {
                candidateId: {
                    [Op.in]: allRecentCandidates.map(c => c.candidateId)
                }
            },
            attributes: ['candidateId']
        });

        // Filter out candidates who already have interviews scheduled
        const existingInterviewCandidateIds = new Set(existingInterviews.map(i => i.candidateId));
        const recentCandidates = allRecentCandidates.filter(
            candidate => !existingInterviewCandidateIds.has(candidate.candidateId)
        );

        // Get related data for filtered candidates
        const jobIds = [...new Set(recentCandidates.map(c => c.jobId))];
        const interviewerIds = [...new Set(recentCandidates.map(c => c.interviewerId).filter(Boolean))];

        const [jobs, interviewers] = await Promise.all([
            Job.findAll({
                where: { jobId: jobIds },
                attributes: ['jobId', 'jobRole', 'clientId']
            }),
            Interviewer.findAll({
                where: { interviewerId: interviewerIds },
                attributes: ['interviewerId', 'firstName', 'lastName']
            })
        ]);

        const jobMap = new Map(jobs.map(job => [job.jobId, job]));
        const interviewerMap = new Map(interviewers.map(int => [int.interviewerId, int]));

        // Format response with fetchInterviewDetails links
        const formattedMappings = recentCandidates.map(candidate => {
            const interviewCandidateAssigned = {
                interviewerId: candidate.interviewerId,
                candidateId: candidate.candidateId
            };

            const interviewToken = candidate.interviewerId ? 
                jwt.sign(interviewCandidateAssigned, process.env.URL_TOKEN_SECRET) : 
                null;

            const fetchInterviewDetails = interviewToken ? 
                `${process.env.CORS_ORIGIN}/fetch-interview-details?token=${interviewToken}` : 
                null;

            return {
                candidateId: candidate.candidateId,
                candidateName: `${candidate.firstName} ${candidate.lastName}`,
                candidateEmail: candidate.email,
                jobRole: jobMap.get(candidate.jobId)?.jobRole || 'Unassigned',
                interviewer: candidate.interviewerId 
                    ? `${interviewerMap.get(candidate.interviewerId)?.firstName || ''} ${interviewerMap.get(candidate.interviewerId)?.lastName || ''}`
                    : 'Not Assigned',
                timeAgo: getTimeAgo(candidate.createdAt),
                status: candidate.interviewerId ? 'Interviewer Assigned' : 'Pending Assignment',
                fetchInterviewDetails,
                createdAt: candidate.createdAt
            };
        });

        return res.status(200).json(
            new ApiResponse(
                200,
                { 
                    totalMappings: formattedMappings.length,
                    mappings: formattedMappings
                },
                "Recent interviewer-candidate mappings fetched successfully"
            )
        );

    } catch (error) {
        console.error("Error fetching recent mappings:", error);
        throw new ApiError(500, "Failed to fetch recent interviewer-candidate mappings");
    }
});

export { 
    getAllClients, 
    getAllInterviewers, 
    getRecentInterviews,
    getAllInternalUsers,
    getRecentInterviewerCandidateMappings 
};
