import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { Interview,Interviewer,Candidate } from "../../db/index.js";



const getAppointment=asyncHandler(async(req,res)=>{
    try {
        const {interviewerId,email,firstName}=req.interviewer

        const appointment=await Interview.findOne({where:{interviewerId,interviewStatus:'scheduled'}})

        if(!appointment){
            return res.status(200).json(new ApiResponse(200,appointment,"No appointments found."))
        }

        
    const interviewer=await Interviewer.findOne({where:{interviewerId:appointment.interviewerId}})
    const candidate=await Candidate.findOne({where:{candidateId:appointment.candidateId}})

    const newAppointment={
        interviewerName:interviewer.firstName,
        appDate:appointment.interviewDate,
        appTime:appointment.interviewTime,
        appLink:appointment.interviewerMeetingLink,
        candidate,
    }

    return res.status(200).json(new ApiResponse(200,{appointment:newAppointment},"Appointment fetch successfully."))




    } catch (error) {
        console.log(error);
        
        throw new ApiError(401,error)
    }

})


export {getAppointment}
