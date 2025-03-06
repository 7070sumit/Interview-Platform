import {Job} from "../../db/index.js"
import { Candidate } from "../../db/index.js"
import {Client} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import {uploadOnCloudinary} from "../../utils/cloudinary.js"

const addJob=asyncHandler(async(req,res)=>{
    try {

        const {jobTitle,jobRole,jobDescription,employmentType,hiringManagerEmail,totalPositions,essentials}=req.body
        const { clientId, clientEmail, CompanyName } = req.client;
        
         if(!jobTitle||!jobRole||!jobDescription||!essentials ||!hiringManagerEmail){
            throw new ApiError(400, "Please enter all the required fields")
         }
         const requiredEssentials = Array.isArray(essentials) ? essentials : essentials.split(",");
         const createJob=await Job.create({
            jobTitle,
            jobRole,
            jobDescription,
            employmentType,
            hiringManagerEmail,
            totalPositions,
            essentials:requiredEssentials,
            clientId,
         })
         const newJob=await Job.findOne({
            where:{jobId:createJob.jobId},
            attributes:{exclude:["clientId","updatedAt","createdAt","candidateId"]}
         })
    
         return res.status(201).json(
            new ApiResponse(200,newJob,"New Job Added Successfully")
        )

    } catch (error) {
       
        console.error("Error Adding a new Job.",error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" }); 
    }
})


const addCandidate=asyncHandler(async(req,res)=>{
    try {
        if(!req.client){
            throw new ApiError(401,"Unauthorized: Client information missing.")
        }

        const {firstName,lastName,email,phoneNumber}=req.body
        const { clientId, clientEmail, CompanyName } = req.client

        if(!firstName||!email||!phoneNumber){
            throw new ApiError(400,"Please enter all required fields.")
        }

        const existingCandidate=await Candidate.findOne({where:{email}})
        if(existingCandidate){
            throw new ApiError(400,"A candidate with this email is already registered for an interview.")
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


        const createCandidate=await Candidate.create({
            firstName,
            lastName,
            email,
            phoneNumber,
            resumeLink:resume?.url||"",
            photoLink:resume?.url||"",
            clientId,
        })
        const newCandidate=await Candidate.findOne({
            where:{candidateId:createCandidate.candidateId},
            attributes:{exclude:[,"skills","currentJobTitle","yearsOfExperience","clientId","updatedAt","createdAt","candidateId"]}
         })

         return res.status(201).json(
            new ApiResponse(200,newCandidate,"New Job Added Successfully")
        )

    } catch (error) {
        console.error("Error Adding a Candidate Job.",error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" }); 
    }

})


export {addJob,addCandidate}