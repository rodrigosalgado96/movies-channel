import { UserCollection } from '../../shared/models/user.models';

export function createCollection(title: string, description: string): UserCollection {
  const now = new Date().toISOString();
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return { id, title, description, movieIds: [], createdAt: now, updatedAt: now };
}
