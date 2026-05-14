const express = require("express");
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const app = express();
const { Server } = require("socket.io");
const http = require("http");

const db = require("./db");
const appRoutes = require("./routes");
const port = 4001;

app.use(cors());
app.use(bodyParser.json());

// 👇 Create HTTP server first
const server = http.createServer(app);
// 👇 Socket.IO
const io = new Server(server, { cors: { origin: "*" } });
app.use('/uploads', express.static(path.join(__dirname, 'components/fileupload/components/uploads')));
app.use("/api", appRoutes(io));

(async function () {
    try {
        await db.init();
    } catch (error) {
        console.log(error);
        process.exit(0);
    }
})();

server.listen(port, () => console.log("Server + Socket.IO started on port", port));

// 👇 Optional: global socket handlers (optional if you want to handle joins in one place)
io.on("connection", (socket) => {
  console.log("Client connected");
    socket.on("join", ({ hostId }) => {
        console.log(`Host ${hostId} joined their notification room`);
        socket.join(`host_${hostId}`);
    });
  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});