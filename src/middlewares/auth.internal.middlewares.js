import jwt from "jsonwebtoken"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"

const authenticateInternal=(req,res,next)=>{
    try {
        // console.log(req.cookies);
        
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