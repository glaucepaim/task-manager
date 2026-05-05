// src/app/testing/test-module.ts
import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { TaskService } from '../services/task.service';

// Mock centralizado do TaskService
export const mockTaskService = {
  createTask: jasmine.createSpy('createTask').and.returnValue(of({})),
  getAllTasks: jasmine.createSpy('getAllTasks').and.returnValue(of([])),
  getTasksByStatus: jasmine.createSpy('getTasksByStatus').and.returnValue(of([])),
  deleteTask: jasmine.createSpy('deleteTask').and.returnValue(of()),
  toggleTaskStatus: jasmine.createSpy('toggleTaskStatus').and.returnValue(of())
};

@NgModule({
  imports: [
    RouterTestingModule,
    HttpClientTestingModule,
    ReactiveFormsModule
  ],
  providers: [
    { provide: TaskService, useValue: mockTaskService }
  ],
  schemas: [NO_ERRORS_SCHEMA], // Ignora componentes não declarados
  exports: [
    RouterTestingModule,
    HttpClientTestingModule,
    ReactiveFormsModule
  ]
})
export class TestModule {}