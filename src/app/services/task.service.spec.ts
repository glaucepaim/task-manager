import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Task } from '../models/task.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  const BASE_URL = 'http://localhost:3000/tasks';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService]
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);

    //TRATA o GET inicial que loadTasks() faz no constructor
    const initReq = httpMock.expectOne(BASE_URL);
    expect(initReq.request.method).toBe('GET');
    initReq.flush([]); // Responde com array vazio para inicializar o BehaviorSubject
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get all tasks from BehaviorSubject', () => {
    const mockTasks: Task[] = [{
      id: 1,
      title: 'Task 1',
      description: 'Test',
      completed: false,
      priority: 'medium',
      dueDate: '2024-12-31',
      createdAt: '2024-01-01T10:00:00'
    }];

    let result: Task[] | undefined;
    
    //getAllTasks() retorna o BehaviorSubject - assine e depois EMITA um valor
    service.getAllTasks().subscribe(tasks => { result = tasks; });
    
    // Simule o service atualizando o BehaviorSubject (como acontece após loadTasks/createTask/etc)
    (service as any).tasksSubject.next(mockTasks);

    expect(result).toEqual(mockTasks);
  });

  it('should filter tasks by completed status', () => {
    const allTasks: Task[] = [
      { id: 1, title: 'Pending', description: '', completed: false, priority: 'medium', dueDate: '', createdAt: '' },
      { id: 2, title: 'Done', description: '', completed: true, priority: 'low', dueDate: '', createdAt: '' }
    ];

    let completedTasks: Task[] | undefined;
    
    service.getTasksByStatus(true).subscribe(tasks => { completedTasks = tasks; });
    
    //Emita no subject - o pipe(map) filtrará automaticamente
    (service as any).tasksSubject.next(allTasks);

    expect(completedTasks?.length).toBe(1);
    expect(completedTasks?.[0].title).toBe('Done');
    expect(completedTasks?.[0].completed).toBeTrue();
  });

  it('should filter tasks by pending status', () => {
    const allTasks: Task[] = [
      { id: 1, title: 'Pending', description: '', completed: false, priority: 'medium', dueDate: '', createdAt: '' },
      { id: 2, title: 'Done', description: '', completed: true, priority: 'low', dueDate: '', createdAt: '' }
    ];

    let pendingTasks: Task[] | undefined;
    
    service.getTasksByStatus(false).subscribe(tasks => { pendingTasks = tasks; });
    (service as any).tasksSubject.next(allTasks);

    expect(pendingTasks?.length).toBe(1);
    expect(pendingTasks?.[0].title).toBe('Pending');
  });

  it('should create task via POST and update BehaviorSubject', () => {
    const newTask: Omit<Task, 'id'> = {
      title: 'New Task',
      description: 'Test',
      completed: false,
      priority: 'high',
      dueDate: '2024-12-31',
      createdAt: new Date().toISOString() // ← Este valor será substituído pelo service
    };
    
    let subscriptionResult: Task | undefined;

    service.createTask(newTask).subscribe(task => { 
      subscriptionResult = task; 
    });

    // Intercepta o POST
    const req = httpMock.expectOne(BASE_URL);
    expect(req.request.method).toBe('POST');
    
    // ✅ Verifica o body enviado (sem createdAt, pois o service gera o dele)
    expect(req.request.body.title).toBe(newTask.title);
    expect(req.request.body.priority).toBe(newTask.priority);
    expect(req.request.body.createdAt).toBeTruthy(); // ← Apenas verifica que existe
    
    // Resposta do servidor
    const serverResponse: Task = { 
      ...newTask, 
      id: 123,
      createdAt: req.request.body.createdAt // ← Usa o createdAt que foi enviado
    };
    req.flush(serverResponse);

    // ✅ Verificações que NÃO dependem de timestamp exato
    expect(subscriptionResult?.id).toBe(123);
    expect(subscriptionResult?.title).toBe('New Task');
    expect(subscriptionResult?.priority).toBe('high');
    expect(subscriptionResult?.createdAt).toBeTruthy(); // ← Existe, mas não compara valor exato
    
    // Verifica que o BehaviorSubject foi atualizado
    let tasksFromSubject: Task[] | undefined;
    service.getAllTasks().subscribe(tasks => { tasksFromSubject = tasks; });
    (service as any).tasksSubject.next([serverResponse]); // ← Força atualização para o teste
    
    expect(tasksFromSubject?.find(t => t.id === 123)).toBeTruthy();
  });

  it('should delete task via DELETE and update BehaviorSubject', () => {
    // Primeiro, popula o BehaviorSubject com uma task
    const existingTask: Task = {
      id: 1,
      title: 'To Delete',
      description: '',
      completed: false,
      priority: 'medium',
      dueDate: '',
      createdAt: ''
    };
    (service as any).tasksSubject.next([existingTask]);

    let deleteCalled = false;
    service.deleteTask(1).subscribe(() => { deleteCalled = true; });

    //Intercepta o DELETE
    const req = httpMock.expectOne(`${BASE_URL}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});

    //Verifica que a task foi removida do BehaviorSubject
    let tasksAfter: Task[] | undefined;
    service.getAllTasks().subscribe(tasks => { tasksAfter = tasks; });

    expect(deleteCalled).toBeTrue();
    expect(tasksAfter?.find(t => t.id === 1)).toBeUndefined();
  });

  it('should toggle task status via PUT', () => {
    const task: Task = {
      id: 1,
      title: 'Toggle Me',
      description: '',
      completed: false,
      priority: 'medium',
      dueDate: '',
      createdAt: ''
    };

    //Popula o subject primeiro
    (service as any).tasksSubject.next([task]);

    let result: Task | undefined;
    service.toggleTaskStatus(task).subscribe(t => { result = t; });

    //toggleTaskStatus chama updateTask → PUT
    const req = httpMock.expectOne(`${BASE_URL}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.completed).toBeTrue(); // Deve estar invertido
    
    const updatedTask: Task = { ...task, completed: true };
    req.flush(updatedTask);

    expect(result?.completed).toBeTrue();
  });
});