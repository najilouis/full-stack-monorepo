import {
  Column, CreateDateColumn, Entity,
  JoinColumn, ManyToOne,
  PrimaryGeneratedColumn, UpdateDateColumn,
} from 'typeorm';
import { TaskCategory, TaskStatus } from '@libs/data';
import { Organization } from './organization.entity';
import { User } from './user.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text', default: '' })
  description: string;

  @Column({ type: 'text', default: TaskStatus.TODO })
  status: TaskStatus;

  @Column({ type: 'text', default: TaskCategory.WORK })
  category: TaskCategory;

  @Column({ nullable: true, type: 'datetime' })
  dueDate: Date | null;

  @Column()
  organizationId: string;

  @Column()
  createdBy: string;

  @Column({ nullable: true, type: 'text' })
  assignedTo: string | null;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  creator: User;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assignedTo' })
  assignee: User | null;

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
