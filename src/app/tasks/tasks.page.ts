import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonCheckbox,
  IonIcon,
  IonText,
  IonNote,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { TasksService } from '../services/tasks';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-tasks',
  templateUrl: 'tasks.page.html',
  styleUrls: ['tasks.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonCheckbox,
    IonIcon,
    IonText,
    IonNote,
  ],
})
export class TasksPage implements OnInit, OnDestroy {
  private tasksService = inject(TasksService);
  private cdr = inject(ChangeDetectorRef);
  private sub?: Subscription;

  tasks: Task[] = [];
  title = '';
  course = '';
  errorMsg = '';

  constructor() {
    addIcons({ trashOutline });
  }

  ngOnInit() {
    this.sub = this.tasksService.listTasks().subscribe({
      next: (rows) => {
        this.tasks = rows;
        this.errorMsg = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Could not load tasks. Check your connection and Firestore rules.';
        this.cdr.detectChanges();
      },
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  onTitleChange(value: string | null | undefined) {
    this.title = value ?? '';
    if (this.title.trim()) {
      this.errorMsg = '';
    }
  }

  addTask() {
    this.errorMsg = '';
    const trimmed = this.title.trim();
    if (!trimmed) {
      this.errorMsg = 'Please enter a task title before saving.';
      this.cdr.detectChanges();
      return;
    }

    const taskTitle = trimmed;
    const taskCourse = this.course;
    this.title = '';
    this.course = '';
    this.cdr.detectChanges();

    this.tasksService
      .addTask({ title: taskTitle, course: taskCourse })
      .catch((err) => {
        console.error(err);
        this.errorMsg = 'Failed to save task.';
        this.cdr.detectChanges();
      });
  }

  async toggleCompleted(task: Task) {
    try {
      await this.tasksService.setCompleted(task.id, !task.completed);
    } catch (err) {
      console.error(err);
      this.errorMsg = 'Failed to update task.';
      this.cdr.detectChanges();
    }
  }

  async remove(task: Task) {
    try {
      await this.tasksService.deleteTask(task.id);
    } catch (err) {
      console.error(err);
      this.errorMsg = 'Failed to delete task.';
      this.cdr.detectChanges();
    }
  }

  trackById(_index: number, task: Task) {
    return task.id;
  }
}