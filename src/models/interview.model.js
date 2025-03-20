import { DataTypes } from "sequelize";
import { nanoid } from 'nanoid';

export const createInterviewModel = (sequelize) => {
  const Interview = sequelize.define(
    "Interview",
    {
      interviewId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        unique:true,
        allowNull: false,
        primaryKey: true,
      },
      meetingLink:{
        type: DataTypes.STRING(16),
        unique: true,
        allowNull: false,
        defaultValue: () => {
          return `RM-${nanoid(10)}`;
        }
      },
      interviewDate: {
        type: DataTypes.DATEONLY, 
      },
      interviewTime: {
        type: DataTypes.STRING(10),
      },
      interviewStatus: {
        type: DataTypes.STRING(100),
      },
      score: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      remark: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      cancellationReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      interviewerId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: "Interviewers",
          key: "interviewerId",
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
        onDelete: "CASCADE",
       },
    },
    {
      timestamps: true,
    }
  );

  return Interview;
};
