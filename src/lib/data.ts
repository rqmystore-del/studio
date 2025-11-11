import type { Event } from './types';

export const initialEvents: Event[] = [
  {
    id: 'evt-1',
    name: 'أسبوع الإرشاد الأكاديمي',
    description: 'فعالية تهدف إلى توجيه الطلاب الجدد وتعريفهم بالخطط الدراسية والأقسام المختلفة.',
    date: new Date(new Date().setDate(new Date().getDate() + 7)),
    location: 'مبنى 29، القاعة الرئيسية',
    googleMapsLink: 'https://maps.app.goo.gl/pUv5x2n3fA6ZzY7w9',
    rsvps: [
      { id: 'rsvp-1', eventId: 'evt-1', name: 'أحمد الغامدي', email: 'aghamdi@kau.edu.sa', status: 'ATTENDING' },
      { id: 'rsvp-2', eventId: 'evt-1', name: 'فاطمة الزهراني', email: 'fzahrani@kau.edu.sa', status: 'ATTENDING' },
      { id: 'rsvp-3', eventId: 'evt-1', name: 'خالد الحربي', email: 'kharbi@kau.edu.sa', status: 'DECLINED' },
    ]
  },
  {
    id: 'evt-2',
    name: 'معرض المشاريع الطلابية السنوي',
    description: 'عرض أفضل المشاريع الطلابية في مختلف التخصصات الهندسية والعلمية.',
    date: new Date(new Date().setDate(new Date().getDate() + 20)),
    location: 'كلية الهندسة، بهو الكلية',
    googleMapsLink: 'https://maps.app.goo.gl/pUv5x2n3fA6ZzY7w9',
    rsvps: []
  }
];
