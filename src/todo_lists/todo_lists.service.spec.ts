import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TodoListsService } from './todo_lists.service';
import { TodoList } from './entities/todo_list.entity';
import { CreateTodoListDto } from './dtos/create-todo_list';
import { UpdateTodoListDto } from './dtos/update-todo_list';

describe('TodoListsService', () => {
  let service: TodoListsService;

  const mockRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodoListsService,
        {
          provide: getRepositoryToken(TodoList),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<TodoListsService>(TodoListsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('all', () => {
    it('returns all todo lists with relations and order', async () => {
      const lists = [{ id: 1, name: 'A' }];
      mockRepo.find.mockResolvedValue(lists);

      const result = await service.all();

      expect(mockRepo.find).toHaveBeenCalledWith({
        relations: { todos: true },
        order: { id: 'ASC', todos: { id: 'ASC' } },
      });
      expect(result).toEqual(lists);
    });
  });

  describe('get', () => {
    it('returns a todo list when found', async () => {
      const list = { id: 1, name: 'Shopping', todos: [] };
      mockRepo.findOne.mockResolvedValue(list);

      const result = await service.get(1);

      expect(mockRepo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { todos: true },
      });
      expect(result).toEqual(list);
    });

    it('returns null when not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      const result = await service.get(999);

      expect(mockRepo.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: { todos: true },
      });
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('creates and saves a todo list', async () => {
      const dto: CreateTodoListDto = { name: 'New List' };
      const created = { id: 1, name: dto.name, todos: [] };

      mockRepo.create.mockReturnValue(created);
      mockRepo.save.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(mockRepo.create).toHaveBeenCalledWith({ name: dto.name });
      expect(mockRepo.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(created);
    });
  });

  describe('update', () => {
    it('saves updated todo list data', async () => {
      const dto: UpdateTodoListDto = { name: 'Updated' };
      const updated = { id: 1, ...dto };

      mockRepo.save.mockResolvedValue(updated);

      const result = await service.update(1, dto);

      expect(mockRepo.save).toHaveBeenCalledWith({ id: 1, ...dto } as TodoList);
      expect(result).toEqual(updated);
    });
  });

  describe('complete', () => {
    it('marks all todos in the list as completed and saves', async () => {
      const todoList = {
        id: 1,
        name: 'List',
        todos: [
          { id: 1, description: 't1', isCompleted: false },
          { id: 2, description: 't2', isCompleted: false },
        ],
      };
      const saved = {
        ...todoList,
        todos: todoList.todos.map((t) => ({ ...t, isCompleted: true })),
      };

      mockRepo.findOne.mockResolvedValue(todoList);
      mockRepo.save.mockResolvedValue(saved);

      const result = await service.complete(1);

      expect(mockRepo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { todos: true },
      });
      expect(mockRepo.save).toHaveBeenCalled();
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const savedArg = mockRepo.save.mock.calls[0][0] as TodoList;
      expect(savedArg.todos.every((t) => t.isCompleted === true)).toBeTruthy();
      expect(result).toEqual(saved);
    });

    it('throws when todo list not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.complete(1)).rejects.toThrow('Todo list not found');
      expect(mockRepo.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { todos: true },
      });
    });
  });

  describe('delete', () => {
    it('deletes the todo list', async () => {
      mockRepo.delete.mockResolvedValue({});

      await service.delete(1);

      expect(mockRepo.delete).toHaveBeenCalledWith(1);
    });
  });
});
