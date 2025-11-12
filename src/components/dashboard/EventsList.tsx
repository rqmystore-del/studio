
"use client";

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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFirebase } from "@/firebase";
import { deleteEvent } from "@/hooks/use-event-store";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/lib/types";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { BarChart2, Calendar, Copy, ExternalLink, MapPin, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

type EventsListProps = {
  events: Event[];
  onEdit: (event: Event) => void;
};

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
      <div className="space-y-4 mt-4">
        {events.map((event) => {
          const isOwner = user?.uid === event.ownerId;
          return (
          <Card key={event.id} className="transition-shadow hover:shadow-lg">
            <div className="flex flex-col md:flex-row items-center justify-between p-4 gap-4">
                {/* Event Info */}
                <div className="flex-1 text-right">
                    <CardTitle className="text-xl font-bold text-primary mb-1">{event.name}</CardTitle>
                    <CardDescription className="text-sm">{event.description}</CardDescription>
                </div>

                <Separator orientation="vertical" className="hidden md:block h-16 mx-4"/>

                {/* Event Details */}
                <div className="flex flex-row md:flex-col gap-4 text-sm text-muted-foreground text-right">
                     <div className="flex items-center justify-end">
                        <span>{format(new Date(event.date), "eeee, d MMMM yyyy", { locale: ar })}</span>
                        <Calendar className="mr-2 h-4 w-4 text-primary" />
                    </div>
                    <div className="flex items-center justify-end">
                        <span>{event.location}</span>
                        <MapPin className="mr-2 h-4 w-4 text-primary" />
                    </div>
                </div>

                <Separator orientation="vertical" className="hidden md:block h-16 mx-4"/>

                {/* Actions */}
                <div className="flex items-center justify-center gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => onEdit(event)} disabled={!isOwner} aria-label="تعديل">
                                <Pencil className="h-5 w-5 text-blue-500" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{isOwner ? "تعديل الفعالية" : "أنت لا تملك الصلاحية للتعديل"}</p>
                        </TooltipContent>
                    </Tooltip>
                     <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild variant="ghost" size="icon" aria-label="عرض الدعوة">
                                <Link href={`/invitation/${event.id}`} target="_blank">
                                    <ExternalLink className="h-5 w-5 text-purple-500" />
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>عرض الدعوة</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild variant="ghost" size="icon" aria-label="الإحصائيات">
                                <Link href={`/dashboard/analytics/${event.id}`}>
                                    <BarChart2 className="h-5 w-5 text-green-500" />
                                </Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>عرض الإحصائيات</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleCopyLink(event.id)} aria-label="نسخ الرابط">
                                <Copy className="h-5 w-5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>نسخ رابط الدعوة</p>
                        </TooltipContent>
                    </Tooltip>
                    <AlertDialog>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" disabled={!isOwner} aria-label="حذف">
                                    <Trash2 className="h-5 w-5 text-destructive" />
                                    </Button>
                                </AlertDialogTrigger>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{isOwner ? "حذف الفعالية" : "أنت لا تملك الصلاحية للحذف"}</p>
                            </TooltipContent>
                        </Tooltip>
                        <AlertDialogContent>
                            <AlertDialogHeader className="text-right">
                            <AlertDialogTitle>هل أنت متأكد تماماً؟</AlertDialogTitle>
                            <AlertDialogDescription>
                                هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف الفعالية وجميع بيانات الحضور المرتبطة بها بشكل دائم.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="justify-start">
                            <AlertDialogAction onClick={() => handleDelete(event.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                نعم، قم بالحذف
                            </AlertDialogAction>
                            <AlertDialogCancel>إلغاء</AlertDialogCancel>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
          </Card>
        )})}
      </div>
    </TooltipProvider>
  );
}
