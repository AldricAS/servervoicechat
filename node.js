const io = require("socket.io")(3000, {
  cors: { origin: "*" }
});

const rooms = {};

io.on("connection", socket => {

  socket.on("join", ({ room, name }) => {
    socket.join(room);
    socket.room = room;

    const users = [...io.sockets.adapter.rooms.get(room) || []]
      .filter(id => id !== socket.id);

    socket.emit("users", users);
    socket.to(room).emit("new-user", socket.id);
  });

  socket.on("offer", data =>
    io.to(data.to).emit("offer", { from: socket.id, offer: data.offer })
  );

  socket.on("answer", data =>
    io.to(data.to).emit("answer", { from: socket.id, answer: data.answer })
  );

  socket.on("candidate", data =>
    io.to(data.to).emit("candidate", { from: socket.id, candidate: data.candidate })
  );

  socket.on("disconnect", () => {
    socket.to(socket.room).emit("leave", socket.id);
  });

});

console.log("Signaling server running on port 3000");
