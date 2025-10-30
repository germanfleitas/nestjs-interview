import { Test, TestingModule } from '@nestjs/testing';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

describe('TodosController', () => {
  let controller: TodosController;

  const mockTodosService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const mockTodo = {
    id: 1,
    description: 'Test todo',
    isCompleted: false,
    todoList: { id: 1, name: 'Test List' },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [
        {
          provide: TodosService,
          useValue: mockTodosService,
        },
      ],
    }).compile();

    controller = module.get<TodosController>(TodosController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new todo', async () => {
      const createTodoDto: CreateTodoDto = {
        description: 'Test todo',
        todoListId: 1,
      };
      mockTodosService.create.mockResolvedValue(mockTodo);

      const result = await controller.create(createTodoDto);

      expect(mockTodosService.create).toHaveBeenCalledWith(createTodoDto);
      expect(result).toEqual(mockTodo);
    });
  });

  describe('findAll', () => {
    it('should return an array of todos', async () => {
      const todos = [mockTodo];
      mockTodosService.findAll.mockResolvedValue(todos);

      const result = await controller.findAll();

      expect(mockTodosService.findAll).toHaveBeenCalled();
      expect(result).toEqual(todos);
    });
  });

  describe('findOne', () => {
    it('should return a single todo', async () => {
      mockTodosService.findOne.mockResolvedValue(mockTodo);

      const result = await controller.findOne('1');

      expect(mockTodosService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockTodo);
    });
  });

  describe('update', () => {
    it('should update a todo', async () => {
      const updateTodoDto: UpdateTodoDto = {
        description: 'Updated todo',
        isCompleted: true,
      };
      const updatedTodo = { ...mockTodo, ...updateTodoDto };
      mockTodosService.update.mockResolvedValue(updatedTodo);

      const result = await controller.update('1', updateTodoDto);

      expect(mockTodosService.update).toHaveBeenCalledWith(1, updateTodoDto);
      expect(result).toEqual(updatedTodo);
    });
  });

  describe('remove', () => {
    it('should remove a todo', async () => {
      mockTodosService.remove.mockResolvedValue(undefined);

      await controller.remove('1');

      expect(mockTodosService.remove).toHaveBeenCalledWith(1);
    });
  });
});
