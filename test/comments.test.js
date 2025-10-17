const request = require('supertest');
const { app, dbReady } = require('../app');

async function registerAndLogin(username) {
  await request(app).post('/auth/register').send({ username, email: `${username}@ex.com`, password: 'secret123' });
  const login = await request(app).post('/auth/login').send({ username, password: 'secret123' });
  return login.body.token;
}

describe('Comments Endpoints', () => {
  let token1;
  let token2;
  let postId;
  beforeAll(async () => {
    await dbReady;
    token1 = await registerAndLogin('cuser1');
    token2 = await registerAndLogin('cuser2');
    const postRes = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Post For Comments', content: 'Body' });
    postId = postRes.body.data._id;
  });

  it('creates a comment', async () => {
    const res = await request(app)
      .post('/comments')
      .set('Authorization', `Bearer ${token1}`)
      .send({ post: postId, content: 'Nice!' })
      .expect(201);
    expect(res.body.data).toHaveProperty('_id');
  });

  it('prevents non-owner updating comment', async () => {
    const created = await request(app)
      .post('/comments')
      .set('Authorization', `Bearer ${token1}`)
      .send({ post: postId, content: 'Original' });
    const id = created.body.data._id;
    await request(app)
      .put(`/comments/${id}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ content: 'Edited' })
      .expect(403);
  });

  it('owner deletes comment', async () => {
    const created = await request(app)
      .post('/comments')
      .set('Authorization', `Bearer ${token1}`)
      .send({ post: postId, content: 'To Delete' });
    const id = created.body.data._id;
    await request(app)
      .delete(`/comments/${id}`)
      .set('Authorization', `Bearer ${token1}`)
      .expect(200);
  });
});
