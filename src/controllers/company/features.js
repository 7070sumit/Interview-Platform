import { PendingInterviewsModel } from "../../db/index.js";
import { InterviewModel } from "../../db/index.js";
import { asyncHandler } from '../../utils/asyncHandeler.js'
import { ApiError } from '../../utils/apiError.js'
import { ApiResponse } from '../../utils/apiResponse.js'
import {uploadOnCloudinary} from '../../utils/cloudinary.js'


const uploadCandidateDetails = asyncHandler(async (req, res, next) => {
    try {

        if (!req.company) {
            throw new ApiError(401, "Unauthorized: Company information missing.");
        }

        const { name, jobRole, email, jobDescription, essentials } = req.body;

        if (!name || !jobRole || !email || !jobDescription || !essentials) {
            throw new ApiError(400, "Please enter all required fields.");
        }

        const existingInterview = await PendingInterviewsModel.findOne({ where: { email}});

        if (existingInterview) {
            throw new ApiError(400, "A candidate with this email is already registered for an interview.");
        }

        const resumeLocalPath = req.files?.resume?.[0]?.path;
        const photoLocalPath = req.files?.photo?.[0]?.path;

        if (!resumeLocalPath || !photoLocalPath) {
            throw new ApiError(400, "Resume and Photo are required.");
        }

        const resume = await uploadOnCloudinary(resumeLocalPath);
        const photo = await uploadOnCloudinary(photoLocalPath);

        if (!resume || !photo) {
            throw new ApiError(400, "Error occurred while uploading the files.");
        }


        const interview = await PendingInterviewsModel.create({
            name,
            jobRole,
            email,
            jobDescription,
            essentials,
            resume: resume?.url || "",
            photo: photo?.url || "",
            companyId: req.company.companyId, 
        });

        res.status(201).json(new ApiResponse(201, interview, "Candidate details uploaded successfully."));
    } catch (error) {
        
        throw new ApiError(401,error?.message)
    }
});

export {uploadCandidateDetails}