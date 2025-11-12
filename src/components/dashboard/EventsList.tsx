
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
import { Card, CardContent } from "@/components/ui/card";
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
            <Card key={event.id} className="group transition-all duration-300 ease-in-out hover:shadow-xl overflow-hidden">
                <div className="flex">
                    {/* Date Block */}
                    <div className="flex flex-col items-center justify-center bg-primary text-primary-foreground p-4 w-24">
                        <span className="text-3xl font-bold tracking-tight">{format(new Date(event.date), "dd")}</span>
                        <span className="text-sm uppercase">{format(new Date(event.date), "MMM", { locale: ar })}</span>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 p-4 text-right">
                        <h3 className="text-xl font-bold text-primary mb-2">{event.name}</h3>
                        <p className="text-sm text-muted-foreground mb-4 h-10 overflow-hidden">{event.description}</p>
                        <div className="flex items-center justify-end gap-x-4 text-sm text-muted-foreground">
                             <div className="flex items-center gap-1">
                                <span>{format(new Date(event.date), "eeee, h:mm a", { locale: ar })}</span>
                                <Calendar className="h-4 w-4" />
                            </div>
                            <div className="flex items-center gap-1">
                                <span>{event.location}</span>
                                <MapPin className="h-4 w-4" />
                            </div>
                        </div>
                    </div>
                    
                    <Separator orientation="vertical" />
                    
                    {/* Actions */}
                    <div className="flex flex-col justify-center items-center p-2 bg-muted/30 space-y-1 transition-all duration-300">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => onEdit(event)} disabled={!isOwner} aria-label="تعديل">
                                    <Pencil className="h-5 w-5 text-blue-500" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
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
                            <TooltipContent side="left">
                                <p>عرض الدعوة</p>
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => handleCopyLink(event.id)} aria-label="نسخ الرابط">
                                    <Copy className="h-5 w-5" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="left">
                                <p>نسخ رابط الدعوة</p>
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
                            <TooltipContent side="left">
                                <p>عرض الإحصائيات</p>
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
                                <TooltipContent side="left">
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
          )
        })}
      </div>
    </TooltipProvider>
  );
}
