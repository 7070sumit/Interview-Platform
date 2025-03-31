import jwt from "jsonwebtoken"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"


const authenticateInterviewer=(req,res,next)=>{
    try {
        const token=req.cookies?.accessToken
        console.log(req.cookies);
        
        if(!token){
            throw new ApiError(401,"Missing access token. Please login.")
        }
        
        const decoded=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        
        req.interviewer={
            interviewerId:decoded.interviewerId,
            email:decoded.email,
            firstName:decoded.firstName
        }
        next()
    } catch (error) {
        return res.status(401).json({error:"Unauthorized Access: Invalid or Expired token.",error})
    }
}

export {authenticateInterviewer}