import { DataTypes } from "sequelize";

export const createCandidateModel = (sequelize) => {
  const Candidate = sequelize.define(
    "Candidate",
    {
      candidateId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        unique: true,
        allowNull: false,
        primaryKey: true,
      },
      firstName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING(100),
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      resumeLink: {
        type: DataTypes.STRING(500),
      },
      photoLink: {
        type: DataTypes.STRING(500),
      },
      yearsOfExperience: {
        type: DataTypes.INTEGER,
      },
      currentJobTitle: {
        type: DataTypes.STRING(255),
      },
      skills: {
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
       jobId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: "Jobs",
          key: "jobId",
        },
        onDelete: "CASCADE",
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
    },
    {
      timestamps: true,
    }
  );

  return Candidate;
};
