require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || '*'
  })
);

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log('MongoDB Connected'))
.catch(err => console.log(err));

const messageSchema = new mongoose.Schema({
    senderId: String,
    receiverId: String,
    message: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  });
  
  const Message = mongoose.model('Message', messageSchema);

  app.post('/send', async (req, res) => {
    try {
      const { senderId, receiverId, message } = req.body;

      if (!senderId || !receiverId || !message || !message.trim()) {
        return res.status(400).json({ error: 'senderId, receiverId and message are required' });
      }

      const newMessage = new Message({
        senderId,
        receiverId,
        message: message.trim()
      });

      await newMessage.save();

      res.json({ success: true, data: newMessage });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/messages', async (req, res) => {
    try {
      const { user1, user2 } = req.query;
  
      const messages = await Message.find({
        $or: [
          { senderId: user1, receiverId: user2 },
          { senderId: user2, receiverId: user1 }
        ]
      }).sort({ createdAt: 1 }); // chronological order
  
      res.json(messages);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });