import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) {}

  async create(dto: CreateTodoDto): Promise<Todo> {
    const todo = this.todosRepository.create({
      todoList: { id: dto.todoListId },
      description: dto.description,
      isCompleted: false,
    });

    return await this.todosRepository.save(todo);
  }

  async findAll(): Promise<Todo[]> {
    return this.todosRepository.find();
  }

  async findOne(id: number): Promise<Todo | null> {
    return await this.todosRepository.findOneBy({ id });
  }

  async update(id: number, dto: UpdateTodoDto): Promise<Todo> {
    return await this.todosRepository.save({ id, ...dto });
  }

  async remove(id: number): Promise<string> {
    await this.todosRepository.delete(id);

    return `Todo #${id} removed`;
  }
}
