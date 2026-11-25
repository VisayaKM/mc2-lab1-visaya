import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonButton,
  IonCheckbox,
  IonIcon,
  IonText,
  IonNote,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { NotesService } from '../services/notes';
import { Note } from '../models/note.model';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonButton,
    IonCheckbox,
    IonIcon,
    IonText,
    IonNote,
  ],
})
export class HomePage implements OnInit, OnDestroy {
  private notesService = inject(NotesService);
  private cdr = inject(ChangeDetectorRef);
  private sub?: Subscription;

  notes: Note[] = [];
  title = '';
  body = '';
  errorMsg = '';

  constructor() {
    addIcons({ trashOutline });
  }

  ngOnInit() {
    this.sub = this.notesService.listNotes().subscribe({
      next: (rows) => {
        this.notes = rows;
        this.errorMsg = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Could not load notes. Check your connection and Firestore rules.';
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

  addNote() {
    this.errorMsg = '';
    const trimmed = this.title.trim();
    if (!trimmed) {
      this.errorMsg = 'Please enter a title before saving.';
      this.cdr.detectChanges();
      return;
    }

    const noteTitle = trimmed;
    const noteBody = this.body;
    this.title = '';
    this.body = '';
    this.cdr.detectChanges();

    this.notesService
      .addNote({ title: noteTitle, body: noteBody })
      .catch((err) => {
        console.error(err);
        this.errorMsg = 'Failed to save note. Check your connection and Firestore rules.';
        this.cdr.detectChanges();
      });
  }

  async toggleDone(note: Note) {
    try {
      await this.notesService.setDone(note.id, !note.done);
    } catch (err) {
      console.error(err);
      this.errorMsg = 'Failed to update note.';
      this.cdr.detectChanges();
    }
  }

  async remove(note: Note) {
    try {
      await this.notesService.deleteNote(note.id);
    } catch (err) {
      console.error(err);
      this.errorMsg = 'Failed to delete note.';
      this.cdr.detectChanges();
    }
  }

  trackById(_index: number, note: Note) {
    return note.id;
  }
}