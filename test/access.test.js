const { describe, it } = require('node:test');
const request = require('supertest');
const app = require('../server');

const assert = require('node:assert/strict');

describe('GET /login', () => {
  it('returns status 200', async () => {
    const res = await request(app).get('/login');
    assert.equal(res.status, 200);
  });
});