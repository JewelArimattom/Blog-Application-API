const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const router = express.Router();

// PUT /update/post/:id - update post (auth & owner)
router.put('/post/:id', auth, [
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

// PUT /update/comment/:id - update comment (auth & owner)
router.put('/comment/:id', auth, [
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

module.exports = router;
