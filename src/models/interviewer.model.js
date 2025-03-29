import {DataTypes} from "sequelize"
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

export const createInterviewerModel = (sequelize) => {
  const Interviewer = sequelize.define(
    "Interviewer",
    {
      interviewerId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        unique:true,
        allowNull: false,
        primaryKey: true,
      },
      firstName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      phone: {
        type: DataTypes.STRING(20), 
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      linkedInUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      profilePhoto:{
        type:DataTypes.STRING
      },
      jobTitle: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      currentCompany: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },

      currentCompanyLogo: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      experienceInYears: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      currentDesignation:{
        type:DataTypes.STRING,
        allowNull:true
      },
      interviewExperience:{
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      strength:{
        type:DataTypes.STRING,
        allowNull:true,
      },
      technicalSkills: {
        type: DataTypes.ARRAY(DataTypes.TEXT),
        defaultValue: [],
      },
      isAvailable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      accessToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      refreshToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      bankAccountHolderName:{
        type:DataTypes.STRING,
        allowNull:true
      },
      bankAccountNumber:{
        type:DataTypes.STRING,
        allowNull:true
      },
      bankIfscCode:{
        type:DataTypes.STRING,
        allowNull:true
      },
    },
    {
      timestamps: true,
      hooks: {
        beforeCreate: async (interviewer) => {
          interviewer.password = await bcrypt.hash(interviewer.password, 10);
        },
        beforeUpdate: async (interviewer) => {
            if (interviewer.changed("password")) {
              interviewer.password = await bcrypt.hash(interviewer.password, 10);
            }
        },
    },
    }
  );

  Interviewer.prototype.validatePassword=async function(password){
    return await bcrypt.compare(password,this.password)
  }
  Interviewer.prototype.generateAccessToken = function () {
    return jwt.sign(
        {
            interviewerId: this.interviewerId,
            email: this.email,
            firstName: this.firstName,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
        }
    );
};

Interviewer.prototype.generateRefreshToken = function () {
    return jwt.sign(
        {
            interviewerId: this.interviewerId,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
        }
    );
};

  return Interviewer;
};
