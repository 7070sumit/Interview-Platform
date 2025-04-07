import { DataTypes, Sequelize } from "sequelize"
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config()

export const createInternalModel = (sequelize) => {
    const InternalUser = sequelize.define(
        "InternalUser", {
        internalUserId: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
            unique: true,
            primaryKey: true,
        },
        firstName:{
            type: DataTypes.STRING,
            // allowNull: false,
        },
        lastName:{
            type: DataTypes.STRING,
            // allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            }
        },
        contactNumber: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        profilePhoto:{
            type: DataTypes.STRING,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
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
                beforeCreate: async (InternalUser) => {
                    InternalUser.password = await bcrypt.hash(InternalUser.password, 10);
                },
                beforeUpdate: async (InternalUser) => {
                    if (InternalUser.changed("password")) {
                        InternalUser.password = await bcrypt.hash(InternalUser.password, 10);
                    }
                },
            },
        }

    )
    InternalUser.prototype.validatePassword=async function(password){
            return await bcrypt.compare(password,this.password)
        }
    
        InternalUser.prototype.generateAccessToken = function () {
            
            return jwt.sign(
                {
                    internalUserId: this.internalUserId,
                    email: this.email,
                },
                process.env.ACCESS_TOKEN_SECRET,
                {
                    expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
                }
            );
        };
        InternalUser.prototype.generateRefreshToken = function () {
            return jwt.sign(
                {
                    internalUserId: this.internalUserId,
                },
                process.env.REFRESH_TOKEN_SECRET,
                {
                    expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
                }
            );
        };
        return InternalUser
}