// const { describe, it } = require('node:test');
// const request = require('supertest');
// const app = require('../server');
// const assert = require('node:assert/strict');

// describe('GET /login', () => {
//   it('returns status 200', async () => {
//     const res = await request(app).get('/login');
//     assert.equal(res.status, 200);
//   });
// });

// describe('GET /claim/1 logged out', () => {
//   it('returns status 302', async () => {
//     const res = await request(app).get('/claim/1');
//     assert.equal(res.status, 302);
//   });
// });

// describe('GET /export logged out', () => {
//   it('returns status 302', async () => {
//     const res = await request(app).get('/export');
//     assert.equal(res.status, 302);
//   });
// });

// describe('GET /admin/users logged out', () => {
//   it('returns status 302', async () => {
//     const res = await request(app).get('/admin/users');
//     assert.equal(res.status, 302);
//   });
// });

// describe('GET /debug/config logged out', () => {
//   it('returns status 302', async () => {
//     const res = await request(app).get('/debug/config');
//     assert.equal(res.status, 302);
//   });
// });

// const agent = request.agent(app);

// describe('Log In', () => {
//   it('returns status 200', async () => {
//     const res = await agent.post('/login').send({
//       username: "jdoe",
//       password: "password1"
//     });
//     assert.equal(res.status, 302);
//   });
// });

// describe('GET /claim/1 logged in', () => {
//   it('returns status 200', async () => {
//     const res = await agent.get('/claim/1');
//     assert.equal(res.status, 200);
//   });
// });

// describe('GET /export logged in', () => {
//   it('returns status 200', async () => {
//     const res = await agent.get('/export');
//     assert.equal(res.status, 403);
//   });
// });

// describe('GET /admin/users logged in', () => {
//   it('returns status 200', async () => {
//     const res = await agent.get('/admin/users');
//     assert.equal(res.status, 403);
//   });
// });

// describe('GET /debug/config logged in', () => {
//   it('returns status 200', async () => {
//     const res = await agent.get('/debug/config');
//     assert.equal(res.status, 403);
//   });
// });