export type RsvpStatus = 'ATTENDING' | 'DECLINED';

export type Rsvp = {
  id: string;
  eventId: string;
  name: string;
  email: string;
  status: RsvpStatus;
};

export type Event = {
  id: string;
  name: string;
  description: string;
  date: Date;
  location: string;
  recurrence: 'none' | 'weekly' | 'monthly';
  rsvps: Rsvp[];
};
