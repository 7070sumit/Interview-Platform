import fs from 'fs';
import path from 'path';
import {Client} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { sendEmail } from "../../utils/sendEmail.js"




const addClient=asyncHandler(async(req,res,next)=>{
    try {
        const {companyName,email,password, confirmPassword, pocName, pocContactNumber,pocEmail, industry,gstin, interviewAmount,address, companyWebsite}=req.body
        
        if(!companyName||!email||!pocName||!pocContactNumber||!interviewAmount||!address||!pocEmail ||!password||!confirmPassword||!gstin){
            throw new ApiError(400,"Please enter all the required fields.")
        }
        if (password!==confirmPassword){
            throw new ApiError(400,"Password and confirm password must be same.")
        }
        const pass=password
        const existingClient=await Client.findOne({where:{email}})
        if(existingClient){
            throw new ApiError(400,"A Client with the following email is already registered.")
        }

        const companyLogoLocalPath=req.files?.companyLogo?.[0]?.path
        

        const companyLogo=await uploadOnCloudinary(companyLogoLocalPath)

        if(!companyLogo){
            throw new ApiError(400,"Error occurred while uploading company logo on cloudinary.")
        }
        //Once Everything is verifing and completed send an email to the client that his account has been created with his password

        const newClient=await Client.create({
            companyName,
            email,
            password,
            pocName,
            pocContactNumber,
            industry,
            interviewAmount,
            companyWebsite,
            address,
            pocEmail,
            companyLogo,
            gstin,
            companyLogo:companyLogo?.url||""
        })
        const emailTemplatePath = path.resolve('src/utils/clientSignup.html');
        fs.readFile(emailTemplatePath, 'utf8', (err, htmlContent) => {
               if (err) {
                   console.error("Error reading email template:", err);
                   return res.status(500).json({ error: "Failed to read email template" });
               }
       
               
               const customizedHtml = htmlContent
                   .replace('${clientName}', newClient.companyName)
                   .replace('${email}', newClient.email)
                   .replace('${password}', pass)
               sendEmail(email, "Welcome to Recrumeta Platform!", customizedHtml)
                   .then(() => res.json({ message: "Email sent successfully" }))
                   .catch(error => {
                       console.error("Error sending email:", error);
                       res.status(500).json({ error: "Failed to send email" });
                   });
           });



        return res.status(201).json(
            new ApiResponse(200,newClient,"Client registered successfully")
        )




    } catch (error) {
        console.log(error);
        
        console.error("Error registering company:");
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" }); 
    }
})


export {addClient}