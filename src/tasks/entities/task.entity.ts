import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { TaskStatus } from '../task-status.enum';

@Entity('tasks')
export class Task {
  @ApiProperty({ example: 'uuid-here', description: 'Unique task ID (UUID)' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Finish backend assessment', description: 'Title of the task' })
  @Column()
  title: string;

  @ApiPropertyOptional({ example: 'Implement pagination and swagger docs', description: 'Detailed description' })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.OPEN, description: 'Current status of the task' })
  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.OPEN,
  })
  status: TaskStatus;

  @ApiProperty({ example: false, description: 'Whether the task is marked as complete' })
  @Column({ default: false })
  isCompleted: boolean;

  @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
  user: User;

  @ApiProperty({ description: 'Task creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
}
