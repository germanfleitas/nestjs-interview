import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TodoList } from '../../todo_lists/entities/todo_list.entity';

@Entity()
export class Todo {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => TodoList, (todoList) => todoList.todos, {
    onDelete: 'CASCADE',
  })
  todoList: TodoList;

  @Column()
  description: string;

  @Column()
  isCompleted: boolean;
}
