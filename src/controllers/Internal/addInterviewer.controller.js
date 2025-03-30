import fs from 'fs';
import path from 'path';
import {Interviewer} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'
import { uploadOnCloudinary } from "../../utils/cloudinary.js"
import { sendEmail } from "../../utils/sendEmail.js"

const addInterviewer=asyncHandler(async(req,res)=>{
    try {
        
        
        const {firstName,lastName,email,phone,password,confirmPassword,currentCompany,linkedInUrl,jobTitle,experienceInYears,technicalSkills,currentDesignation,interviewExperience,strength}=req.body

        if(!firstName||!email||!phone||!password||!confirmPassword||!linkedInUrl||!jobTitle||!currentCompany||!experienceInYears||!technicalSkills){
            throw new ApiError(400,"Please enter all the required fields")
        }

        if (password!==confirmPassword){
            throw new ApiError(400, "Password and confirm must be same.")
        }
        const pass=password
        const skills=technicalSkills.split(",")

        const existingInterviewer=await Interviewer.findOne({where:{email}})
        if (existingInterviewer){
            throw new ApiError(400,"A interviewer with the following email is already registered.")
        }

        const profilePhotoLocalPath=req.files?.profilePhoto?.[0]?.path
        let profilePhoto
        if(profilePhotoLocalPath){
            profilePhoto=await uploadOnCloudinary(profilePhotoLocalPath)
            if(!profilePhoto){
                throw new ApiError(400,"Error occurred while uploading profile photo on cloudinary.")
            }
        }

       


        const newInterviewer=await Interviewer.create({
            firstName,
            lastName,
            phone,
            email,
            password,
            confirmPassword,
            linkedInUrl,
            jobTitle,
            currentCompany,
            experienceInYears,
            technicalSkills:skills,
            profilePhoto:profilePhoto?.url||"",
            interviewExperience,
            currentDesignation,
            strength,
        })

        const emailTemplatePath = path.resolve('src/utils/interviewerSignup.html');
        const htmlContent = await fs.promises.readFile(emailTemplatePath, 'utf8');

        const customizedHtml = htmlContent
            .replace('${interviewerName}', newInterviewer.firstName)
            .replace('${email}', newInterviewer.email)
            .replace('${password}', pass);

            await sendEmail(email, "Welcome to Recrumeta Platform!", customizedHtml);


        return res.status(201).json(
            new ApiResponse(200,newInterviewer,"Interviewer registered successfully.")
        )


    } catch (error) {
        console.error("Error registering Interviewer",error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({ errorMessage: error.message });
        }
        return res.status(500).json({ errorMessage: "Internal Server Error" }); 
    }
})

export {addInterviewer}