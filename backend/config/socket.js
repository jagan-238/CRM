const { Server } = require('socket.io');
const socketService = require('../services/socket.service');

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // subscribe to user-room by userId (client should emit 'auth' with userId after connecting)
    socket.on('join_room', ({ room }) => {
      socket.join(room);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });

  // expose io for services
  socketService.init(io);
  return io;
}

module.exports = { initSocket };
