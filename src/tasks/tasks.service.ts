import { Injectable, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { User } from '../users/entities/user.entity';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';
import { TaskStatus } from './task-status.enum';
import { UserRole } from '../users/user-role.enum';

@Injectable()
export class TasksService {
  private logger = new Logger('TasksService', { timestamp: true });

  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  async create(createTaskDto: CreateTaskDto, user: User): Promise<Task> {
    const { title, description } = createTaskDto;
    const task = this.tasksRepository.create({
      title,
      description,
      status: TaskStatus.OPEN,
      user,
    });
    return this.tasksRepository.save(task);
  }

  async findAll(filterDto: GetTasksFilterDto, user: User): Promise<{ data: Task[]; total: number }> {
    const { status, search, limit = 10, offset = 0 } = filterDto;
    const query = this.tasksRepository.createQueryBuilder('task');

    // Admins can see everything; regular users only see their own
    if (user.role !== UserRole.ADMIN) {
      query.where({ user: { id: user.id } });
    }

    if (status) {
      if (user.role === UserRole.ADMIN) {
        query.where('task.status = :status', { status });
      } else {
        query.andWhere('task.status = :status', { status });
      }
    }

    if (search) {
      query.andWhere(
        '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    try {
      const [tasks, total] = await query
        .orderBy('task.createdAt', 'DESC')
        .take(limit)
        .skip(offset)
        .getManyAndCount();

      return { data: tasks, total };
    } catch (error) {
      this.logger.error(`Failed to get tasks for user "${user.username}". Filters: ${JSON.stringify(filterDto)}`, error.stack);
      throw new InternalServerErrorException();
    }
  }

  async findOne(id: string, user: User): Promise<Task> {
    // If admin, find by ID only. If user, find by ID and ownership.
    const findOptions = user.role === UserRole.ADMIN 
      ? { where: { id } } 
      : { where: { id, user: { id: user.id } } };
    
    const task = await this.tasksRepository.findOne(findOptions as any);
    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto, user: User): Promise<Task> {
    const task = await this.findOne(id, user); // findOne handles the role check
    const { title, description, status, isCompleted } = updateTaskDto;

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (isCompleted !== undefined) task.isCompleted = isCompleted;

    return this.tasksRepository.save(task);
  }

  async remove(id: string, user: User): Promise<void> {
    // Ownership check handles at findOne or delete filter
    const deleteOptions = user.role === UserRole.ADMIN 
      ? { id } 
      : { id, user: { id: user.id } };

    const result = await this.tasksRepository.delete(deleteOptions);
    if (result.affected === 0) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }
  }
}
