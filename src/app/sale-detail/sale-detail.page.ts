import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonListHeader,
  IonItem,
  IonLabel,
  IonButton,
  IonButtons,
  IonBackButton,
  IonNote,
  IonSpinner,
  AlertController,
} from '@ionic/angular';
import { SaleService } from '../services/sale';

@Component({
  selector: 'app-sale-detail',
  templateUrl: './sale-detail.page.html',
  styleUrls: ['./sale-detail.page.scss'],
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonItem,
    IonLabel,
    IonButton,
    IonButtons,
    IonBackButton,
    IonNote,
    IonSpinner,
  ],
})
export class SaleDetailPage {
  private svc = inject(SaleService);
  private router = inject(Router);
  private alerts = inject(AlertController);

  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  sale = toSignal(this.svc.get(this.id));
  items = toSignal(this.svc.items(this.id), { initialValue: [] });

  async confirmDelete() {
    const alert = await this.alerts.create({
      header: 'Delete this sale?',
      message:
        'Only the sale document is deleted. Check what happens to its items in the console (Experiment E4).',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.svc
              .remove(this.id)
              .then(() => this.router.navigateByUrl('/sales'));
          },
        },
      ],
    });
    await alert.present();
  }
}