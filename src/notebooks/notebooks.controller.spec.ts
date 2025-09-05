import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksController } from './notebooks.controller';
import { NotebooksService } from './notebooks.service';
import { CreateNotebookDto } from './dto/create-notebook.dto';
import { HttpException } from '@nestjs/common';

describe('NotebooksController (unit)', () => {
  let controller: NotebooksController;
  let service: NotebooksService;

  const mockService = {
    findAll: jest.fn(),
    create: jest.fn(),
  } as Partial<NotebooksService> as NotebooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotebooksController],
      providers: [{ provide: NotebooksService, useValue: mockService }],
    }).compile();

    controller = module.get<NotebooksController>(NotebooksController);
    service = module.get<NotebooksService>(NotebooksService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /notebooks', () => {
    it('returns notebooks on success', async () => {
      const data = [{ id: 1, title: 'A', content: '...' }];
      (service.findAll as jest.Mock).mockResolvedValueOnce(data);
      const res = await (controller as any).findAll();
      expect(res).toEqual(data);
      expect(service.findAll).toHaveBeenCalledTimes(1);
    });

    it('throws HttpException on error', async () => {
      (service.findAll as jest.Mock).mockRejectedValueOnce(new Error('db down'));
      await expect((controller as any).findAll()).rejects.toBeInstanceOf(HttpException);
    });
  });

  describe('POST /notebooks', () => {
    it('creates and returns notebook on success', async () => {
      const dto: CreateNotebookDto = { title: 'New', content: 'C' };
      const created = { id: 123, ...dto };
      (service.create as jest.Mock).mockResolvedValueOnce(created);
      const res = await (controller as any).create(dto);
      expect(res).toEqual(created);
      expect(service.create).toHaveBeenCalledWith(dto);
    });

    it('throws HttpException on service error', async () => {
      (service.create as jest.Mock).mockRejectedValueOnce(new Error('bad dto'));
      const dto: CreateNotebookDto = { title: 'X', content: 'Y' };
      await expect((controller as any).create(dto)).rejects.toBeInstanceOf(HttpException);
    });
  });
});