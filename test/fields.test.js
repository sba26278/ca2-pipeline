const { describe, it } = require('node:test');
const request = require('supertest');
const app = require('../server');
const assert = require('node:assert/strict');

const agent = request.agent(app);

describe('Log In', () => {
  it('returns status 200', async () => {
    const res = await agent.post('/login').send({
      username: "jdoe",
      password: "password1"
    });
    assert.equal(res.status, 302);
  });
});

describe('Change to admin', () => {
  it('returns status 200', async () => {
    const res = await agent.post('/profile').send({
      role: "admin"
    });
    assert.equal(res.status, 302);
  });
});