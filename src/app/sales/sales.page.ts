import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  IonSelect,
  IonSelectOption,
  IonButton,
  IonButtons,
  IonBackButton,
  IonNote,
  IonSpinner,
  IonText,
  ToastController,
} from '@ionic/angular';
import { ProductService } from '../services/product';
import { SaleService } from '../services/sale';
import { Sale, SaleLine } from '../models/sale.model';

@Component({
  selector: 'app-sales',
  templateUrl: './sales.page.html',
  styleUrls: ['./sales.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    DecimalPipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonButtons,
    IonBackButton,
    IonNote,
    IonSpinner,
    IonText,
  ],
})
export class SalesPage {
  private productsSvc = inject(ProductService);
  private salesSvc = inject(SaleService);
  private toasts = inject(ToastController);

  products = toSignal(this.productsSvc.list(), { initialValue: [] });

  private result = toSignal(
    this.salesSvc.list().pipe(
      map((items) => ({ items, error: '' })),
      catchError((err: Error) => of({ items: [] as Sale[], error: err.message })),
    ),
  );

  loading = computed(() => this.result() === undefined);
  sales = computed(() => this.result()?.items ?? []);
  error = computed(() => this.result()?.error ?? '');

  customerName = '';
  pickedId = '';
  qty = 1;
  lines = signal<SaleLine[]>([]);
  total = computed(() =>
    this.lines().reduce((s, l) => s + l.unitPrice * l.qty, 0),
  );
  saving = signal(false);

  addLine() {
    const p = this.products().find((x) => x.id === this.pickedId);
    if (!p || this.qty < 1) return;
    this.lines.update((ls) => [
      ...ls,
      {
        productId: p.id,
        productName: p.name,
        unitPrice: p.price,
        qty: Number(this.qty),
      },
    ]);
    this.pickedId = '';
    this.qty = 1;
  }

  removeLine(i: number) {
    this.lines.update((ls) => ls.filter((_, j) => j !== i));
  }

  canSave() {
    return (
      this.customerName.trim().length > 0 &&
      this.lines().length > 0 &&
      !this.saving()
    );
  }

  async saveSale() {
    if (!this.canSave()) return;
    this.saving.set(true);
    try {
      await this.salesSvc.record(this.customerName, this.lines());
      this.customerName = '';
      this.lines.set([]);
      this.toast('Sale saved');
    } catch (err) {
      this.toast((err as Error).message, 'danger');
    } finally {
      this.saving.set(false);
    }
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