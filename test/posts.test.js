const request = require('supertest');
const { app, dbReady } = require('../app');

async function registerAndLogin(username) {
  await request(app).post('/auth/register').send({ username, email: `${username}@ex.com`, password: 'secret123' });
  const login = await request(app).post('/auth/login').send({ username, password: 'secret123' });
  return login.body.token;
}

describe('Posts Endpoints', () => {
  let tokenUser1;
  let tokenUser2;
  beforeAll(async () => {
    await dbReady;
    tokenUser1 = await registerAndLogin('puser1');
    tokenUser2 = await registerAndLogin('puser2');
  });

  it('creates a post', async () => {
    const res = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ title: 'Title 1', content: 'Content 1' })
      .expect(201);
    expect(res.body.data).toHaveProperty('_id');
  });

  it('prevents creating a post without auth', async () => {
    await request(app)
      .post('/posts')
      .send({ title: 'No auth', content: 'No auth' })
      .expect(401);
  });

  it('prevents non-owner updating', async () => {
    const created = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ title: 'Owner Post', content: 'Owner Content' });
    const id = created.body.data._id;
    await request(app)
      .put(`/posts/${id}`)
      .set('Authorization', `Bearer ${tokenUser2}`)
      .send({ title: 'Hacked' })
      .expect(403);
  });

  it('owner updates successfully', async () => {
    const created = await request(app)
      .post('/posts')
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ title: 'Update Me', content: 'Old' });
    const id = created.body.data._id;
    const res = await request(app)
      .put(`/posts/${id}`)
      .set('Authorization', `Bearer ${tokenUser1}`)
      .send({ content: 'New' })
      .expect(200);
    expect(res.body.data.content).toBe('New');
  });
});
