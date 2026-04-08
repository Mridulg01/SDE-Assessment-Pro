import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { TaskStatus } from './task-status.enum';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';
import { UserRole } from '../users/user-role.enum';
import { NotFoundException, ForbiddenException, InternalServerErrorException } from '@nestjs/common';

const mockUser = new User();
mockUser.id = 'user-uuid';
mockUser.username = 'testuser';
mockUser.role = UserRole.USER;

const mockAdmin = new User();
mockAdmin.id = 'admin-uuid';
mockAdmin.username = 'adminuser';
mockAdmin.role = UserRole.ADMIN;

describe('TasksService', () => {
  let service: TasksService;
  let repository;

  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: {
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get(getRepositoryToken(Task));
  });

  describe('findAll', () => {
    it('should return paginated tasks for a user', async () => {
      const mockTasks = [new Task()];
      mockQueryBuilder.getManyAndCount.mockResolvedValue([mockTasks, 1]);

      const filterDto: GetTasksFilterDto = { limit: 10, offset: 0 };
      const result = await service.findAll(filterDto, mockUser);

      expect(result).toEqual({ data: mockTasks, total: 1 });
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('task.userId = :userId', { userId: mockUser.id });
    });

    it('should bypass ownership for ADMIN', async () => {
      mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);
      await service.findAll({}, mockAdmin);
      expect(mockQueryBuilder.where).not.toHaveBeenCalledWith('task.userId = :userId', expect.anything());
    });
  });

  describe('findOne', () => {
    it('should return a task found by ID', async () => {
      const mockTask = { id: 'task-id', title: 'Test Task', userId: mockUser.id };
      repository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne('task-id', mockUser);
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task not found', async () => {
      repository.findOne.mockResolvedValue(null);
      await expect(service.findOne('task-id', mockUser)).rejects.toThrow(NotFoundException);
    });

    it('should allow ADMIN to find any task', async () => {
      const mockTask = { id: 'task-id', title: 'Test Task', userId: 'other-user' };
      repository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne('task-id', mockAdmin);
      expect(result).toEqual(mockTask);
    });
  });

  describe('create', () => {
    it('should create and save a new task', async () => {
      const createTaskDto = { title: 'New Task', description: 'Desc' };
      const mockTask = { ...createTaskDto, user: mockUser };
      repository.create.mockReturnValue(mockTask);
      repository.save.mockResolvedValue(mockTask);

      const result = await service.create(createTaskDto, mockUser);
      expect(result).toEqual(mockTask);
      expect(repository.save).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete a task owned by the user', async () => {
      repository.delete.mockResolvedValue({ affected: 1 });
      await service.remove('task-id', mockUser);
      expect(repository.delete).toHaveBeenCalledWith({ id: 'task-id', userId: mockUser.id });
    });

    it('should allow ADMIN to delete any task', async () => {
      repository.delete.mockResolvedValue({ affected: 1 });
      await service.remove('task-id', mockAdmin);
      expect(repository.delete).toHaveBeenCalledWith({ id: 'task-id' });
    });

    it('should throw NotFoundException if no task affected', async () => {
      repository.delete.mockResolvedValue({ affected: 0 });
      await expect(service.remove('task-id', mockUser)).rejects.toThrow(NotFoundException);
    });
  });
});
