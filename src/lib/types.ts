import { Timestamp } from "firebase/firestore";

export type RsvpStatus = 'ATTENDING' | 'DECLINED';

export type Rsvp = {
  id: string;
  eventId: string;
  name: string;
  mobile?: string; // Changed from email
  status: RsvpStatus;
};

// Firestore representation of an Event
export type EventDocument = {
  name: string;
  description: string;
  date: Timestamp; // Firestore uses Timestamp for dates
  location: string;
  googleMapsLink?: string;
  ownerId: string; // To know who created the event
  imageUrl?: string;
};

// Client-side representation of an Event
export type Event = Omit<EventDocument, 'date'> & {
  id: string;
  date: Date; // Convert Firestore Timestamp to JS Date on the client
  rsvps: Rsvp[];
  ownerId: string;
};
