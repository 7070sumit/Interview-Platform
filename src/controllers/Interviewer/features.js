import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { Interview, Interviewer, Candidate, Job } from "../../db/index.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";

const getAppointment=asyncHandler(async(req,res)=>{
    try {
        
        
        const {interviewerId,email,firstName}=req.interviewer
        console.log(interviewerId,email,firstName);

        const appointment=await Interview.findOne({where:{interviewerId,interviewStatus:'scheduled'}})

        if(!appointment){
            return res.status(200).json(new ApiResponse(200,appointment,"No appointments found."))
        }

        
    const interviewer=await Interviewer.findOne({where:{interviewerId:appointment.interviewerId}})
    const candidate=await Candidate.findOne({where:{candidateId:appointment.candidateId}})
    const job=await Job.findOne({where:{jobId:candidate.jobId}})

    const newAppointment={
        interviewerId:interviewer.id,
        interviewerName:interviewer.firstName,
        candidateFirstName:candidate.firstName,
        candidateLastName:candidate.lastName,
        appDate:appointment.interviewDate,
        appTime:appointment.interviewTime,
        hiringRole:job.jobRole,
        candidatePhoto:candidate.photoLink,
        candidateResume:candidate.resumeLink,
        meetingId:appointment.meetingLink,
        jobRequirement:job.essentials,
        focusArea:job.focusArea,
        jobDescription:job.jobDescription,
    }

    return res.status(200).json(new ApiResponse(200,{appointment:newAppointment},"Appointment fetch successfully."))




    } catch (error) {
        console.log(error);
        
        throw new ApiError(401,error)
    }

})

const updateInterviewer = asyncHandler(async(req, res) => {
    try {
        const {interviewerId} = req.interviewer
        const updates = req.body

        const profilePhotoLocalPath = req.files?.profilePhoto?.[0]?.path
        let profilePhoto
        if(profilePhotoLocalPath){
            profilePhoto = await uploadOnCloudinary(profilePhotoLocalPath)
            if(!profilePhoto){
                throw new ApiError(400,"Error occurred while uploading profile photo on cloudinary.")
            }
        }

        
        updates.profilePhoto = profilePhoto?.url || "";

       
        const protectedFields = ['firstName', 'lastName', 'email', 'phone']
        protectedFields.forEach(field => {
            if (field in updates) {
                delete updates[field]
            }
        })

    
        const bankFields = ['bankAccountHolderName', 'bankAccountNumber', 'bankIfscCode']
        const hasSomeBankFields = bankFields.some(field => field in updates)
        const hasAllBankFields = bankFields.every(field => field in updates && updates[field])

        if (hasSomeBankFields && !hasAllBankFields) {
            throw new ApiError(400, "All bank details (account holder name, account number, and IFSC code) must be provided together")
        }

        if (Object.keys(updates).length === 0) {
            throw new ApiError(400, "No valid fields to update")
        }

        const updatedInterviewer = await Interviewer.update(
            updates,
            {
                where: { interviewerId },
                returning: true
            }
        )

        if (!updatedInterviewer[0]) {
            throw new ApiError(404, "Interviewer not found or no changes made")
        }

        const interviewer = await Interviewer.findOne({
            where: { interviewerId },
            attributes: { exclude: ['password','isAvailabe,','isActive','accessToken','isAvailable','refreshToken', 'createdAt','updatedAt'] }
        })

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    interviewer: {
                        interviewer
            
                    }
                },
                "Interviewer updated successfully"
            )
        )

    } catch (error) {
        console.error("Update error:", error)
        throw new ApiError(500, error.message || "Error updating interviewer")
    }
})

const getInterviewer = asyncHandler(async(req, res) => {
    try {
        const {interviewerId} = req.interviewer

        const interviewer = await Interviewer.findOne({
            where: { interviewerId },
            attributes: { 
                exclude: [
                    'password',
                    'isAvailable',
                    'isActive',
                    'accessToken',
                    'refreshToken',
                    'createdAt',
                    'updatedAt'
                ] 
            }
        })

        if (!interviewer) {
            throw new ApiError(404, "Interviewer not found")
        }

        return res.status(200).json(
            new ApiResponse(
                200,
                { interviewer },
                "Interviewer details fetched successfully"
            )
        )

    } catch (error) {
        console.error("Error fetching interviewer:", error)
        throw new ApiError(500, error.message || "Error fetching interviewer details")
    }
})

export {
    getAppointment,
    updateInterviewer,
    getInterviewer
}
