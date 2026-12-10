import { Observable } from 'rxjs';
import {
  DocumentData,
  DocumentReference,
  Query,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';

export function liveQuery<T>(
  q: Query<DocumentData>,
  map: (id: string, data: DocumentData) => T,
): Observable<T[]> {
  return new Observable<T[]>((sub) =>
    onSnapshot(
      q,
      (snap) =>
        sub.next(
          snap.docs.map((d) => map(d.id, d.data({ serverTimestamps: 'estimate' }))),
        ),
      (err) => sub.error(err),
    ),
  );
}

export function liveDoc<T>(
  ref: DocumentReference<DocumentData>,
  map: (id: string, data: DocumentData) => T,
): Observable<T | null> {
  return new Observable<T | null>((sub) =>
    onSnapshot(
      ref,
      (snap) => {
        const data = snap.data({ serverTimestamps: 'estimate' });
        sub.next(data ? map(snap.id, data) : null);
      },
      (err) => sub.error(err),
    ),
  );
}

export function toDate(value: unknown): Date | null {
  return value instanceof Timestamp ? value.toDate() : null;
}