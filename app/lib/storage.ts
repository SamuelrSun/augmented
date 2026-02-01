import { ARExperience } from '../types';

// In-memory storage for MVP
// In production, this would be a database
const experiences: Map<string, ARExperience> = new Map();

export function saveExperience(experience: ARExperience): void {
  experiences.set(experience.id, experience);
}

export function getExperience(id: string): ARExperience | undefined {
  return experiences.get(id);
}

export function updateExperience(
  id: string,
  updates: Partial<ARExperience>
): ARExperience | undefined {
  const existing = experiences.get(id);
  if (!existing) return undefined;

  const updated = { ...existing, ...updates };
  experiences.set(id, updated);
  return updated;
}

export function getAllExperiences(): ARExperience[] {
  return Array.from(experiences.values());
}
