// server/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const notesRouter = require('./routes/notes');
const authRouter = require('./routes/auth'); // import router
const userRouter = require('./routes/user'); // import router
const taskRoutes = require('./routes/tasks');
const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/notes', notesRouter);

app.use('/api/auth', authRouter);            // use router

app.use('/api/users', userRouter);

app.use('/api/tasks', taskRoutes);

// simple error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log('Server running on port', PORT));
  })
  .catch(err => {
    console.error('DB connection error:', err);
  });
