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
import { Calendar, CheckCircle2, Loader2, MapPin, XCircle } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/Logo";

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

  const handleSubmit = (status: "ATTENDING" | "DECLINED") => {
    if (!name || !email) {
      setError("الاسم والبريد الإلكتروني مطلوبان.");
      return;
    }
    // Basic email validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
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
            <div className="mx-auto text-green-500">
                <CheckCircle2 className="w-16 h-16" />
            </div>
            <CardTitle className="text-2xl">شكراً لك!</CardTitle>
            <CardDescription>
                تم تسجيل ردك بنجاح
                {submittedStatus === 'ATTENDING' ? ' كـ "موافق على الحضور".' : ' كـ "معتذر عن الحضور".'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>{submittedStatus === 'ATTENDING' ? 'نسعد بحضورك.' : 'نتطلع لرؤيتك في فعالياتنا القادمة.'}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center border-b pb-4">
          <div className="mx-auto mb-2"><Logo className="h-12 w-12"/></div>
          <CardTitle className="text-4xl font-headline">{event.name}</CardTitle>
          <CardDescription className="text-md text-muted-foreground pt-2">
            تتشرف جامعة الملك عبد العزيز بدعوتكم لحضور
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="text-lg text-foreground">{event.description}</div>
          <div className="flex items-center text-md text-muted-foreground">
            <Calendar className="ml-2 h-5 w-5 text-primary" />
            <span>{format(event.date, "eeee, d MMMM yyyy")}</span>
          </div>
          <div className="flex items-center text-md text-muted-foreground">
            <MapPin className="ml-2 h-5 w-5 text-primary" />
            <span>{event.location}</span>
          </div>
          
          <div className="space-y-4 pt-4 border-t">
             <h3 className="font-semibold text-lg">لتسجيل حضورك، يرجى إدخال بياناتك:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم الكامل</Label>
                <Input id="name" placeholder="مثال: محمد الأحمدي" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <Input id="email" type="email" placeholder="example@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>

        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row gap-2">
          <Button
            className="w-full text-lg"
            size="lg"
            onClick={() => handleSubmit("ATTENDING")}
            disabled={isSubmitting}
          >
            {isSubmitting && submittedStatus === "ATTENDING" ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : <CheckCircle2 className="ml-2 h-5 w-5" />}
            أوافق على الحضور
          </Button>
          <Button
            variant="outline"
            className="w-full text-lg"
            size="lg"
            onClick={() => handleSubmit("DECLINED")}
            disabled={isSubmitting}
          >
            {isSubmitting && submittedStatus === "DECLINED" ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : <XCircle className="ml-2 h-5 w-5" />}
            أعتذر عن الحضور
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
