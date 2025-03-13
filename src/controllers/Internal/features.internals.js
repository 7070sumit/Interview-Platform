import { Client, Job, Candidate } from "../../db/index.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { Sequelize } from "sequelize";

const getAllClients = asyncHandler(async (req, res, next) => {
    try {
        const clientsData = await Client.findAll({
            attributes: [
                'clientId',
                'companyName',
                [Sequelize.literal('(SELECT COUNT(*) FROM "Jobs" WHERE "Jobs"."clientId" = "Client"."clientId")'), 'totalJobs'],
                [Sequelize.literal('(SELECT COUNT(*) FROM "Candidates" WHERE "Candidates"."clientId" = "Client"."clientId")'), 'totalCandidates']
            ],
        });
        

        res.status(200).json(new ApiResponse(200, clientsData, "Clients data fetched successfully"));
    } catch (error) {
        console.log(error);
        
        return next(new ApiError(500, "Failed to fetch client data", error));
    }
});

export { getAllClients };
