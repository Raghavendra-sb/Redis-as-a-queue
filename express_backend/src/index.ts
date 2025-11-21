import express from "express"; 
// Importing Express to create an API server

import { createClient } from "redis";
// Importing Redis library so we can connect to Redis


const app = express();
// Creating an Express application

app.use(express.json());
// Allow Express to read JSON bodies from requests (req.body)


const client = createClient();
// Creating a Redis client to connect to Redis

client.on("error", (err) => console.log("Redis Client Error", err));
// If Redis faces any error, this line prints it in console


// API endpoint: POST /submit
app.post("/submit", async (req, res) => {

    // Extract problem data sent by the frontend (client/browser)
    const problemId = req.body.problemId;
    const code = req.body.code;
    const language = req.body.language;

    try {
        // Push job into Redis queue named "problems"
        // We convert the object into a JSON string before storing
        await client.lPush(
            "problems",
            JSON.stringify({ code, language, problemId })
        );

        // Send success response to the user
        res.status(200).send("Submission received and stored.");

    } catch (error) {
        // If Redis fails, log the error
        console.error("Redis error:", error);

        // Send error response to the client
        res.status(500).send("Failed to store submission.");
    }
});


// Function to start server after connecting to Redis
async function startServer() {
    try {
        await client.connect(); 
        // Connect to Redis server (must be awaited)

        console.log("Connected to Redis");

        // Start the Express server after Redis is connected
        app.listen(3000, () => {
            console.log("Server is running on port 3000");
        });

    } catch (error) {
        console.error("Failed to connect to Redis", error);
        // If Redis fails to connect, print error and do NOT start server
    }
}

startServer(); 
// Starting the entire setup
