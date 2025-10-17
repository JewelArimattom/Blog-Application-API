const request = require('supertest');
const { app, dbReady } = require('../app');
const mongoose = require('mongoose');
const User = require('../models/User');

describe('Auth Endpoints', () => {
  beforeAll(async () => {
    await dbReady; // ensure connection
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  it('registers a new user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'user1', email: 'user1@example.com', password: 'secret123' })
      .expect(201);
    expect(res.body.data).toHaveProperty('id');
  });

  it('prevents duplicate username/email', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'dup', email: 'dup@example.com', password: 'secret123' });
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'dup', email: 'dup@example.com', password: 'secret123' })
      .expect(409);
    expect(res.body.error).toMatch(/already in use/i);
  });

  it('logs in existing user and returns a token', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'loginuser', email: 'login@example.com', password: 'secret123' });
    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'loginuser', password: 'secret123' })
      .expect(200);
    expect(res.body).toHaveProperty('token');
  });
});
