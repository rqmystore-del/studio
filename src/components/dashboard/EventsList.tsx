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
        {events.map((event) => (
          <Card key={event.id} className="overflow-hidden">
            <div className="flex">
              {/* Event Info Section */}
              <div className="flex-grow p-6">
                <h3 className="text-xl font-bold mb-2 text-primary">{event.name}</h3>
                <p className="text-sm text-muted-foreground mb-4 h-10 overflow-hidden">
                  {event.description}
                </p>
                <div className="flex flex-col sm:flex-row gap-x-6 gap-y-2 text-sm text-foreground">
                  <div className="flex items-center">
                    <Calendar className="ml-2 h-4 w-4 text-muted-foreground" />
                    <span>{format(new Date(event.date), "eeee, d MMMM yyyy", { locale: ar })}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="ml-2 h-4 w-4 text-muted-foreground" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>

              <Separator orientation="vertical" className="h-auto" />

              {/* Actions Section */}
              <div className="bg-muted/30 p-4 flex flex-col justify-center items-center gap-2 w-48">
                <h4 className="text-sm font-semibold mb-2 text-muted-foreground">الإجراءات</h4>
                
                <Button variant="ghost" className="w-full justify-start" onClick={() => onEdit(event)} disabled={!user || user.uid !== event.ownerId}>
                    <Pencil className="ml-2 h-4 w-4 text-blue-500" />
                    <span>تعديل</span>
                </Button>

                <Button asChild variant="ghost" className="w-full justify-start">
                    <Link href={`/dashboard/analytics/${event.id}`}>
                        <BarChart2 className="ml-2 h-4 w-4 text-green-500" />
                        <span>الإحصائيات</span>
                    </Link>
                </Button>

                <Button variant="ghost" className="w-full justify-start" onClick={() => handleCopyLink(event.id)}>
                    <Copy className="ml-2 h-4 w-4" />
                    <span>نسخ الرابط</span>
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive" disabled={!user || user.uid !== event.ownerId}>
                      <Trash2 className="ml-2 h-4 w-4" />
                      <span>حذف</span>
                    </Button>
                  </AlertDialogTrigger>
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

              </div>
            </div>
          </Card>
        ))}
      </div>
    </TooltipProvider>
  );
}
