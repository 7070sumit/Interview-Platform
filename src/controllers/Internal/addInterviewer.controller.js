import {Interviewer} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'


const addInterviewer=asyncHandler(async(req,res)=>{
    try {
        const {firstName,lastName,email,phone,password,confirmPassword,linkedInUrl,jobTitle,currentCompany,currentCompanyLogo,experienceInYears,technicalSkills,profilePhoto}=req.body

        if(!firstName||!email||!phone||!password||!confirmPassword||!linkedInUrl||!jobTitle||!currentCompany||!experienceInYears||!technicalSkills){
            throw new ApiError(400,"Please enter all the required fields")
        }

        if (password!==confirmPassword){
            throw new ApiError(400, "Password and confirm must be same.")
        }
        const skills=technicalSkills.split(",")

        const existingInterviewer=await Interviewer.findOne({where:{email}})
        if (existingInterviewer){
            throw new ApiError(400,"A interviewer with the following email is already registered.")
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
            currentCompanyLogo,
            experienceInYears,
            technicalSkills:skills,
            profilePhoto
        })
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