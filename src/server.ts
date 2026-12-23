import dotenv from "dotenv";
dotenv.config();
import startApp from "./app";
import connectDB from "./database/connection";
import cluster from "cluster";
import { cpus } from "os";
import initializeWorkers from "./workers";

// Start server
(async () => {
    try
    {
        if(cluster.isPrimary)
        {
            // Total CPU Cores
            const totalCPUS = cpus().length;

            // Info
            console.log(`Primary process ${process.pid} is running`);
            console.log(`Spawning ${totalCPUS} worker processes...`);

            // Spawn workers
            for(let i = 1; i <= 1; i++) cluster.fork();

            // Restart dead workers
            cluster.on("exit", (worker) => {
                console.log(`Worker ${worker.process.pid} died. Restarting...`);
                cluster.fork();
            });
        }
        else
        {
            // Connect database
            await connectDB();

            // Initialize workers
            await initializeWorkers();

            // Start app
            await startApp();
        }
    }
    catch(error)
    {
        console.log("Server startup failed:", error);
        process.exit(1);
    }
})();