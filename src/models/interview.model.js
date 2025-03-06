import { DataTypes } from "sequelize";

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
      meetingLink: {
        type: DataTypes.STRING(500),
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
      
    },
    {
      timestamps: true,
    }
  );

  return Interview;
};
