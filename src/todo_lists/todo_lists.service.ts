import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTodoListDto } from './dtos/create-todo_list';
import { UpdateTodoListDto } from './dtos/update-todo_list';
import { TodoList } from './entities/todo_list.entity';

@Injectable()
export class TodoListsService {
  constructor(
    @InjectRepository(TodoList)
    private readonly todoListRepository: Repository<TodoList>,
  ) {}

  async all(): Promise<TodoList[]> {
    return await this.todoListRepository.find({
      relations: { todos: true },
      order: { id: 'ASC', todos: { id: 'ASC' } },
    });
  }

  async get(id: number): Promise<TodoList | null> {
    return await this.todoListRepository.findOne({
      where: { id },
      relations: { todos: true },
    });
  }

  async create(dto: CreateTodoListDto): Promise<TodoList> {
    const todoList = this.todoListRepository.create({ name: dto.name });
    return await this.todoListRepository.save(todoList);
  }

  async update(id: number, dto: UpdateTodoListDto): Promise<TodoList> {
    return await this.todoListRepository.save({ id, ...dto } as TodoList);
  }

  async complete(id: number): Promise<TodoList> {
    const todoList = await this.todoListRepository.findOne({
      where: { id },
      relations: { todos: true },
    });

    if (!todoList) {
      throw new Error('Todo list not found');
    }

    todoList.todos.forEach((todo) => {
      todo.isCompleted = true;
    });

    return await this.todoListRepository.save(todoList);
  }

  async delete(id: number): Promise<void> {
    await this.todoListRepository.delete(id);
  }
}
