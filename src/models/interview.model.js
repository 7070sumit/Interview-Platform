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
      interviewerMeetingLink: {
        type: DataTypes.STRING(500), 
      },
      candidateMeetingLink:{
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
