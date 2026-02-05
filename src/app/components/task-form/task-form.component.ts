import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent {
  @Output() taskCreated = new EventEmitter<Omit<Task, 'id'>>();

  taskForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      priority: ['medium', Validators.required],
      dueDate: ['']
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      const newTask: Omit<Task, 'id'> = {
        title: this.taskForm.value.title,
        description: this.taskForm.value.description || '',
        completed: false,
        priority: this.taskForm.value.priority,
        dueDate: this.taskForm.value.dueDate || undefined,
        createdAt: new Date().toISOString()
      };

      this.taskCreated.emit(newTask);
      this.taskForm.reset();
      this.taskForm.patchValue({ priority: 'medium' });
    }
  }

  get title() {
    return this.taskForm.get('title');
  }

  get priority() {
    return this.taskForm.get('priority');
  }
}