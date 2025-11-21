import { createClient } from "redis";

const client = createClient();

client.on("error", (err: Error) => console.log("Redis Client Error", err));


// Function to process each submission
async function processSubmission(submission: string) {
    // Convert Redis string into JSON object
    const { problemId, code, language } = JSON.parse(submission);

    console.log(`Processing submission for problemId ${problemId}...`);
    console.log(`Code: ${code}`);
    console.log(`Language: ${language}`);

    // Here your actual judge / compiler logic would run

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    console.log(
        `Finished processing submission for problemId ${problemId}.\n`
    );
}


// Worker: waits forever for new queue items
async function startWorker() {
    try {
        await client.connect();
        console.log("Worker connected to Redis.");

        // Main loop: always wait for new jobs
        while (true) {
            try {
                // BRPOP blocks until something arrives
                const submission = await client.brPop("problems", 0);

                // @ts-ignore (Redis types are weird for brPop)
                await processSubmission(submission.element);

            } catch (error) {
                console.error("Error processing submission:", error);

                // Here you can add logic:
                // - Save failed job somewhere
                // - Push job back to queue
                // - Log to a file
            }
        }

    } catch (error) {
        console.error("Failed to connect to Redis", error);
    }
}

startWorker();
