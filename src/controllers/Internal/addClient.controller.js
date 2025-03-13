import {Client} from "../../db/index.js"
import { asyncHandler } from '../../utils/asyncHandler.js'
import { ApiError } from '../../utils/ApiError.js'
import { ApiResponse } from '../../utils/ApiResponse.js'



const addClient=asyncHandler(async(req,res,next)=>{
    try {
       
        console.log(req.body);
        
        const {companyName,email,password, confirmPassword, pocName, pocContactNumber,pocEmail, industry, interviewAmount,address, companyWebsite,companyLogo}=req.body
        
        if(!companyName||!email||!pocName||!pocContactNumber||!interviewAmount||!address||!pocEmail ||!password||!confirmPassword){
            throw new ApiError(400,"Please enter all the required fields.")
        }
        if (password!==confirmPassword){
            throw new ApiError(400,"Password and confirm password must be same.")
        }

        const existingClient=await Client.findOne({where:{email}})
        if(existingClient){
            throw new ApiError(400,"A Client with the following email is already registered.")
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
        })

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