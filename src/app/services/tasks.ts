import { ChangeDetectorRef, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Task, NewTask } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private tasksRef = collection(db, 'tasks');

  listTasks(): Observable<Task[]> {
    const q = query(this.tasksRef, orderBy('createdAt', 'desc'));
    return new Observable<Task[]>((subscriber) => {
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const items = snapshot.docs.map((d) => {
            const data = d.data({ serverTimestamps: 'estimate' });
            const created = data['createdAt'];
            return {
              id: d.id,
              title: data['title'] ?? '',
              course: data['course'] ?? '',
              completed: data['completed'] ?? false,
              createdAt: created instanceof Timestamp ? created.toDate() : null,
            } as Task;
          });
          subscriber.next(items);
        },
        (error) => subscriber.error(error),
      );
      return unsubscribe;
    });
  }

  addTask(item: NewTask) {
    return addDoc(this.tasksRef, {
      title: item.title.trim(),
      course: item.course.trim(),
      completed: false,
      createdAt: serverTimestamp(),
    });
  }

  setCompleted(id: string, completed: boolean) {
    return updateDoc(doc(db, 'tasks', id), { completed });
  }

  deleteTask(id: string) {
    return deleteDoc(doc(db, 'tasks', id));
  }
}