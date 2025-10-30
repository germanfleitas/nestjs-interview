import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TodosService } from './todos.service';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

describe('TodosService', () => {
  let service: TodosService;

  const mockRepo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOneBy: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: getRepositoryToken(Todo),
          useValue: mockRepo,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates and saves a todo', async () => {
      const dto: CreateTodoDto = { description: 'Test todo', todoListId: 1 };
      const created = {
        id: 1,
        description: dto.description,
        isCompleted: false,
        todoList: { id: 1 },
      };

      mockRepo.create.mockReturnValue(created);
      mockRepo.save.mockResolvedValue(created);

      const result = await service.create(dto);

      expect(mockRepo.create).toHaveBeenCalledWith({
        todoList: { id: dto.todoListId },
        description: dto.description,
        isCompleted: false,
      });
      expect(mockRepo.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(created);
    });
  });

  describe('findAll', () => {
    it('returns an array of todos', async () => {
      const todos = [{ id: 1 }];
      mockRepo.find.mockResolvedValue(todos);

      const result = await service.findAll();

      expect(mockRepo.find).toHaveBeenCalled();
      expect(result).toEqual(todos);
    });
  });

  describe('findOne', () => {
    it('returns a todo when found', async () => {
      const todo = { id: 1 };
      mockRepo.findOneBy.mockResolvedValue(todo);

      const result = await service.findOne(1);

      expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual(todo);
    });

    it('returns null when not found', async () => {
      mockRepo.findOneBy.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id: 999 });
      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('saves updated todo data', async () => {
      const dto: UpdateTodoDto = { description: 'Updated', isCompleted: true };
      const updated = { id: 1, ...dto };

      mockRepo.save.mockResolvedValue(updated);

      const result = await service.update(1, dto);

      expect(mockRepo.save).toHaveBeenCalledWith({ id: 1, ...dto });
      expect(result).toEqual(updated);
    });
  });

  describe('remove', () => {
    it('deletes the todo and returns a message', async () => {
      mockRepo.delete.mockResolvedValue({ affected: 1 });

      const result = await service.remove(1);

      expect(mockRepo.delete).toHaveBeenCalledWith(1);
      expect(result).toBe('Todo #1 removed');
    });
  });
});
