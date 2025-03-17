import { Job, Candidate, Client } from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"


const assignInterviewer=asyncHandler(async(candidate)=>{
   const candidateId=candidate.dataValues.candidateId
   
   const availabeInterviewer=await Interviewer.findOne({
    where:{isAvailabe:true,isActive:true}
   })
   
    
})

export {assignInterviewer}