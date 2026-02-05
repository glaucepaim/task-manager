import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-item',
  templateUrl: './task-item.component.html',
  styleUrls: ['./task-item.component.css']
})
export class TaskItemComponent {
  @Input() task!: Task;
  @Output() delete = new EventEmitter<number>();
  @Output() toggleComplete = new EventEmitter<Task>();

  onDelete(): void {
    if (confirm(`Tem certeza que deseja excluir "${this.task.title}"?`)) {
      this.delete.emit(this.task.id!);
    }
  }

  onToggleComplete(): void {
    this.toggleComplete.emit(this.task);
  }

  getPriorityClass(): string {
    return `priority-${this.task.priority}`;
  }

  getPriorityIcon(): string {
    const icons: { [key: string]: string } = {
      low: '🟢',
      medium: '🟡',
      high: '🔴'
    };
    return icons[this.task.priority];
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  }

  isOverdue(): boolean {
    if (!this.task.dueDate || this.task.completed) return false;
    const dueDate = new Date(this.task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }
}