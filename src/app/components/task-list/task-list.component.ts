import { Component, Input, OnInit } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.component.html',
  styleUrls: ['./task-list.component.css']
})
export class TaskListComponent implements OnInit {
  @Input() filter: 'all' | 'completed' | 'pending' = 'all';
  
  tasks$: Observable<Task[]> = this.taskService.getAllTasks();
  filteredTasks$: Observable<Task[]> = this.tasks$;
  loading = true;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.applyFilter();
  }

  ngOnChanges(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    switch (this.filter) {
      case 'completed':
        this.filteredTasks$ = this.taskService.getTasksByStatus(true);
        break;
      case 'pending':
        this.filteredTasks$ = this.taskService.getTasksByStatus(false);
        break;
      default:
        this.filteredTasks$ = this.taskService.getAllTasks();
    }
  }

  onDeleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe();
  }

  onToggleTask(task: Task): void {
    this.taskService.toggleTaskStatus(task).subscribe();
  }

  getEmptyMessage(): string {
    switch (this.filter) {
      case 'completed':
        return 'Nenhuma tarefa concluída ainda. Continue o bom trabalho! 🎉';
      case 'pending':
        return 'Todas as tarefas estão concluídas! Parabéns! 🏆';
      default:
        return 'Nenhuma tarefa cadastrada. Adicione uma nova tarefa para começar! ➕';
    }
  }

  getStats(tasks: Task[]): { total: number; completed: number; pending: number } {
    return {
      total: tasks.length,
      completed: tasks.filter(t => t.completed).length,
      pending: tasks.filter(t => !t.completed).length
    };
  }
}