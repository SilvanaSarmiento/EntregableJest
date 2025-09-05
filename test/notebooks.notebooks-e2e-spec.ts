import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotebooksController } from '../src/notebooks/notebooks.controller';
import { NotebooksService } from '../src/notebooks/notebooks.service';
import { Notebook } from '../src/notebooks/entities/notebook.entity';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';

describe('E2E: App + Notebooks', () => {
  let app: INestApplication;

  const data: Notebook[] = [];
  const fakeRepo = {
    find: jest.fn(async () => data),
    create: jest.fn((dto) => ({ id: data.length + 1, ...dto })),
    save: jest.fn(async (entity) => {
      data.push(entity);
      return entity;
    }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AppController, NotebooksController],
      providers: [
        AppService,
        NotebooksService,
        { provide: getRepositoryToken(Notebook), useValue: fakeRepo },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET / should return Hello World!', async () => {
    await request(app.getHttpServer()).get('/').expect(200).expect('Hello World!');
  });

  it('GET /notebooks returns empty array initially', async () => {
    const res = await request(app.getHttpServer()).get('/notebooks').expect(200);
    expect(res.body).toEqual([]);
  });

  it('POST /notebooks creates a notebook and GET returns it', async () => {
    await request(app.getHttpServer())
      .post('/notebooks')
      .send({ title: 'T1', content: 'C1' })
      .expect(201);

    const res = await request(app.getHttpServer()).get('/notebooks').expect(200);
    expect(res.body).toEqual([{ id: 1, title: 'T1', content: 'C1' }]);
  });
});