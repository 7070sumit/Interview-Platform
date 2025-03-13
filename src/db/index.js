import { Sequelize } from "sequelize";
import { createCandidateModel } from "../models/candidate.model.js";
import { createClientModel } from "../models/client.model.js";
import { createInterviewerModel } from "../models/interviewer.model.js";
import { createInterviewModel } from "../models/interview.model.js";
import { createJobModel } from "../models/job.model.js";
import { createPaymentHistoryModel } from "../models/paymentHistory.model.js";
import { createInternalModel } from "../models/internalUsers.model.js";

const sequelize = new Sequelize(
    process.env.DATABASE_NAME,
    process.env.DATABASE_USER,
    process.env.DATABASE_PASSWORD,
    {
        host: process.env.DATABASE_URI,
        port: process.env.DATABASE_PORT,
        dialect: "postgres",
        logging: false,
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false,  
            },
        },
    }
);
const Client = createClientModel(sequelize);
const Candidate = createCandidateModel(sequelize);
const Internal=createInternalModel(sequelize)
const Interviewer = createInterviewerModel(sequelize);
const Interview = createInterviewModel(sequelize);
const Job = createJobModel(sequelize);
const PaymentHistory = createPaymentHistoryModel(sequelize);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected successfully.");
        await Client.sync();
        await Candidate.sync();
       
        await Job.sync();
        await Interviewer.sync();
       await Internal.sync()
        await Interview.sync();
        await PaymentHistory.sync();
        await sequelize.sync();
        console.log("All models were synchronized successfully.");
    } catch (error) {
        console.error("Database connection failed:", error);
    }
};

export { sequelize, connectDB, Candidate, Client, Interviewer, Interview, Job, PaymentHistory,Internal };