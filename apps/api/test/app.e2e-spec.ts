import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('MERQURY API is running.');
  });

  it('validates an empty registration payload before accessing persistence', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({})
      .expect(400);
  });

  it('rejects an invalid registration email before accessing persistence', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'MERQURY User',
        email: 'not-an-email',
        password: 'StrongPass123',
      })
      .expect(400);
  });

  it('protects savings goals with JWT authentication', () => {
    return request(app.getHttpServer()).get('/savings-goals').expect(401);
  });

  it('protects settings with JWT authentication', () => {
    return request(app.getHttpServer()).get('/settings').expect(401);
  });

  it('protects password changes with JWT authentication', () => {
    return request(app.getHttpServer())
      .post('/auth/change-password')
      .send({ currentPassword: 'CurrentPass123', newPassword: 'NewPass45678' })
      .expect(401);
  });

  afterEach(async () => {
    await app.close();
  });
});
