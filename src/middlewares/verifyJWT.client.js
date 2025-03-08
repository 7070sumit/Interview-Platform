import jwt from "jsonwebtoken"
import { ApiError } from "../utils/ApiError.js"


const authenticateClient=(req,res,next)=>{
    try {
        
        const token=req.cookies?.accessToken
        
        if(!token){
            throw new ApiError(401,"Missing access token. Please login.")
        }
        
        const decoded=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        req.client={
            clientId:decoded.clientId,
            clientEmail:decoded.email,
            CompanyName:decoded.CompanyName
        }
       next()
        
    } catch (error) {
        return res.status(401).json({error:"Unauthorized Access: Invalid or Expired token.",error})
    }
}

export {authenticateClient}