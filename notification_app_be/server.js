const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const http = require("http");
const { Server } = require("socket.io");
const Log = require("../logging_middleware/middleware.js");
const app = express();
const server = http.createServer(app);
app.use(cors());
app.use(express.json());

const PORT = 8006;
const url = "http://20.207.122.201/evaluation-service";
let accessToken = process.env.token;
let tokenExpiry = 1778057834;

async function fetchNotifications() {

    try {

        if (!accessToken) {
            return
        }

        const response = await axios.get(
            "http://20.207.122.201/evaluation-service/notifications",
            {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        );

        await Log(
            "backend",
            "info",
            "service",
            "Notifications fetched successfully"
        );

        return response.data.notifications;

    } catch (err) {

        await Log(
            "backend",
            "error",
            "service",
            err.message
        );

        return [];
    }
}


const weights = {
    Placement: 3,
    Result: 2,
    Event: 1
};

function calculateScore(notification) {

    const age =
        (Date.now() - new Date(notification.Timestamp)) / 1000;

    return weights[notification.Type] * 100000 - age;
}

function getTopNotifications(notifications, limit = 10) {

    return notifications
        .sort((a, b) =>
            calculateScore(b) - calculateScore(a)
        )
        .slice(0, limit);
}


app.get("/notifications", async (req, res) => {

    const notifications = await fetchNotifications();

    res.json(notifications);
});

app.get("/priority", async (req, res) => {

    const notifications = await fetchNotifications();

    const top = getTopNotifications(notifications);

    await Log(
        "backend",
        "info",
        "service",
        "Priority notifications calculated"
    );

    res.json(top);
});
server.listen(PORT, async () => {

    await Log(
        "backend",
        "info",
        "server",
        `Server started on ${PORT}`
    );

    console.log(`Server Running on ${PORT}`);
});