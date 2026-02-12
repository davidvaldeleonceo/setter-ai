// Lead event emitter for SSE - NOT a server action, just a plain module

interface LeadEvent {
  type: string;
  teamId: string;
  lead?: Record<string, unknown>;
  leadId?: string;
}

const listeners = new Map<string, Set<(event: LeadEvent) => void>>();

export function subscribeToLeadEvents(
  teamId: string,
  callback: (event: LeadEvent) => void
) {
  if (!listeners.has(teamId)) {
    listeners.set(teamId, new Set());
  }
  listeners.get(teamId)!.add(callback);

  return () => {
    listeners.get(teamId)?.delete(callback);
    if (listeners.get(teamId)?.size === 0) {
      listeners.delete(teamId);
    }
  };
}

export function emitLeadEvent(event: LeadEvent) {
  const teamListeners = listeners.get(event.teamId);
  if (teamListeners) {
    for (const callback of teamListeners) {
      callback(event);
    }
  }
}
