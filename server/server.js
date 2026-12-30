

import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/DBconnect.js";
import userRoute from "./routes/UserRoute.js";
import messRoute from "./routes/MessRoute.js";
import http from "http";
import path from "path";
import { Server } from "socket.io";

const app = express();
const port = process.env.PORT || 5000;
// Middleware
app.use(express.json());
app.use(
  cors({
    origin: [
      "https://madechateasy.onrender.com",
      "https://chateasyy.netlify.app",
     "https://datechatweb2-o.onrender.com",
     "https://date-chat-2-o-f.onrender.com",
      "http://localhost:3000",
      "http://localhost:5173",
    ],
    credentials: true,
  })
);


connectDB();


app.use("/api/users", userRoute);
app.use("/api/mes", messRoute);

app.get("/", (req, res) => {
  res.send("<h1>Chat Server Running</h1>");
});

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:4200",
      "http://localhost:3000",
      "http://localhost:5173",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"], // fallback support
});

// Track online users
global.onlineUsers = new Map();

io.on("connection", (socket) => {
 

  // Register user with socket ID
  socket.on("add-user", (userId) => {
    if (userId) {
      onlineUsers.set(userId, socket.id);
     
    }
  });

  // Handle sending messages
  socket.on("send-msg", (data) => {


    const sendUserSocket = onlineUsers.get(data.to);
    if (sendUserSocket) {
      io.to(sendUserSocket).emit("msg-receive", {
        message: data.message,
        from: data.from,
        fromSelf: false,
      });

    }

    // Echo back to sender
    socket.emit("msg-receive", {
      message: data.message,
      from: data.from,
      fromSelf: true,
    });
  
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    for (let [userId, sockId] of onlineUsers.entries()) {
      if (sockId === socket.id) {
        onlineUsers.delete(userId);

        break;
      }
    }
  });
});


server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
