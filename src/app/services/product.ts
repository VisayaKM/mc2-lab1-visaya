import { Injectable } from '@angular/core';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  DocumentData,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Product, ProductInput } from '../models/product.model';
import { liveQuery, liveDoc, toDate } from './live';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private col = collection(db, 'products');

  private toProduct(id: string, d: DocumentData): Product {
    return {
      id,
      name: d['name'] ?? '',
      price: Number(d['price'] ?? 0),
      stock: Number(d['stock'] ?? 0),
      category: d['category'] ?? '',
      createdAt: toDate(d['createdAt']),
    };
  }

  // READ: all products, live, sorted by name
  list() {
    return liveQuery(query(this.col, orderBy('name')), (id, d) =>
      this.toProduct(id, d),
    );
  }

  // READ: one product, live
  get(id: string) {
    return liveDoc(doc(db, 'products', id), (pid, d) =>
      this.toProduct(pid, d),
    );
  }

  // CREATE: Firestore generates the id
  add(p: ProductInput) {
    return addDoc(this.col, {
      name: p.name.trim(),
      price: Number(p.price),
      stock: Number(p.stock),
      category: p.category.trim(),
      createdAt: serverTimestamp(),
    });
  }

  // UPDATE: only the fields passed in change
  update(id: string, changes: Partial<ProductInput>) {
    return updateDoc(doc(db, 'products', id), changes);
  }

  // DELETE
  remove(id: string) {
    return deleteDoc(doc(db, 'products', id));
  }
}