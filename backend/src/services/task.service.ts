import { taskRepository, CreateTaskData, UpdateTaskData } from '../repositories/task.repository';
import { NotFoundError, ForbiddenError } from '../utils/AppError';
import { Role } from '@prisma/client';

export class TaskService {
  async createTask(data: CreateTaskData) {
    return taskRepository.create(data);
  }

  async getTasks(userId: string, userRole: Role) {
    // Admin can see all tasks, User can only see their own
    if (userRole === 'ADMIN') {
      return taskRepository.findAll();
    }
    return taskRepository.findByUserId(userId);
  }

  async getTaskById(taskId: string, userId: string, userRole: Role) {
    const task = await taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check ownership (admin can access any task)
    if (userRole !== 'ADMIN' && task.userId !== userId) {
      throw new ForbiddenError('You do not have permission to access this task');
    }

    return task;
  }

  async updateTask(
    taskId: string,
    data: UpdateTaskData,
    userId: string,
    userRole: Role
  ) {
    const task = await taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check ownership (admin can update any task)
    if (userRole !== 'ADMIN' && task.userId !== userId) {
      throw new ForbiddenError('You do not have permission to update this task');
    }

    return taskRepository.update(taskId, data);
  }

  async deleteTask(taskId: string, userId: string, userRole: Role) {
    const task = await taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check ownership (admin can delete any task)
    if (userRole !== 'ADMIN' && task.userId !== userId) {
      throw new ForbiddenError('You do not have permission to delete this task');
    }

    return taskRepository.delete(taskId);
  }
}

export const taskService = new TaskService();
