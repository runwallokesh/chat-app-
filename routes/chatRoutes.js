const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const verifyToken = require('../middleware/auth');

router.get('/messages', verifyToken, chatController.getMessages);

module.exports = router;
