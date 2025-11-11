"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useEventStore } from "@/hooks/use-event-store";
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
import { Calendar as CalendarIcon, CheckCircle2, Loader2, MapPin, XCircle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { format as formatInTimeZone } from "date-fns-tz";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/Logo";

function getCalendarLinks(event: Event) {
    const formatInUTC = (date: Date, formatString: string) => {
        return formatInTimeZone(date, formatString, { timeZone: 'UTC' });
    };

    const startTimeGoogle = formatInUTC(event.date, "yyyyMMdd'T'HHmmss'Z'");
    const endTimeDate = new Date(event.date.getTime() + 2 * 60 * 60 * 1000);
    const endTimeGoogle = formatInUTC(endTimeDate, "yyyyMMdd'T'HHmmss'Z'");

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
  const { getEventById, addRsvp, isLoaded } = useEventStore();
  const { toast } = useToast();

  const [event, setEvent] = useState<Event | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<"ATTENDING" | "DECLINED">("ATTENDING");

  useEffect(() => {
    if (isLoaded && eventId) {
      const foundEvent = getEventById(eventId);
      setEvent(foundEvent);
    }
  }, [eventId, getEventById, isLoaded]);
  
  const calendarLinks = event ? getCalendarLinks(event) : null;

  const handleSubmit = (status: "ATTENDING" | "DECLINED") => {
    if (!name) {
      setError("الاسم مطلوب.");
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
        setError("الرجاء إدخال بريد إلكتروني صحيح.");
        return;
    }
    setError("");
    setIsSubmitting(true);
    
    setTimeout(() => {
        addRsvp(eventId, { name, email, status });
        setIsSubmitting(false);
        setIsSubmitted(true);
        setSubmittedStatus(status);
        toast({
          title: "تم تسجيل ردك بنجاح!",
          description: "شكراً لمشاركتك.",
        });
    }, 1000);
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-10 w-full mt-4" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-12 w-full" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <XCircle className="w-16 h-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold mb-2">الدعوة غير موجودة</h1>
        <p className="text-muted-foreground">عذراً، الرابط الذي اتبعته غير صالح أو أن الفعالية قد حُذفت.</p>
        <Button asChild className="mt-6">
            <a href="/">العودة للصفحة الرئيسية</a>
        </Button>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-lg text-center">
          <CardHeader>
            <div className="mx-auto text-primary">
                <CheckCircle2 className="w-16 h-16" />
            </div>
            <CardTitle className="text-2xl">شكراً لك!</CardTitle>
            <CardDescription>
                تم تسجيل ردك بنجاح
                {submittedStatus === 'ATTENDING' ? ' كـ "موافق على الحضور".' : ' كـ "معتذر عن الحضور".'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {submittedStatus === 'ATTENDING' && calendarLinks && (
                <div className="space-y-4">
                     <p>يسعدنا حضورك! يمكنك إضافة الفعالية إلى تقويمك الآن:</p>
                     <div className="flex flex-col sm:flex-row gap-2 justify-center">
                        <Button asChild>
                            <a href={calendarLinks.google} target="_blank" rel="noopener noreferrer">
                                <CalendarIcon className="ml-2"/>
                                إضافة إلى تقويم Google
                            </a>
                        </Button>
                        <Button asChild variant="outline">
                             <a href={calendarLinks.outlook} target="_blank" rel="noopener noreferrer">
                                <CalendarIcon className="ml-2"/>
                                إضافة إلى تقويم Outlook
                            </a>
                        </Button>
                     </div>
                </div>
            )}
             {submittedStatus === 'DECLINED' && (
                <p>نتطلع لرؤيتك في فعالياتنا القادمة.</p>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center border-b pb-6">
          <div className="mx-auto mb-4"><Logo className="h-16 w-16 text-primary"/></div>
          <p className="text-lg text-muted-foreground">
            تتشرف عمادة شؤون الطلاب بجامعة الملك عبدالعزيز بدعوتكم لحضور
          </p>
          <CardTitle className="text-4xl font-headline tracking-tight">{event.name}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <p className="text-lg text-center text-foreground/90">{event.description}</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center border-t pt-6">
            <div className="flex items-center justify-center text-md text-muted-foreground">
              <CalendarIcon className="ml-2 h-5 w-5 text-primary" />
              <span>{format(event.date, "eeee, d MMMM yyyy, h:mm a", { locale: ar })}</span>
            </div>
            <div className="flex items-center justify-center text-md text-muted-foreground">
              <MapPin className="ml-2 h-5 w-5 text-primary" />
              <span>{event.location}</span>
            </div>
          </div>
           {event.googleMapsLink && (
            <div className="text-center pt-4 border-t">
              <Button asChild>
                <a href={event.googleMapsLink} target="_blank" rel="noopener noreferrer">
                  <MapPin className="ml-2 h-4 w-4" />
                  عرض الموقع على الخريطة
                </a>
              </Button>
            </div>
          )}
          
          <div className="space-y-4 pt-6 border-t">
             <h3 className="font-semibold text-xl text-center">للتأكيد، يرجى إدخال بياناتك</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input id="name" placeholder="مثال: محمد الأحمدي" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني (اختياري)</Label>
                <Input id="email" type="email" placeholder="example@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            {error && <p className="text-sm font-medium text-destructive text-center">{error}</p>}
          </div>

        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-2 bg-muted/50 p-4">
          <Button
            className="w-full text-lg"
            size="lg"
            onClick={() => handleSubmit("ATTENDING")}
            disabled={isSubmitting}
          >
            {isSubmitting && submittedStatus === "ATTENDING" ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : <CheckCircle2 className="ml-2 h-5 w-5" />}
            تأكيد الحضور
          </Button>
          <Button
            variant="outline"
            className="w-full text-lg"
            size="lg"
            onClick={() => handleSubmit("DECLINED")}
            disabled={isSubmitting}
          >
            {isSubmitting && submittedStatus === "DECLINED" ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : <XCircle className="ml-2 h-5 w-5" />}
            الاعتذار عن الحضور
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
