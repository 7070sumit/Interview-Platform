import {v2 as cloudinary} from "cloudinary"
import fs from "fs"

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET 
});


const uploadOnCloudinary = async (localFilePath) => {
    try {
      if (!localFilePath) return null;
      
      // Check if directory exists, create if not
      const dir = 'public/temp';
      if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
      }
      
      // Upload to cloudinary
      const response = await cloudinary.uploader.upload(localFilePath, {
        resource_type: "auto"
      });
      
      // File has been uploaded successfully
      console.log("File uploaded successfully", response.url);
      
      // Remove file from local storage
      try {
        fs.unlinkSync(localFilePath);
      } catch (unlinkError) {
        console.log("Error while removing temp file:", unlinkError);
      }
      
      return response;
      
    } catch (error) {
      // Remove the locally saved temp file as upload operation failed
      try {
        fs.unlinkSync(localFilePath);
      } catch (unlinkError) {
        console.log("Error while removing temp file:", unlinkError);
      }
      return null;
    }
  };


export {uploadOnCloudinary}