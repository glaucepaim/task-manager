import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { Task } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'http://localhost:3000/tasks';
  
  // BehaviorSubject para compartilhar estado entre componentes
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadTasks();
  }

  // Carregar todas as tarefas
  loadTasks(): void {
    this.http.get<Task[]>(this.apiUrl)
      .subscribe(tasks => {
        this.tasksSubject.next(tasks);
      });
  }

  // Obter todas as tarefas
  getAllTasks(): Observable<Task[]> {
    return this.tasks$;
  }

  // Obter tarefas por status
  getTasksByStatus(completed: boolean): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(task => task.completed === completed))
    );
  }

  // Obter tarefas por prioridade
  getTasksByPriority(priority: 'low' | 'medium' | 'high'): Observable<Task[]> {
    return this.tasks$.pipe(
      map(tasks => tasks.filter(task => task.priority === priority))
    );
  }

  // Criar nova tarefa
  createTask(task: Omit<Task, 'id'>): Observable<Task> {
    const newTask = {
      ...task,
      createdAt: new Date().toISOString()
    };

    return this.http.post<Task>(this.apiUrl, newTask).pipe(
      tap(createdTask => {
        const currentTasks = this.tasksSubject.value;
        this.tasksSubject.next([...currentTasks, createdTask]);
      })
    );
  }

  // Atualizar tarefa
  updateTask(task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.apiUrl}/${task.id}`, task).pipe(
      tap(updatedTask => {
        const currentTasks = this.tasksSubject.value;
        const updatedTasks = currentTasks.map(t => 
          t.id === updatedTask.id ? updatedTask : t
        );
        this.tasksSubject.next(updatedTasks);
      })
    );
  }

  // Deletar tarefa
  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const currentTasks = this.tasksSubject.value;
        const updatedTasks = currentTasks.filter(task => task.id !== id);
        this.tasksSubject.next(updatedTasks);
      })
    );
  }

  // Alternar status de completude
  toggleTaskStatus(task: Task): Observable<Task> {
    const updatedTask = { ...task, completed: !task.completed };
    return this.updateTask(updatedTask);
  }
}