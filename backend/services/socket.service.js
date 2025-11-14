let ioInstance = null;

function init(io) {
  ioInstance = io;
}

function getIO() {
  if (!ioInstance) throw new Error('Socket.io not initialized');
  return ioInstance;
}

/**
 * send notification to a specific user room
 * userRoom: string (eg. user:{userId})
 */
function notifyUser(userRoom, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(userRoom).emit(event, payload);
}

module.exports = { init, getIO, notifyUser };
