import { Test, TestingModule } from '@nestjs/testing';
import { TodoListsController } from './todo_lists.controller';
import { TodoListsService } from './todo_lists.service';
import { CreateTodoListDto } from './dtos/create-todo_list';
import { UpdateTodoListDto } from './dtos/update-todo_list';

describe('TodoListsController', () => {
  let controller: TodoListsController;

  const mockTodoListsService = {
    all: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    complete: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodoListsController],
      providers: [
        {
          provide: TodoListsService,
          useValue: mockTodoListsService,
        },
      ],
    }).compile();

    controller = module.get<TodoListsController>(TodoListsController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('index', () => {
    it('returns all todo lists', async () => {
      const lists = [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ];
      mockTodoListsService.all.mockResolvedValue(lists);

      const result = await controller.index();

      expect(mockTodoListsService.all).toHaveBeenCalled();
      expect(result).toEqual(lists);
    });
  });

  describe('show', () => {
    it('returns a single todo list by id', async () => {
      const list = { id: 1, name: 'Shopping' };
      mockTodoListsService.get.mockResolvedValue(list);

      const result = await controller.show({ todoListId: 1 });

      expect(mockTodoListsService.get).toHaveBeenCalledWith(1);
      expect(result).toEqual(list);
    });
  });

  describe('create', () => {
    it('creates a new todo list', async () => {
      const dto: CreateTodoListDto = { name: 'New' };
      const created = { id: 1, name: 'New' };
      mockTodoListsService.create.mockResolvedValue(created);

      const result = await controller.create(dto);

      expect(mockTodoListsService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  describe('update', () => {
    it('updates an existing todo list', async () => {
      const dto: UpdateTodoListDto = { name: 'Updated' };
      const updated = { id: 1, name: 'Updated' };
      mockTodoListsService.update.mockResolvedValue(updated);

      const result = await controller.update({ todoListId: '1' }, dto);

      expect(mockTodoListsService.update).toHaveBeenCalledWith(1, dto);
      expect(result).toEqual(updated);
    });
  });

  describe('complete', () => {
    it('marks a todo list complete', async () => {
      const completed = { id: 1, name: 'Done' };
      mockTodoListsService.complete.mockResolvedValue(completed);

      const result = await controller.complete({ todoListId: 1 });

      expect(mockTodoListsService.complete).toHaveBeenCalledWith(1);
      expect(result).toEqual(completed);
    });
  });

  describe('delete', () => {
    it('deletes a todo list', async () => {
      mockTodoListsService.delete.mockResolvedValue(undefined);

      await controller.delete({ todoListId: 1 });

      expect(mockTodoListsService.delete).toHaveBeenCalledWith(1);
    });
  });
});
