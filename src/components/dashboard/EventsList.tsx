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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFirebase } from "@/firebase";
import { deleteEvent } from "@/hooks/use-event-store";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/lib/types";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { BarChart2, Calendar, Copy, Eye, MapPin, Pencil, Trash2 } from "lucide-react";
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
            <CardHeader>
                <CardTitle className="text-right">لا توجد فعاليات حالية</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground text-right">
                    قم بإنشاء فعالية جديدة من تبويب "إنشاء/تعديل فعالية" للبدء.
                </p>
            </CardContent>
        </Card>
    )
  }

  return (
    <TooltipProvider>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-4">
        {events.map((event) => (
          <Card key={event.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-right leading-tight">{event.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow space-y-3">
              <div className="flex items-center text-sm text-muted-foreground">
                <Calendar className="ml-2 h-4 w-4" />
                <span>{format(new Date(event.date), "d MMMM yyyy", { locale: ar })}</span>
              </div>
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="ml-2 h-4 w-4" />
                <span>{event.location}</span>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-2 flex justify-around">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => onEdit(event)} disabled={!user || user.uid !== event.ownerId}>
                    <Pencil className="h-5 w-5 text-blue-500" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>تعديل</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button asChild variant="ghost" size="icon">
                    <Link href={`/invitation/${event.id}`} target="_blank" rel="noopener noreferrer">
                      <Eye className="h-5 w-5 text-gray-500" />
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>عرض الدعوة</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => handleCopyLink(event.id)}>
                    <Copy className="h-5 w-5 text-gray-500" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>نسخ الرابط</p>
                </TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                    <Button asChild variant="ghost" size="icon">
                        <Link href={`/dashboard/analytics/${event.id}`}>
                            <BarChart2 className="h-5 w-5 text-green-500" />
                        </Link>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>عرض الإحصائيات</p>
                </TooltipContent>
              </Tooltip>

              <AlertDialog>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={!user || user.uid !== event.ownerId}>
                        <Trash2 className="h-5 w-5 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>حذف</p>
                  </TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>هل أنت متأكد تماماً؟</AlertDialogTitle>
                    <AlertDialogDescription>
                      هذا الإجراء لا يمكن التراجع عنه. سيؤدي هذا إلى حذف الفعالية وجميع بيانات الحضور المرتبطة بها بشكل دائم.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>إلغاء</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(event.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      نعم، قم بالحذف
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

            </CardFooter>
          </Card>
        ))}
      </div>
    </TooltipProvider>
  );
}
