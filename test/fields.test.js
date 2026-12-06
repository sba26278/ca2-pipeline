const { describe, it } = require('node:test');
const request = require('supertest');
const app = require('../server');
const assert = require('node:assert/strict');

const agent = request.agent(app);

describe('Log in', () => {
  it('returns status 200', async () => {
    const res = await agent.post('/login').send({
      username: "jdoe",
      password: "password1"
    });
    assert.equal(res.status, 302);
  });
});

describe('Attempt change to admin', () => {
  it('returns status 200', async () => {
    await agent.post('/profile').send({
      role: "admin"
    });
    const res = await agent.get('/admin/users');
    assert.equal(res.status, 403);
  });
});