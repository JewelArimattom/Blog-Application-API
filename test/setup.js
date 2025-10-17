const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB = mongo.getUri();
  process.env.JWT_SECRET = 'testsecret';
});



afterAll(async () => {
  if (mongo) await mongo.stop();
  await mongoose.connection.close();
});
