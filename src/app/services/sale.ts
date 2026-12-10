import { Injectable } from '@angular/core';
import {
  collection,
  doc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Sale, SaleItem, SaleLine } from '../models/sale.model';
import { liveQuery, liveDoc, toDate } from './live';

@Injectable({ providedIn: 'root' })
export class SaleService {
  private col = collection(db, 'sales');

  private toSale(id: string, d: DocumentData): Sale {
    return {
      id,
      customerName: d['customerName'] ?? '',
      total: Number(d['total'] ?? 0),
      itemCount: Number(d['itemCount'] ?? 0),
      createdAt: toDate(d['createdAt']),
    };
  }

  private toItem(id: string, d: DocumentData): SaleItem {
    return {
      id,
      productId: d['productId'] ?? '',
      productName: d['productName'] ?? '',
      unitPrice: Number(d['unitPrice'] ?? 0),
      qty: Number(d['qty'] ?? 0),
      lineTotal: Number(d['lineTotal'] ?? 0),
    };
  }

  list() {
    return liveQuery(query(this.col, orderBy('createdAt', 'desc')), (id, d) =>
      this.toSale(id, d),
    );
  }

  get(id: string) {
    return liveDoc(doc(db, 'sales', id), (sid, d) => this.toSale(sid, d));
  }

  items(saleId: string) {
    const itemsCol = collection(db, 'sales', saleId, 'items');
    return liveQuery(query(itemsCol, orderBy('productName')), (id, d) =>
      this.toItem(id, d),
    );
  }

  async record(customerName: string, lines: SaleLine[]): Promise<string> {
    const total = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
    const itemCount = lines.reduce((sum, l) => sum + l.qty, 0);

    const batch = writeBatch(db);
    const saleRef = doc(this.col);
    batch.set(saleRef, {
      customerName: customerName.trim(),
      total,
      itemCount,
      createdAt: serverTimestamp(),
    });

    for (const l of lines) {
      const itemRef = doc(collection(db, 'sales', saleRef.id, 'items'));
      batch.set(itemRef, {
        productId: l.productId,
        productName: l.productName,
        unitPrice: l.unitPrice,
        qty: l.qty,
        lineTotal: l.unitPrice * l.qty,
      });
    }

    await batch.commit();
    return saleRef.id;
  }

  remove(id: string) {
    return deleteDoc(doc(db, 'sales', id));
  }
}