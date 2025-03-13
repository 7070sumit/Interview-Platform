import {DataTypes} from "sequelize"
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config()
    
export const createClientModel=(sequelize)=>{
    const Client=sequelize.define(
        "Client",{
            clientId:{
                type:DataTypes.UUID,
                defaultValue:DataTypes.UUIDV4,
                allowNull:false,
                unique:true,
                primaryKey:true,
            },
            companyName:{
                type:DataTypes.STRING,
                allowNull:false,
                unique:true,
            },
            companyLogo:{
                type:DataTypes.STRING,
                allowNull:true,
            },
            email:{
                type:DataTypes.STRING,
                allowNull:false,
                unique:true,
                validate:{
                    isEmail:true,
                }
            },
            gstin:{
                type:DataTypes.STRING,
                allowNull:true
            },
            pocName:{
                type:DataTypes.STRING,
                allowNull:false,
            },
            pocContactNumber:{
                type:DataTypes.STRING,
                allowNull:false,
            },
            pocEmail:{
                type:DataTypes.STRING,
                allowNull:false,
                validate:{
                    isEmail:true,
                }
            },
            password:{
                type:DataTypes.STRING,
                allowNull:false,
            },
            industry:{
                type:DataTypes.STRING,
            },
            interviewAmount:{
                type:DataTypes.DOUBLE,
                allowNull:false
            },
            companyWebsite:{
                type:DataTypes.STRING
            },
            isActive:{
                type:DataTypes.BOOLEAN,
                defaultValue:true,
            },
            address:{
                type:DataTypes.STRING
            },
            accessToken: {
                type: DataTypes.TEXT,
                allowNull: true,
            },
            refreshToken: {
                type: DataTypes.TEXT,
                allowNull: true,
            },   
        },
        {
            timestamps: true,
            hooks: {
                beforeCreate: async (client) => {
                    client.password = await bcrypt.hash(client.password, 10);
                },
                beforeUpdate: async (client) => {
                    if (client.changed("password")) {
                        client.password = await bcrypt.hash(client.password, 10);
                    }
                },
            },
        }
    )
    Client.prototype.validatePassword=async function(password){
        return await bcrypt.compare(password,this.password)
    }

    Client.prototype.generateAccessToken = function () {
        
        return jwt.sign(
            {
                clientId: this.clientId,
                email: this.email,
                CompanyName: this.companyName,
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
            }
        );
    };
    Client.prototype.generateRefreshToken = function () {
        return jwt.sign(
            {
                clientId: this.clientId,
            },
            process.env.REFRESH_TOKEN_SECRET,
            {
                expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
            }
        );
    };
    return Client
}