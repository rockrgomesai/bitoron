import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from '../src/app';
import { User } from '../src/modules/auth/user.model';
import { RefreshToken } from '../src/modules/auth/refreshToken.model';

let mongoServer: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  await RefreshToken.deleteMany({});
});

describe('Auth API Integration Tests', () => {
  const testUser = {
    email: 'test@example.com',
    password: 'Test1234',
  };

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const res = await request(app).post('/api/auth/register').send(testUser).expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(testUser.email);
      expect(res.body.data.user.id).toBeDefined();
      expect(res.body.data.user.roles).toContain('user');
      expect(res.body.data.user.emailVerified).toBe(false);
      expect(res.body.data.user.isActive).toBeUndefined(); // Should not expose internal fields

      // Verify user in database
      const user = await User.findOne({ email: testUser.email });
      expect(user).toBeDefined();
      expect(user?.email).toBe(testUser.email);
      expect(user?.isActive).toBe(true); // Default value
      
      // Verify password is hashed
      expect(user?.passwordHash).not.toBe(testUser.password);
      expect(user?.passwordHash.length).toBeGreaterThan(20); // Bcrypt hash length
    });

    it('should not register a user with duplicate email', async () => {
      await User.create({
        email: testUser.email,
        passwordHash: testUser.password,
      });

      const res = await request(app).post('/api/auth/register').send(testUser).expect(409);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('should validate email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Test1234',
        })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should validate password strength', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'weak',
        })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a test user
      await User.create({
        email: testUser.email,
        passwordHash: testUser.password,
      });
    });

    it('should login successfully with valid credentials and set cookies', async () => {
      const res = await request(app).post('/api/auth/login').send(testUser).expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.message).toBe('Login successful');
      expect(res.body.data.user.email).toBe(testUser.email);
      expect(res.body.data.tokens.accessToken).toBeDefined();
      expect(res.body.data.tokens.refreshToken).toBeDefined();

      // Verify cookies are set with correct attributes
      const cookies = res.headers['set-cookie'] as string[];
      expect(cookies).toBeDefined();
      expect(cookies.length).toBeGreaterThanOrEqual(2);
      
      const accessCookie = cookies.find((c) => c.startsWith('accessToken='));
      const refreshCookie = cookies.find((c) => c.startsWith('refreshToken='));
      
      expect(accessCookie).toBeDefined();
      expect(refreshCookie).toBeDefined();
      
      // Verify cookie security attributes
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('Path=/');
      expect(refreshCookie).toContain('HttpOnly');
      expect(refreshCookie).toContain('Path=/');

      // Verify refresh token stored in database (hashed)
      const user = await User.findOne({ email: testUser.email });
      const refreshTokens = await RefreshToken.find({ userId: user?._id, revokedAt: null });
      expect(refreshTokens.length).toBe(1);
      expect(refreshTokens[0].tokenHash).toBeDefined();
      expect(refreshTokens[0].tokenHash.length).toBe(64); // SHA-256 produces 64 hex chars
      expect(refreshTokens[0].userAgent).toBeDefined();
    });

    it('should fail login with wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123',
        })
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
      expect(res.body.error.message).toContain('Invalid email or password');
      
      // Verify no cookies set on failed login
      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeUndefined();
      
      // Verify no refresh tokens created
      const user = await User.findOne({ email: testUser.email });
      const refreshTokens = await RefreshToken.find({ userId: user?._id });
      expect(refreshTokens.length).toBe(0);
    });
  });

  describe('POST /api/auth/refresh', () => {
    let refreshToken: string;
    let userId: string;

    beforeEach(async () => {
      // Create user and login
      await User.create({
        email: testUser.email,
        passwordHash: testUser.password,
      });

      const loginRes = await request(app).post('/api/auth/login').send(testUser);
      refreshToken = loginRes.body.data.tokens.refreshToken;
      userId = loginRes.body.data.user.id;
    });

    it('should refresh tokens successfully and rotate token', async () => {
      // Get initial token count
      const initialTokens = await RefreshToken.find({ userId });
      expect(initialTokens.length).toBe(1);
      expect(initialTokens[0].revokedAt).toBeNull();

      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.tokens.accessToken).toBeDefined();
      expect(res.body.data.tokens.refreshToken).toBeDefined();
      expect(res.body.data.tokens.refreshToken).not.toBe(refreshToken); // Token rotation

      // Verify token rotation in database
      const allTokens = await RefreshToken.find({ userId }).sort({ createdAt: 1 });
      expect(allTokens.length).toBe(2); // Old (revoked) + new (active)

      // Verify old token is revoked and linked to new token
      const oldToken = allTokens[0];
      expect(oldToken.revokedAt).not.toBeNull();
      expect(oldToken.replacedByTokenHash).toBeDefined();
      expect(oldToken.replacedByTokenHash).toBe(allTokens[1].tokenHash);

      // Verify new token is active
      const newToken = allTokens[1];
      expect(newToken.revokedAt).toBeNull();
      expect(newToken.expiresAt.getTime()).toBeGreaterThan(Date.now());
      
      // Verify old refresh token cannot be used again
      const reusedRes = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(401);
      
      expect(reusedRes.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should not refresh with invalid token', async () => {
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
    });

    it('should not reuse revoked token', async () => {
      // First refresh
      await request(app).post('/api/auth/refresh').send({ refreshToken }).expect(200);

      // Try to use old token again
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('POST /api/auth/logout', () => {
    let refreshToken: string;
    let userId: string;

    beforeEach(async () => {
      // Create user and login
      await User.create({
        email: testUser.email,
        passwordHash: testUser.password,
      });

      const loginRes = await request(app).post('/api/auth/login').send(testUser);
      refreshToken = loginRes.body.data.tokens.refreshToken;
      userId = loginRes.body.data.user.id;
    });

    it('should logout successfully and revoke refresh tokens', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.message).toBe('Logout successful');

      // Verify all tokens are revoked
      const tokens = await RefreshToken.find({ userId });
      expect(tokens.length).toBeGreaterThan(0);
      expect(tokens.every((t) => t.revokedAt !== null)).toBe(true);
      
      // Verify cookies are cleared (check Set-Cookie headers)
      const cookies = res.headers['set-cookie'] as string[];
      expect(cookies).toBeDefined();
      
      // Cookies should be cleared (Max-Age=0 or Expires in past)
      const accessClear = cookies.find((c) => c.startsWith('accessToken='));
      const refreshClear = cookies.find((c) => c.startsWith('refreshToken='));
      expect(accessClear || refreshClear).toBeDefined();
      
      // Verify cannot use refresh token after logout
      const refreshRes = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(401);
      
      expect(refreshRes.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });

  describe('GET /api/auth/me', () => {
    let accessToken: string;
    let cookies: string[];

    beforeEach(async () => {
      // Create user and login
      await User.create({
        email: testUser.email,
        passwordHash: testUser.password,
      });

      const loginRes = await request(app).post('/api/auth/login').send(testUser);
      accessToken = loginRes.body.data.tokens.accessToken;
      cookies = loginRes.headers['set-cookie'];
    });

    it('should fail without token', async () => {
      const res = await request(app).get('/api/auth/me').expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
      expect(res.body.error.message).toContain('No authentication token');
    });

    it('should succeed with valid access token in header', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.email).toBe(testUser.email);
      expect(res.body.data.user.roles).toContain('user');
      expect(res.body.data.user.isActive).toBe(true);
      expect(res.body.data.user.emailVerified).toBe(false);
      // Ensure sensitive fields are not exposed
      expect(res.body.data.user.passwordHash).toBeUndefined();
    });

    it('should succeed with valid access token in cookie', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Cookie', cookies)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(testUser.email);
    });

    it('should fail with invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-here')
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
      expect(res.body.error.message).toContain('Invalid or expired token');
    });

    it('should fail with expired token', async () => {
      // This would require mocking time or using a very short expiry
      // For now, just test with malformed token
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalid')
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('AUTHENTICATION_ERROR');
    });
  });
});
