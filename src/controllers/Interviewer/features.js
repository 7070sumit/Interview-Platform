import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { Interview,Interviewer,Candidate,Job } from "../../db/index.js";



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


export {getAppointment}
