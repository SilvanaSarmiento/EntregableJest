import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotebooksController } from '../src/notebooks/notebooks.controller';
import { NotebooksService } from '../src/notebooks/notebooks.service';
import { Notebook } from '../src/notebooks/entities/notebook.entity';

describe('NotebooksController + Service (integration)', () => {
  let controller: NotebooksController;

  // In-memory fake "repository"
  const data: Notebook[] = [];
  const fakeRepo = {
    find: jest.fn(async () => data),
    create: jest.fn((dto) => ({ id: data.length + 1, ...dto })),
    save: jest.fn(async (entity) => {
      data.push(entity);
      return entity;
    }),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [NotebooksController],
      providers: [
        NotebooksService,
        { provide: getRepositoryToken(Notebook), useValue: fakeRepo },
      ],
    }).compile();

    controller = moduleRef.get(NotebooksController);
    // reset data for each test
    data.splice(0, data.length);
    jest.clearAllMocks();
  });

  it('flows through controller->service->repo on GET', async () => {
    data.push({ id: 1, title: 'A', content: '...' });
    const res = await (controller as any).findAll();
    expect(res).toEqual(data);
  });

  it('flows through controller->service->repo on POST', async () => {
    const created = await (controller as any).create({ title: 'T', content: 'C' });
    expect(created).toEqual({ id: 1, title: 'T', content: 'C' });
  });
});