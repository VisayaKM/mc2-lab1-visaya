import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, map, of } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonListHeader,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonButtons,
  IonBackButton,
  IonNote,
  IonSpinner,
  IonText,
  AlertController,
  ToastController,
} from '@ionic/angular';
import { ProductService } from '../services/product';
import { Product, ProductInput } from '../models/product.model';

@Component({
  selector: 'app-products',
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonButtons,
    IonBackButton,
    IonNote,
    IonSpinner,
    IonText,
  ],
})
export class ProductsPage {
  private svc = inject(ProductService);
  private alerts = inject(AlertController);
  private toasts = inject(ToastController);

  form: ProductInput = { name: '', price: 0, stock: 0, category: '' };
  editingId = signal<string | null>(null);

  private result = toSignal(
    this.svc.list().pipe(
      map((items) => ({ items, error: '' })),
      catchError((err: Error) => of({ items: [] as Product[], error: err.message })),
    ),
  );

  loading = computed(() => this.result() === undefined);
  products = computed(() => this.result()?.items ?? []);
  error = computed(() => this.result()?.error ?? '');

  canSave() {
    return (
      this.form.name.trim().length > 0 &&
      this.form.price >= 0 &&
      this.form.stock >= 0
    );
  }

  save() {
    if (!this.canSave()) return;
    const data: ProductInput = {
      ...this.form,
      price: Number(this.form.price),
      stock: Number(this.form.stock),
    };
    const id = this.editingId();
    const job = id ? this.svc.update(id, data) : this.svc.add(data);
    job
      .then(() => this.toast(id ? 'Product updated' : 'Product saved'))
      .catch((err: Error) => this.toast(err.message, 'danger'));
    this.clear();
  }

  edit(p: Product) {
    this.editingId.set(p.id);
    this.form = {
      name: p.name,
      price: p.price,
      stock: p.stock,
      category: p.category,
    };
  }

  clear() {
    this.editingId.set(null);
    this.form = { name: '', price: 0, stock: 0, category: '' };
  }

  async confirmDelete(p: Product) {
    const alert = await this.alerts.create({
      header: 'Delete product?',
      message: `${p.name} will be removed for every user.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.svc
              .remove(p.id)
              .then(() => this.toast('Product deleted'))
              .catch((err: Error) => this.toast(err.message, 'danger'));
          },
        },
      ],
    });
    await alert.present();
  }

  private async toast(message: string, color = 'success') {
    const t = await this.toasts.create({
      message,
      color,
      duration: 1800,
      position: 'bottom',
    });
    await t.present();
  }
}