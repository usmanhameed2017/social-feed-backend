import type { Server, Socket } from "socket.io";

// Socket connection
const connectSocket = (io: Server) => {
    // Connect
    io.on("connection", (socket: Socket) => {
        console.log(`Socket has connected: ${socket.id}`);

        // Escrow
        socket.on("joinOrderRoom", ({ orderId }) => {
            socket.join(orderId);
            console.log(`User has joined order room: ${orderId}`);
        });

        // Disconnect
        socket.on("disconnect", () => console.log(`Socket has disconnected: ${socket.id}`));
    });
};

export default connectSocket;