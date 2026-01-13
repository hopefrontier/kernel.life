
import { User, UserPreferences, TeacherPersona, Roadmap } from '../types';

const STORAGE_KEY = 'OPEN_INFO_USERS';
const DEVICE_BAN_KEY = 'OPEN_INFO_DEVICE_BANNED';
const DEVICE_WARNINGS_KEY = 'OPEN_INFO_DEVICE_WARNINGS';

export class MockDatabase {
  private users: User[] = [];

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) this.users = JSON.parse(saved);
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.users));
  }

  private generateId(): string {
    const num = Math.floor(Math.random() * 900000) + 100000;
    return String(num);
  }

  createUser(name: string, prefs: UserPreferences, persona: TeacherPersona, roadmap: Roadmap): User {
    const newUser: User = {
      id: this.generateId(),
      name: name.trim(),
      preferences: prefs,
      character: persona,
      roadmap: roadmap,
      progress: {
        lastSessionDate: new Date().toISOString(),
        lastTopic: 'Getting Started',
        learnedContentSummary: '',
        xp: 0,
        streak: 1,
        lastActivityTimestamp: Date.now()
      },
      chatHistory: [],
      warningCount: 0,
      isBanned: false
    };
    this.users.push(newUser);
    this.save();
    return newUser;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return undefined;
    this.users[index] = { ...this.users[index], ...updates };
    this.save();
    return this.users[index];
  }

  findUser(name: string, id: string): User | undefined {
    return this.users.find(u => u.id === id && u.name.toLowerCase() === name.trim().toLowerCase());
  }

  getAllUsers(): User[] {
    return [...this.users];
  }

  isDeviceBanned(): boolean {
    return localStorage.getItem(DEVICE_BAN_KEY) === 'true';
  }

  banDevice() {
    localStorage.setItem(DEVICE_BAN_KEY, 'true');
  }

  incrementDeviceWarnings(): number {
    const current = parseInt(localStorage.getItem(DEVICE_WARNINGS_KEY) || '0', 10);
    const newVal = current + 1;
    localStorage.setItem(DEVICE_WARNINGS_KEY, newVal.toString());
    return newVal;
  }

  updateUserSafety(id: string, count: number): User | undefined {
    return this.updateUser(id, { warningCount: count, isBanned: count >= 2 });
  }
}

export const db = new MockDatabase();