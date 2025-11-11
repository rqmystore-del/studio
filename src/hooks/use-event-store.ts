"use client"

import { useState, useEffect, useCallback } from 'react';
import type { Event, Rsvp } from '@/lib/types';
import { initialEvents } from '@/lib/data';

const STORE_KEY = 'kau-events-store';

function parseStoredEvents(storedData: string): Event[] {
  try {
    const parsed = JSON.parse(storedData);
    return parsed.map((event: any) => ({
      ...event,
      date: new Date(event.date),
      rsvps: event.rsvps || [],
    }));
  } catch {
    return [];
  }
}

export function useEventStore() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedData = localStorage.getItem(STORE_KEY);
    if (storedData) {
      setEvents(parseStoredEvents(storedData));
    } else {
      localStorage.setItem(STORE_KEY, JSON.stringify(initialEvents));
      setEvents(initialEvents);
    }
    setIsLoaded(true);
  }, []);

  const updateStorage = useCallback((updatedEvents: Event[]) => {
    setEvents(updatedEvents);
    localStorage.setItem(STORE_KEY, JSON.stringify(updatedEvents));
  }, []);

  const addEvent = useCallback((newEvent: Omit<Event, 'id' | 'rsvps'>) => {
    const eventWithId: Event = {
      ...newEvent,
      id: `evt-${Date.now()}`,
      rsvps: [],
    };
    const updatedEvents = [...events, eventWithId];
    updateStorage(updatedEvents);
  }, [events, updateStorage]);

  const updateEvent = useCallback((updatedEvent: Event) => {
    const updatedEvents = events.map(event => 
      event.id === updatedEvent.id ? updatedEvent : event
    );
    updateStorage(updatedEvents);
  }, [events, updateStorage]);

  const deleteEvent = useCallback((eventId: string) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    updateStorage(updatedEvents);
  }, [events, updateStorage]);

  const addRsvp = useCallback((eventId: string, rsvp: Omit<Rsvp, 'id' | 'eventId'>) => {
    const rsvpWithId: Rsvp = {
      ...rsvp,
      id: `rsvp-${Date.now()}`,
      eventId: eventId,
    };
    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        return {
          ...event,
          rsvps: [...event.rsvps, rsvpWithId],
        };
      }
      return event;
    });
    updateStorage(updatedEvents);
  }, [events, updateStorage]);

  const getEventById = useCallback((eventId: string) => {
    return events.find(event => event.id === eventId);
  }, [events]);

  return {
    events,
    isLoaded,
    addEvent,
    updateEvent,
    deleteEvent,
    addRsvp,
    getEventById,
  };
}
