import { Component } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  constructor(private taskService: TaskService) {}

  onTaskCreated(task: Omit<Task, 'id'>): void {
    this.taskService.createTask(task).subscribe();
  }
}