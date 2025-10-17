const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const router = express.Router();

// GET /posts - Get all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().populate('author', 'username email').sort({ createdAt: -1 });
    res.json({ message: 'Posts retrieved successfully', data: posts, count: posts.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve posts', details: error.message });
  }
});

// GET /posts/:id - Get single post
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username email');
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post retrieved successfully', data: post });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve post', details: error.message });
  }
});

// POST /posts - Create new post (auth required)
router.post('/', auth, [
  body('title').isString().trim().notEmpty(),
  body('content').isString().trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { title, content } = req.body;
    const post = await Post.create({ title, content, author: req.user.id });
    res.status(201).json({ message: 'Post created successfully', data: post });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create post', details: error.message });
  }
});

// PUT /posts/:id - Update post (auth required - only owner)
router.put('/:id', auth, [
  body('title').optional().isString().trim().notEmpty(),
  body('content').optional().isString().trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized to update this post' });
    if (req.body.title) post.title = req.body.title;
    if (req.body.content) post.content = req.body.content;
    await post.save();
    res.json({ message: 'Post updated successfully', data: post });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post', details: error.message });
  }
});

// DELETE /posts/:id - Delete post (auth required - only owner)
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized to delete this post' });
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.json({ message: 'Post deleted successfully', data: post });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post', details: error.message });
  }
});

module.exports = router;