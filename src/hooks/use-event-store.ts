'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
  Firestore,
} from 'firebase/firestore';
import { useFirebase, useMemoFirebase } from '@/firebase/provider';
import type { Event, EventDocument, Rsvp } from '@/lib/types';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';

export function useEvents(userId?: string | null) {
  const { firestore, user, isUserLoading } = useFirebase();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const eventsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'events') : null, [firestore]);

  useEffect(() => {
    if (isUserLoading || !eventsCollectionRef) {
      // Wait until user state is resolved and firestore is available
      return;
    }
    
    setIsLoading(true);

    // If a userId is provided, filter events by ownerId. Otherwise, fetch all events (for public views).
    // Note: For production, you might want to restrict this public fetch.
    const q = userId 
      ? query(eventsCollectionRef, where("ownerId", "==", userId))
      : query(eventsCollectionRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const eventsData = snapshot.docs.map((doc) => {
          const data = doc.data() as EventDocument;
          return {
            ...data,
            id: doc.id,
            date: data.date.toDate(), // Convert Firestore Timestamp to JS Date
            rsvps: [], // RSVPs will be loaded separately or on-demand
          };
        });
        setEvents(eventsData);
        setIsLoading(false);
      },
      (err) => {
        console.error('Error fetching events:', err);
        setError(err);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, user, isUserLoading, userId, eventsCollectionRef]);

  return { events, isLoading, error, firestore, user };
}

export function useEvent(eventId: string) {
    const { firestore } = useFirebase();
    const [event, setEvent] = useState<Event | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const eventDocRef = useMemoFirebase(() => firestore && eventId ? doc(firestore, 'events', eventId) : null, [firestore, eventId]);
    const rsvpsCollectionRef = useMemoFirebase(() => firestore && eventId ? collection(firestore, 'events', eventId, 'invitees') : null, [firestore, eventId]);

    useEffect(() => {
        if (!eventDocRef) {
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        const unsubscribeEvent = onSnapshot(eventDocRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data() as EventDocument;
                // Initially set event without RSVPs
                setEvent({
                    ...data,
                    id: doc.id,
                    date: data.date.toDate(),
                    rsvps: [], 
                });
            } else {
                setEvent(null);
                setIsLoading(false);
            }
            // We don't set isLoading to false here, we wait for RSVPs
        }, err => {
            console.error("Error fetching event:", err);
            setError(err);
            setIsLoading(false);
        });

        return () => unsubscribeEvent();

    }, [eventDocRef]);

    useEffect(() => {
        if (!rsvpsCollectionRef) {
            // If there's no event, no need to fetch RSVPs
            if(!event) setIsLoading(false);
            return;
        }

        const unsubscribeRsvps = onSnapshot(rsvpsCollectionRef, (snapshot) => {
            const rsvpData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Rsvp));
            
            // Update the event state with the new RSVPs
            setEvent(prevEvent => {
                if (!prevEvent) return null;
                return { ...prevEvent, rsvps: rsvpData };
            });

            setIsLoading(false); // Now we are fully loaded
        }, err => {
            console.error("Error fetching RSVPs:", err);
            setError(err);
            setIsLoading(false);
        });

        return () => unsubscribeRsvps();
    }, [rsvpsCollectionRef, event]); // Rerun when event is loaded

    return { event, isLoading, error, firestore };
}


export const addEvent = (firestore: Firestore, userId: string, eventData: Omit<Event, 'id' | 'rsvps' | 'ownerId' | 'date'> & { date: Date }) => {
    if (!firestore) throw new Error("Firestore is not initialized");
    const eventsCollection = collection(firestore, 'events');
    const newEvent: EventDocument = {
        name: eventData.name,
        description: eventData.description,
        location: eventData.location,
        date: Timestamp.fromDate(eventData.date),
        ownerId: userId,
        googleMapsLink: eventData.googleMapsLink,
        imageUrl: eventData.imageUrl || 'https://d.top4top.io/p_36030qii11.jpg',
    };
    return addDocumentNonBlocking(eventsCollection, newEvent);
};

export const updateEvent = (firestore: Firestore, eventId: string, eventData: Partial<Omit<Event, 'id' | 'rsvps'>>) => {
    if (!firestore) throw new Error("Firestore is not initialized");
    const eventDoc = doc(firestore, 'events', eventId);
    
    // If date is a JS Date, convert it to a Firestore Timestamp
    const dataToUpdate: any = { ...eventData };
    if (eventData.date) {
        dataToUpdate.date = Timestamp.fromDate(eventData.date);
    }
    
    return updateDocumentNonBlocking(eventDoc, dataToUpdate);
};

export const deleteEvent = (firestore: Firestore, eventId: string) => {
    if (!firestore) throw new Error("Firestore is not initialized");
    const eventDoc = doc(firestore, 'events', eventId);
    // Note: This doesn't delete subcollections like rsvps. A cloud function would be needed for that.
    return deleteDocumentNonBlocking(eventDoc);
};

export const addRsvp = (firestore: Firestore, eventId: string, rsvpData: Omit<Rsvp, 'id' | 'eventId'>) => {
    if (!firestore) throw new Error("Firestore is not initialized");
    const rsvpsCollection = collection(firestore, 'events', eventId, 'invitees');
    const newRsvp = {
      ...rsvpData,
      eventId: eventId,
    };
    return addDocumentNonBlocking(rsvpsCollection, newRsvp);
};

export const getEventById = (events: Event[], eventId: string) => {
    return events.find(event => event.id === eventId);
};
