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
import { Calendar as CalendarIcon, CheckCircle2, Loader2, MapPin, XCircle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { format as formatInTimeZone } from "date-fns-tz";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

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
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedStatus, setSubmittedStatus] = useState<"ATTENDING" | "DECLINED" | null>(null);

  const calendarLinks = event ? getCalendarLinks(event) : null;

  const handleSubmit = (status: "ATTENDING" | "DECLINED") => {
    if (!name) {
      setError("الاسم الكامل مطلوب.");
      return;
    }
    if (email && !/^\S+@\S+\.\S+$/.test(email)) {
        setError("الرجاء إدخال بريد إلكتروني صحيح.");
        return;
    }
    setError("");
    setIsSubmitting(true);
    setSubmittedStatus(status);
    
    if (!firestore) {
        toast({ variant: "destructive", title: "خطأ", description: "لا يمكن الاتصال بقاعدة البيانات." });
        setIsSubmitting(false);
        return;
    }

    addRsvp(firestore, eventId, { name, email, status });

    setTimeout(() => {
        setIsSubmitting(false);
        toast({
            title: "تم تسجيل ردك بنجاح!",
            description: "شكراً لمشاركتك.",
        });
    }, 1000)
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-muted/40">
        <Card className="w-full max-w-2xl shadow-xl">
          <CardHeader className="p-0"><Skeleton className="h-56 w-full rounded-t-lg" /></CardHeader>
          <CardContent className="space-y-6 p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b pb-6">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
            </div>
            <div className="space-y-4 pt-6">
                 <Skeleton className="h-8 w-1/2 mx-auto" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-2 bg-muted/50 p-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4 bg-muted/40">
        <Card className="w-full max-w-lg p-8 text-center">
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
  
  if (submittedStatus) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4 bg-muted/40">
        <Card className="w-full max-w-lg text-center p-8 shadow-xl">
          <CardHeader className="p-0">
            <div className="mx-auto text-primary">
                <CheckCircle2 className="w-16 h-16" />
            </div>
            <CardTitle className="text-2xl mt-4">شكراً لك!</CardTitle>
            <CardDescription className="mt-2">
                تم تسجيل ردك بنجاح
                {submittedStatus === 'ATTENDING' ? ' كـ "موافق على الحضور".' : ' كـ "معتذر عن الحضور".'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 mt-6">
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
    <main className="flex items-center justify-center min-h-screen bg-muted/40 p-4">
      <Card className="w-full max-w-2xl shadow-xl overflow-hidden">
        <div className="relative h-56 w-full text-primary-foreground">
          {event.imageUrl ? (
            <>
              <Image
                src={event.imageUrl}
                alt={event.name}
                layout="fill"
                objectFit="cover"
                data-ai-hint="event photo"
                className="z-0"
              />
              <div className="absolute inset-0 green-gradient-overlay z-10" />
            </>
          ) : (
            <div className="absolute inset-0 bg-primary z-10" />
          )}
          <div className="relative z-20 flex h-full flex-col items-center justify-center text-center p-4">
             <div className="absolute top-4 right-4 bg-white/80 p-2 rounded-full backdrop-blur-sm">
               <Image src="https://h.top4top.io/p_3602zn85t1.png" alt="University Logo" width={64} height={64} />
             </div>
             <p className="text-lg text-primary-foreground/90">
                دعوة لحضور فعالية
             </p>
             <h1 className="text-4xl font-headline tracking-tight">{event.name}</h1>
             <p className="text-md text-primary-foreground/90 mt-2">{event.description}</p>
          </div>
        </div>
        
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-center border-b pb-6">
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
            <div className="text-center pt-4 border-b pb-6">
              <Button asChild>
                <a href={event.googleMapsLink} target="_blank" rel="noopener noreferrer">
                  <MapPin className="ml-2 h-4 w-4" />
                  عرض الموقع على الخريطة
                </a>
              </Button>
            </div>
          )}
          
          <div className="space-y-4 pt-6">
             <h3 className="font-semibold text-xl text-center">للتأكيد، يرجى إدخال بياناتك</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input id="name" placeholder="مثال: محمد الأحمدي" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2 text-right">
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
