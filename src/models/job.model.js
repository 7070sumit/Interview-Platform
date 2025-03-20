import {DataTypes} from "sequelize"
import { v4 as uuidv4 } from "uuid";

export const createJobModel = (sequelize) => {
    const Job = sequelize.define(
      "Job",
      {
        jobId: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          unique:true,
          allowNull: false,
          primaryKey: true,
        },
        jobTitle: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        jobRole: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        jobDescription: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        employmentType: {
          type: DataTypes.STRING,
        },
        hiringManagerEmail: {
          type: DataTypes.STRING,
          allowNull: true,
          validate: {
            isEmail: true,
          },
        },
        totalPositions: {
          type: DataTypes.INTEGER,
        },
        essentials: {
          type: DataTypes.ARRAY(DataTypes.TEXT),
          defaultValue: [],
        },
        focusArea: {
          type: DataTypes.ARRAY(DataTypes.TEXT),
          defaultValue: [],
        },
        clientId: {
          type: DataTypes.UUID,
          allowNull: false,
          references: {
              model: "Clients",
              key: "clientId",
          },
          onDelete: "CASCADE",
      },
      candidateId: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
              model: "Candidates",
              key: "candidateId",
          },
          onDelete: "SET NULL",
      },
      },
      {
        timestamps: true,
      }
    );
  
    return Job;
  };