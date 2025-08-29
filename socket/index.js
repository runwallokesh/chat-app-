const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
require('dotenv').config();

module.exports = (io) => {
  // Middleware to authenticate socket connection
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;  // client se token lena

    if (!token) {
      const err = new Error('Not authenticated');
      err.data = { content: 'Please provide a token' };
      return next(err);
    }

    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = user;  // verified user info socket me attach kar do
      next();
    } catch (error) {
      const err = new Error('Invalid token');
      err.data = { content: 'Token verification failed' };
      return next(err);
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 New client:', socket.id, 'User:', socket.user.username);

    socket.on('chat message', async (msgObj) => {
      try {
        // Sender ko socket.user.username se le lo, msgObj.sender ko trust mat karo
        const saved = await Message.create({ sender: socket.user.username, text: msgObj.text });
        io.emit('chat message', saved);
      } catch (err) {
        console.error('Error saving message:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('❌ Client disconnected');
    });
  });
};
