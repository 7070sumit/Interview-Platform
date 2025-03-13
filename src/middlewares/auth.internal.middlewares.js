import jwt from "jsonwebtoken"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"

const authenticateInternal=(req,res,next)=>{
    try {
        const token=req.cookies?.accessToken
        if(!token){
            throw new ApiError(401,"Missing access token. Please Login")
        }

        const decoded=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        req.internal={
            internalUserId:decoded.internalUserId,
            email:decoded.email,
        }
        next()
    } catch (error) {
        return res.status(401).json({error:"Unauthorized Access: Invalid or Expired token.",error})
    }
}


export {authenticateInternal}