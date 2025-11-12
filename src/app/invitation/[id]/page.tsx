
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useEvent, addRsvp } from "@/hooks/use-event-store";
import type { Event } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarIcon, CheckCircle2, Loader2, MapPin, XCircle, User, Phone } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { format as formatInTimeZone } from "date-fns-tz";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/Logo";

function getCalendarLinks(event: Event) {
    const startTimeGoogle = formatInTimeZone(event.date, "yyyyMMdd'T'HHmmss", { timeZone: 'UTC' }) + 'Z';
    const endTimeDate = new Date(event.date.getTime() + 2 * 60 * 60 * 1000);
    const endTimeGoogle = formatInTimeZone(endTimeDate, "yyyyMMdd'T'HHmmss", { timeZone: 'UTC' }) + 'Z';

    const googleLink = new URL("https://www.google.com/calendar/render");
    googleLink.searchParams.append("action", "TEMPLATE");
    googleLink.searchParams.append("text", event.name);
    googleLink.searchParams.append("dates", `${startTimeGoogle}/${endTimeGoogle}`);
    googleLink.searchParams.append("details", event.description);
    googleLink.searchParams.append("location", event.location);

    const formatForOutlook = (date: Date) => {
        return formatInTimeZone(date, "yyyy-MM-dd'T'HH:mm:ss", { timeZone: 'Asia/Riyadh' });
    };
    
    const outlookLink = new URL("https://outlook.live.com/calendar/0/deeplink/compose");
    outlookLink.searchParams.append("path", "/calendar/action/compose");
    outlookLink.searchParams.append("rru", "addevent");
    outlookLink.searchParams.append("subject", event.name);
    outlookLink.searchParams.append("startdt", formatForOutlook(event.date));
    outlookLink.searchParams.append("enddt", formatForOutlook(endTimeDate));
    outlookLink.searchParams.append("body", event.description);
    outlookLink.searchParams.append("location", event.location);


    return {
        google: googleLink.toString(),
        outlook: outlookLink.toString(),
    };
}


