const express = require('express');
const { body, validationResult, query } = require('express-validator');
const auth = require('../middleware/auth');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const router = express.Router();

// GET /comments - optionally filter by post_id
router.get('/', [
  query('post_id').optional().isMongoId().withMessage('post_id must be a valid ObjectId')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const filter = {};
    if (req.query.post_id) filter.post = req.query.post_id;
    const comments = await Comment.find(filter).populate('author', 'username email').populate('post', 'title');
    res.json({ message: 'Comments retrieved successfully', data: comments, count: comments.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve comments', details: error.message });
  }
});

// GET /comments/:id - single comment
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('author', 'username email').populate('post', 'title');
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    res.json({ message: 'Comment retrieved successfully', data: comment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve comment', details: error.message });
  }
});

// POST /comments - create (auth required)
router.post('/', auth, [
  body('post').isMongoId().withMessage('Valid post id required'),
  body('content').isString().trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { post, content } = req.body;
    const exists = await Post.findById(post);
    if (!exists) return res.status(404).json({ error: 'Post not found' });
    const comment = await Comment.create({ post, content, author: req.user.id });
    res.status(201).json({ message: 'Comment created successfully', data: comment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create comment', details: error.message });
  }
});

// PUT /comments/:id - update (auth & owner)
router.put('/:id', auth, [
  body('content').optional().isString().trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized to update this comment' });
    if (req.body.content) comment.content = req.body.content;
    await comment.save();
    res.json({ message: 'Comment updated successfully', data: comment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update comment', details: error.message });
  }
});

// DELETE /comments/:id - delete (auth & owner)
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    if (comment.author.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized to delete this comment' });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully', data: comment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete comment', details: error.message });
  }
});

module.exports = router;