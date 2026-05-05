import { of } from 'rxjs';

export const mockTaskService = {
  createTask: jasmine.createSpy('createTask').and.returnValue(of({})),
  getAllTasks: jasmine.createSpy('getAllTasks').and.returnValue(of([])),
  getTasksByStatus: jasmine.createSpy('getTasksByStatus').and.returnValue(of([])),
  deleteTask: jasmine.createSpy('deleteTask').and.returnValue(of()),
  toggleTaskStatus: jasmine.createSpy('toggleTaskStatus').and.returnValue(of())
};

export const mockTask = {
  id: 1,
  title: 'Test',
  description: 'Test',
  completed: false,
  priority: 'medium' as const,
  dueDate: '2024-12-31',
  createdAt: '2024-01-01'
};