export default function InvitationPage() {
  const params = useParams();
  const eventId = params.id as string;
  const { event, isLoading, firestore } = useEvent(eventId);
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [view, setView] = useState<'details' | 'form' | 'success'>('details');
  const [rsvpStatus, setRsvpStatus] = useState<'ATTENDING' | 'DECLINED' | null>(null);
  const [isIntroVisible, setIsIntroVisible] = useState(true);


  const calendarLinks = event ? getCalendarLinks(event) : null;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsIntroVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleRsvpClick = (status: 'ATTENDING' | 'DECLINED') => {
    setRsvpStatus(status);
    setView('form');
  }

  const handleSubmit = () => {
    if (!name) {
      setFormError("الاسم مطلوب.");
      return;
    }
    if (mobile && !/^[0-9]+$/.test(mobile)) {
        setFormError("الرجاء إدخال رقم جوال صحيح (أرقام فقط).");
        return;
    }
    setFormError("");
    setIsSubmitting(true);
    
    if (!firestore || !rsvpStatus) {
        toast({ variant: "destructive", title: "خطأ", description: "لا يمكن الاتصال بقاعدة البيانات." });
        setIsSubmitting(false);
        return;
    }

    addRsvp(firestore, eventId, { name, mobile, status: rsvpStatus });

    setTimeout(() => {
        setIsSubmitting(false);
        setView('success');
        toast({
            title: "تم تسجيل ردك بنجاح!",
            description: "شكراً لمشاركتك.",
        });
    }, 1000)
  };
  
  if (isLoading || isIntroVisible) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-muted/40">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
        >
          <svg className="w-48 h-48 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
            <motion.path
              d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            />
            <motion.polyline
              points="22,6 12,13 2,6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
            />
          </svg>
        </motion.div>
        <p className="text-muted-foreground mt-4 animate-pulse">جاري تحميل الدعوة...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 bg-muted/40">
        <Card className="w-full max-w-lg p-8 text-center shadow-xl">
            <XCircle className="w-16 h-16 text-destructive mb-4 mx-auto" />
            <h1 className="text-3xl font-bold mb-2">الدعوة غير موجودة</h1>
            <p className="text-muted-foreground">عذراً، الرابط الذي اتبعته غير صالح أو أن الفعالية قد حُذفت.</p>
            <Button asChild className="mt-6">
                <a href="/">العودة للصفحة الرئيسية</a>
            </Button>
        </Card>
      </div>
    );
  }
  
  const imageUrl = event.imageUrl || 'https://d.top4top.io/p_36030qii11.jpg';

  return (
    <main className="flex items-center justify-center min-h-screen bg-muted/40 p-4 font-body">
      <Card className="w-full max-w-2xl shadow-2xl rounded-2xl overflow-hidden">
        <div className="relative h-80 w-full text-primary-foreground overflow-hidden">
          <>
            <Image
              src={imageUrl}
              alt={event.name}
              fill
              objectFit="cover"
              data-ai-hint="event photo"
              className="z-0"
            />
            <div className="absolute inset-0 green-gradient-overlay z-10" />
          </>
           <div 
             className="absolute inset-0 z-0" 
             style={{
               backgroundImage: 'radial-gradient(circle at 50% 30%, hsl(var(--primary)/0.3), transparent 70%)',
             }}
           />
          <div className="relative z-20 flex h-full flex-col justify-end items-center p-8 text-center">
             <div className="absolute top-6 right-6 bg-white/90 p-2 rounded-full backdrop-blur-sm shadow-lg">
               <Logo className="h-24 w-24"/>
             </div>
             <p className="text-lg text-primary-foreground/90 font-light" style={{ textShadow: '0 1px 3px hsl(var(--primary)/0.5)'}}>
                تتشرف عمادة شؤون الطلاب بدعوتكم لحضور
             </p>
             <h1 className="text-4xl md:text-5xl font-headline tracking-tight font-bold" style={{ textShadow: '0 2px 5px hsl(var(--primary)/0.5)'}}>{event.name}</h1>
          </div>
        </div>
        
        <CardContent className="p-6 md:p-8">
           <div className="border-2 border-dashed border-primary/20 rounded-xl p-6">
              <AnimatePresence mode="wait">
                {view === 'details' && (
                    <motion.div
                        key="details"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        <div>
                          <h2 className="font-semibold text-xl mb-3 text-primary">عن الفعالية</h2>
                          <p className="text-muted-foreground text-lg leading-relaxed">{event.description}</p>
                        </div>
    
                        <div className="gradient-separator" />
    
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-lg">
                          <div className="flex items-start gap-4">
                            <div className="bg-primary/10 text-primary rounded-full p-3">
                              <CalendarIcon className="h-6 w-6" />
                            </div>
                            <div>
                              <span className="font-semibold block">التاريخ والوقت</span>
                              <span className="text-muted-foreground">{format(event.date, "eeee, d MMMM yyyy, h:mm a", { locale: ar })}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-4">
                            <div className="bg-primary/10 text-primary rounded-full p-3">
                              <MapPin className="h-6 w-6" />
                            </div>
                            <div>
                               <span className="font-semibold block">الموقع</span>
                               <span className="text-muted-foreground">{event.location}</span>
                            </div>
                          </div>
                        </div>
    
                        {event.googleMapsLink && (
                            <>
                              <div className="gradient-separator" />
                              <div className="text-center">
                                <Button asChild variant="link" className="text-lg">
                                  <a href={event.googleMapsLink} target="_blank" rel="noopener noreferrer">
                                    <MapPin className="ml-2 h-4 w-4" />
                                    عرض الموقع على الخريطة
                                  </a>

                                </Button>
                              </div>
                            </>
                        )}
                    </motion.div>
                )}
    
                {view === 'form' && (
                    <motion.div
                        key="form"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-6"
                    >
                        <div className="text-center">
                            <h3 className="font-semibold text-2xl">
                              {rsvpStatus === 'ATTENDING' ? 'تأكيد حضورك' : 'الاعتذار عن الحضور'}
                            </h3>
                            <p className="text-muted-foreground mt-1">
                              {rsvpStatus === 'ATTENDING' 
                                ? 'خطوة أخيرة لتأكيد تسجيلك في الفعالية.' 
                                : 'نأسف لعدم تمكنك من الحضور، يرجى تأكيد اعتذارك.'}
                            </p>
                        </div>
                        <div className="space-y-4">
                            <div className="space-y-2 text-right relative">
                              <Label htmlFor="name">الاسم</Label>
                              <User className="absolute top-9 right-3 h-5 w-5 text-muted-foreground" />
                              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required className="pr-10" />
                            </div>
                            <div className="space-y-2 text-right relative">
                              <Label htmlFor="mobile">رقم الجوال (اختياري)</Label>
                              <Phone className="absolute top-9 right-3 h-5 w-5 text-muted-foreground" />
                              <Input 
                                id="mobile" 
                                type="tel" 
                                placeholder="05xxxxxxxx" 
                                value={mobile} 
                                onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))}
                                pattern="[0-9]*"
                                className="pr-10" 
                                dir="ltr"
                              />
                            </div>
                        </div>
                        {formError && <p className="text-sm font-medium text-destructive text-center">{formError}</p>}
                        <div className="flex flex-col sm:flex-row gap-2 pt-4">
                           <Button
                            className="w-full text-lg transition-transform duration-200 hover:scale-105"
                            size="lg"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                          >
                            {isSubmitting ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : (rsvpStatus === 'ATTENDING' ? <CheckCircle2 className="ml-2 h-5 w-5" /> : <XCircle className="ml-2 h-5 w-5" />)}
                            {rsvpStatus === 'ATTENDING' ? 'تأكيد الحضور' : 'تأكيد الاعتذار'}
                          </Button>
                          <Button
                            variant="ghost"
                            className="w-full text-lg"
                            size="lg"
                            onClick={() => setView('details')}
                            disabled={isSubmitting}
                          >
                            العودة للتفاصيل
                          </Button>
                        </div>
                    </motion.div>
                )}
    
                {view === 'success' && (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        className="text-center p-8"
                    >
                        <div className="mx-auto text-primary w-fit p-4 bg-green-100 rounded-full">
                            <CheckCircle2 className="w-16 h-16" />
                        </div>
                        <h2 className="text-3xl font-bold mt-6">شكراً لك!</h2>
                        <p className="text-muted-foreground text-lg mt-2">
                            تم تسجيل ردك بنجاح
                            {rsvpStatus === 'ATTENDING' ? ' كـ "موافق على الحضور".' : ' كـ "معتذر عن الحضور".'}
                        </p>
                        {rsvpStatus === 'ATTENDING' && calendarLinks && (
                            <div className="mt-8 space-y-4">
                                 <p className="text-md">يمكنك إضافة الفعالية إلى تقويمك الآن لتصلك تذكيرات:</p>
                                 <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Button asChild size="lg" className="transition-transform duration-200 hover:scale-105">
                                        <a href={calendarLinks.google} target="_blank" rel="noopener noreferrer">
                                            <CalendarIcon className="ml-2"/>
                                            إضافة إلى تقويم Google
                                        </a>
                                    </Button>
                                    <Button asChild variant="outline" size="lg" className="transition-transform duration-200 hover:scale-105">
                                         <a href={calendarLinks.outlook} target="_blank" rel="noopener noreferrer">
                                            <CalendarIcon className="ml-2"/>
                                            إضافة إلى تقويم Outlook
                                        </a>
                                    </Button>
                                 </div>
                            </div>
                        )}
                    </motion.div>
                )}
              </AnimatePresence>
            </div>
        </CardContent>

        <AnimatePresence>
            {view === 'details' && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                >
                    <CardFooter className="flex flex-col sm:flex-row gap-3 bg-muted/50 p-6">
                      <Button
                        className="w-full text-lg transition-transform duration-200 hover:scale-105"
                        size="lg"
                        onClick={() => handleRsvpClick("ATTENDING")}
                      >
                        <CheckCircle2 className="ml-2 h-5 w-5" />
                        سأحضر بالتأكيد
                      </Button>
                      <Button
                        variant="destructive"
                        className="w-full text-lg transition-transform duration-200 hover:scale-105"
                        size="lg"
                        onClick={() => handleRsvpClick("DECLINED")}
                      >
                        <XCircle className="ml-2 h-5 w-5" />
                        أعتذر عن الحضور
                      </Button>
                    </CardFooter>
                </motion.div>
            )}
        </AnimatePresence>
      </Card>
    </main>
  );
}
