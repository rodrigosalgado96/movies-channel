import { Injectable, signal } from '@angular/core';
import { UserCollection } from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class CollectionsService {
  private readonly STORAGE_KEY = 'user:collections';
  readonly collections = signal<UserCollection[]>(this.read());

  private read(): UserCollection[] {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as UserCollection[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }

  private persist(list: UserCollection[]): void {
    this.collections.set(list);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
      }
    } catch {}
  }

  list(): UserCollection[] {
    return this.collections();
  }

  get(id: string): UserCollection | null {
    return this.collections().find(c => c.id === id) ?? null;
  }

  create(title: string, description: string): UserCollection {
    const now = new Date().toISOString();
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const next: UserCollection = { id, title, description, movieIds: [], createdAt: now, updatedAt: now };
    const updated = [next, ...this.collections()];
    this.persist(updated);
    return next;
  }

  addMovie(collectionId: string, movieId: number): void {
    const list = this.collections().map(c => {
      if (c.id !== collectionId) return c;
      if (c.movieIds.includes(movieId)) return c;
      return { ...c, movieIds: [...c.movieIds, movieId], updatedAt: new Date().toISOString() };
    });
    this.persist(list);
  }

  addMovies(collectionId: string, movieIds: number[]): void {
    const uniqueIds = Array.from(new Set(movieIds));
    const list = this.collections().map(c => {
      if (c.id !== collectionId) return c;
      const merged = Array.from(new Set([...c.movieIds, ...uniqueIds]));
      return { ...c, movieIds: merged, updatedAt: new Date().toISOString() };
    });
    this.persist(list);
  }

  removeMovie(collectionId: string, movieId: number): void {
    const list = this.collections().map(c => {
      if (c.id !== collectionId) return c;
      return { ...c, movieIds: c.movieIds.filter(id => id !== movieId), updatedAt: new Date().toISOString() };
    });
    this.persist(list);
  }

  delete(collectionId: string): void {
    const updated = this.collections().filter(c => c.id !== collectionId);
    this.persist(updated);
  }
}
