import jwt from "jsonwebtoken"
import { ApiError } from "../utils/apiError.js"
import { ApiResponse } from "../utils/apiResponse.js"


const authenticateCompany=(req,res,next)=>{
   try {
           const token = req.cookies?.accessToken;
           if (!token) {
               return res.status(401).json({ error: "Unauthorized Access: Missing access token. Please login." });
           }
   
           const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
          
           
           req.client = {
            clientId:decoded.clientId,
            clientEmail:decoded.email,
            CompanyName:decoded.CompanyName
           };
           next();
       } catch (error) {
           if (error.name === "JsonWebTokenError") {
               return res.status(401).json({ error: "Unauthorized Access: Invalid token." });
           } else if (error.name === "TokenExpiredError") {
               return res.status(401).json({ error: "Unauthorized Access: Token has expired." });
           } else {
               return res.status(500).json({ error: "Internal Server Error." });
           }
       }
}

export {authenticateCompany}