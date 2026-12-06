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

describe('GET /claim/1', () => {
  it('returns status 200', async () => {
    const res = await request(app).get('/claim/1');
    assert.equal(res.status, 200);
  });
});

describe('GET /export', () => {
  it('returns status 200', async () => {
    const res = await request(app).get('/export');
    assert.equal(res.status, 200);
  });
});

describe('GET /admin/users', () => {
  it('returns status 200', async () => {
    const res = await request(app).get('/admin/users');
    assert.equal(res.status, 200);
  });
});

describe('GET /debug/config', () => {
  it('returns status 200', async () => {
    const res = await request(app).get('/debug/config');
    assert.equal(res.status, 200);
  });
});