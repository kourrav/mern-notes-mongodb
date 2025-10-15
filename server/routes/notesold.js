// server/routes/notes.js
const express = require('express');
const router = express.Router();
const Note = require('../models/Note');

// GET all notes
router.get('/', async (req, res) => {
  const { userId } = req.query; // coming from frontend
  try {
    const notes = await Note.find({ userId });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single note
router.get('/:id', getNote, (req, res) => {
  res.json(res.note);
});

// CREATE note
router.post('/', async (req, res) => {
  const { title, content, userId } = req.body;
  if (!title) return res.status(400).json({ message: 'Title required' });
  const note = new Note({ title, content, userId });
  try {
    const newNote = await note.save();
    res.status(201).json(newNote);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE note
router.put('/:id', getNote, async (req, res) => {
  const { title, content } = req.body;
  if (title != null) res.note.title = title;
  if (content != null) res.note.content = content;
  try {
    const updated = await res.note.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE note
router.delete('/:id', getNote, async (req, res) => {
  try {
    await res.note.remove();
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// middleware to get note by id
async function getNote(req, res, next) {
  let note;
  try {
    note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
  res.note = note;
  next();
}

module.exports = router;
