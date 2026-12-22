// Initialize workers
const initializeWorkers = async () => {
    await Promise.all([
        import("./signupEmail.worker.js")
    ]);
};

export default initializeWorkers;