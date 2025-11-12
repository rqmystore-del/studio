
"use client";

import { useState, useEffect } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFirebase } from "@/firebase";
import { deleteEvent } from "@/hooks/use-event-store";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/lib/types";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { BarChart2, Calendar, Copy, ExternalLink, Users, MapPin, Pencil, Trash2, RefreshCw } from "lucide-react";
import Link from "next/link";
import Image from 'next/image';
import { Input } from "../ui/input";
import { collection, getDocs, query, where } from "firebase/firestore";

type EventsListProps = {
  events: Event[];
  onEdit: (event: Event) => void;
};


function AttendeeCounter({ eventId }: { eventId: string }) {
    const { firestore } = useFirebase();
    const [count, setCount] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const fetchAttendeeCount = async () => {
        if (!firestore) return;
        setIsLoading(true);
        try {
            const inviteesRef = collection(firestore, 'events', eventId, 'invitees');
            const q = query(inviteesRef, where("status", "==", "ATTENDING"));
            const querySnapshot = await getDocs(q);
            setCount(querySnapshot.size);
        } catch (error) {
            console.error("Error fetching attendee count:", error);
            toast({
                variant: 'destructive',
                title: 'خطأ',
                description: 'لم نتمكن من تحديث عدد الحضور.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendeeCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId, firestore]);

    return (
        <div className="flex items-center gap-2 text-sm">
            <span className="text-xs font-light text-muted-foreground">عدد المؤكد حضورهم للآن:</span>
            <div className="flex items-center gap-2 text-muted-foreground bg-muted rounded-full px-3 py-1 shadow-inner">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full text-muted-foreground hover:bg-background/50" onClick={fetchAttendeeCount} disabled={isLoading}>
                           <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>تحديث عدد الحضور</p></TooltipContent>
                </Tooltip>
                <Separator orientation="vertical" className="h-4 bg-muted-foreground/30" />
                <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4" />
                    {count !== null ? (
                        <span className="font-bold tabular-nums">{count}</span>
                    ) : (
                        <span className="w-3 h-3 block animate-pulse bg-muted-foreground/50 rounded-full"></span>
                    )}
                </div>
            </div>
        </div>
    );
}

export function EventsList({ events, onEdit }: EventsListProps) {
  const { toast } = useToast();
  const { firestore, user } = useFirebase();

  const handleCopyLink = (eventId: string) => {
    const url = `${window.location.origin}/invitation/${eventId}`;
    navigator.clipboard.writeText(url);
    toast({
      title: "تم نسخ الرابط",
      description: "يمكنك الآن مشاركة رابط الدعوة.",
    });
  };

  const handleDelete = (eventId: string) => {
    if (!firestore || !user) {
        toast({ variant: "destructive", title: "خطأ", description: "يجب أن تكون مسجلاً للدخول لحذف فعالية." });
        return;
    }
    deleteEvent(firestore, eventId);
    toast({ title: "تم حذف الفعالية بنجاح" });
  };

  if (events.length === 0) {
    return (
        <Card className="mt-4">
            <CardContent className="p-6 text-center text-muted-foreground">
                <h3 className="text-xl font-semibold mb-2">لا توجد فعاليات حالية</h3>
                <p>
                    قم بإنشاء فعالية جديدة من تبويب "إنشاء/تعديل فعالية" للبدء.
                </p>
            </CardContent>
        </Card>
    )
  }

  return (
    <TooltipProvider>
      <div className="space-y-6 mt-4">
        {events.map((event) => {
          const isOwner = user?.uid === event.ownerId;
          const invitationUrl = `${window.location.origin}/invitation/${event.id}`;
          return (
            <Card key={event.id} className="group transition-all duration-300 ease-in-out hover:shadow-xl overflow-hidden hover:border-primary/20 flex flex-col md:flex-row">
                <div className="w-full md:w-1/3 xl:w-1/4 relative">
                    <Image
                        src={event.imageUrl || 'https://d.top4top.io/p_36030qii11.jpg'}
                        alt={event.name}
                        width={400}
                        height={300}
                        className="object-cover w-full h-48 md:h-full"
                        data-ai-hint="event photo"
                    />
                </div>
                <div className="flex-1 flex flex-col">
                    <div className="p-4 flex-1">
                        <div className="flex justify-between items-start">
                            <CardTitle className="text-xl font-bold text-primary mb-2 text-right w-full">{event.name}</CardTitle>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4 text-right">{event.description}</p>
                        
                        <div className="flex flex-col sm:flex-row justify-end items-end sm:items-center gap-x-6 gap-y-4 text-sm text-muted-foreground mt-4">
                             <AttendeeCounter eventId={event.id} />
                            <div className="flex items-center gap-2">
                                <span>{format(new Date(event.date), "eeee, d MMMM yyyy, h:mm a", { locale: ar })}</span>
                                <Calendar className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex items-center gap-2">
                                <span>{event.location}</span>
                                <MapPin className="h-4 w-4 text-primary" />
                            </div>
                        </div>
                    </div>
                    <Separator />
                     <CardFooter className="p-3 bg-muted/50 flex items-center justify-between gap-2">
                       <div className="flex gap-1 shrink-0 border border-border rounded-md bg-background/50 p-0.5">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button variant="ghost" size="icon" onClick={() => onEdit(event)} disabled={!isOwner} aria-label="تعديل">
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>{isOwner ? "تعديل الفعالية" : "أنت لا تملك الصلاحية للتعديل"}</p></TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button asChild variant="ghost" size="icon" aria-label="الإحصائيات">
                                            <Link href={`/dashboard/analytics/${event.id}`}><BarChart2 className="h-4 w-4" /></Link>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent><p>عرض الإحصائيات</p></TooltipContent>
                                </Tooltip>
                                <AlertDialog>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" disabled={!isOwner} aria-label="حذف" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </AlertDialogTrigger>
                                        </TooltipTrigger>
                                        <TooltipContent><p>{isOwner ? "حذف الفعالية" : "أنت لا تملك الصلاحية للحذف"}</p></TooltipContent>
                                    </Tooltip>
                                    <AlertDialogContent>
                                        <AlertDialogHeader className="text-right">
                                            <AlertDialogTitle>هل أنت متأكد تماماً؟</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف الفعالية وجميع بيانات الحضور المرتبطة بها بشكل دائم.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter className="justify-start">
                                            <AlertDialogAction onClick={() => handleDelete(event.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">نعم، قم بالحذف</AlertDialogAction>
                                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                                <Button asChild variant="ghost" size="icon" aria-label="عرض الدعوة">
                                    <Link href={invitationUrl} target="_blank">
                                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                    </Link>
                                </Button>
                            </div>
                       <div className="flex-1 flex items-center gap-2" dir="ltr">
                         <Input readOnly defaultValue={invitationUrl} className="h-8 text-sm bg-background"/>
                         <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleCopyLink(event.id)}>
                            <Copy className="h-4 w-4" />
                         </Button>
                       </div>
                    </CardFooter>
                </div>
            </Card>
          )
        })}
      </div>
    </TooltipProvider>
  );
}

    