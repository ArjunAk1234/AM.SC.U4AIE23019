const dotenv = require("dotenv");
dotenv.config();
const axios = require("axios");
const url = "http://20.207.122.201/evaluation-service";
let accessToken = process.env.token;
let tokenExpiry = 1778057834;
async function Log(stack, level, packageName, message) {
    try {
        const token = accessToken
        const data = {
            stack,
            level,
            package: packageName,
            message
        };
        const response = await axios.post(`${url}/logs`, data,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        console.log("Log Sent Successfully");
        return response.data;
    } catch (error) {
        console.error(
            "Logging Error:",
            error.response?.data || error.message
        );
    }
}
module.exports = Log;


