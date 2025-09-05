import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotebooksService } from './notebooks.service';
import { Notebook } from './entities/notebook.entity';

describe('NotebooksService (unit)', () => {
  let service: NotebooksService;
  let repo: jest.Mocked<Partial<Repository<Notebook>>>;

  beforeEach(async () => {
    repo = {
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        NotebooksService,
        { provide: getRepositoryToken(Notebook), useValue: repo },
      ],
    }).compile();

    service = moduleRef.get(NotebooksService);
  });

  it('findAll returns repository.find()', async () => {
    const expected = [{ id: 1, title: 'A', content: '...' } as Notebook];
    (repo.find as jest.Mock).mockResolvedValueOnce(expected);
    const res = await service.findAll();
    expect(res).toEqual(expected);
    expect(repo.find).toHaveBeenCalledTimes(1);
  });

  it('create persists a new entity', async () => {
    const dto = { title: 'T', content: 'C' };
    const entity = { id: 10, ...dto } as Notebook;
    (repo.create as jest.Mock).mockReturnValueOnce(entity);
    (repo.save as jest.Mock).mockResolvedValueOnce(entity);

    const res = await service.create(dto as any);
    expect(repo.create).toHaveBeenCalledWith(dto);
    expect(repo.save).toHaveBeenCalledWith(entity);
    expect(res).toEqual(entity);
  });
});