// Initialize workers
const initializeWorkers = async () => {
    await Promise.all([
        import("./signupEmail.worker.js"),
        import("./otpEmail.worker.js")
    ]);
};

export default initializeWorkers;