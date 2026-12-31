import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import type {
  AgentSettings,
  AuditLogEntry,
  FeedbackEntry,
  InteractionStatus,
  LLMInteraction,
} from '../types';

const DEFAULT_SETTINGS: AgentSettings = {
  policyEnforcer: { enabled: true },
  verifier: { enabled: true },
  auditLogger: { enabled: true },
  responseAgent: { enabled: true },
  feedbackAgent: { enabled: true },
  severityThreshold: 7.0,
};

function toDate(value: unknown): Date {
  if (value instanceof Date) return value;
  if (value instanceof Timestamp) return value.toDate();
  if (typeof value === 'string' || typeof value === 'number') return new Date(value);
  return new Date();
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

class FirestoreService {
  isConfigured(): boolean {
    return isFirebaseConfigured() && Boolean(db);
  }

  async saveInteraction(interaction: LLMInteraction): Promise<string> {
    if (!db) throw new Error('Firestore not configured');
    const payload = {
      ...interaction,
      timestamp: Timestamp.fromDate(interaction.timestamp),
      agentActions: interaction.agentActions.map((a) => ({
        ...a,
        timestamp: Timestamp.fromDate(a.timestamp),
      })),
      userFeedback: interaction.userFeedback
        ? {
            ...interaction.userFeedback,
            timestamp: Timestamp.fromDate(interaction.userFeedback.timestamp),
          }
        : null,
    };
    const ref = await addDoc(collection(db, 'interactions'), stripUndefined(payload));
    return ref.id;
  }

  async getInteractions(): Promise<LLMInteraction[]> {
    if (!db) throw new Error('Firestore not configured');
    const q = query(collection(db, 'interactions'), orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        timestamp: toDate(data.timestamp),
        agentActions: Array.isArray(data.agentActions)
          ? data.agentActions.map((a: Record<string, unknown>) => ({
              ...a,
              timestamp: toDate(a.timestamp),
            }))
          : [],
        userFeedback: data.userFeedback
          ? {
              ...data.userFeedback,
              timestamp: toDate(data.userFeedback.timestamp),
            }
          : undefined,
      } as LLMInteraction;
    });
  }

  async updateInteractionStatus(id: string, status: InteractionStatus): Promise<void> {
    if (!db) throw new Error('Firestore not configured');
    await updateDoc(doc(db, 'interactions', id), { status });
  }

  async updateInteractionFeedback(
    id: string,
    rating: FeedbackEntry['rating'],
    comment?: string,
  ): Promise<void> {
    if (!db) throw new Error('Firestore not configured');
    await updateDoc(doc(db, 'interactions', id), {
      userFeedback: {
        rating,
        comment: comment ?? '',
        timestamp: Timestamp.fromDate(new Date()),
      },
    });
  }

  async saveAuditLog(entry: AuditLogEntry): Promise<void> {
    if (!db) throw new Error('Firestore not configured');
    await addDoc(
      collection(db, 'auditLogs'),
      stripUndefined({
        ...entry,
        timestamp: Timestamp.fromDate(entry.timestamp),
      }),
    );
  }

  async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (!db) throw new Error('Firestore not configured');
    const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        timestamp: toDate(data.timestamp),
      } as AuditLogEntry;
    });
  }

  async saveFeedback(entry: FeedbackEntry): Promise<void> {
    if (!db) throw new Error('Firestore not configured');
    await addDoc(
      collection(db, 'feedback'),
      stripUndefined({
        ...entry,
        timestamp: Timestamp.fromDate(entry.timestamp),
      }),
    );
  }

  async getFeedback(): Promise<FeedbackEntry[]> {
    if (!db) throw new Error('Firestore not configured');
    const q = query(collection(db, 'feedback'), orderBy('timestamp', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        id: d.id,
        timestamp: toDate(data.timestamp),
      } as FeedbackEntry;
    });
  }

  async getSettings(): Promise<AgentSettings> {
    if (!db) throw new Error('Firestore not configured');
    const snap = await getDoc(doc(db, 'settings', 'default'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<AgentSettings>) };
  }

  async saveSettings(settings: AgentSettings): Promise<void> {
    if (!db) throw new Error('Firestore not configured');
    await setDoc(doc(db, 'settings', 'default'), settings);
  }
}

export const firestoreService = new FirestoreService();
