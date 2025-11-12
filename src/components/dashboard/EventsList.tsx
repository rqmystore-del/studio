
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
import { BarChart2, Calendar, Copy, ExternalLink, Link as LinkIcon, MapPin, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Input } from "../ui/input";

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
          const invitationUrl = `${window.location.origin}/invitation/${event.id}`;
          return (
            <Card key={event.id} className="group transition-all duration-300 ease-in-out hover:shadow-xl overflow-hidden hover:border-primary/20">
                <div className="p-4 relative">
                  <div className="absolute top-4 left-4 flex gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Button variant="outline" size="icon" onClick={() => onEdit(event)} disabled={!isOwner} aria-label="تعديل">
                              <Pencil className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{isOwner ? "تعديل الفعالية" : "أنت لا تملك الصلاحية للتعديل"}</p>
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                           <Button asChild variant="outline" size="icon" aria-label="الإحصائيات">
                              <Link href={`/dashboard/analytics/${event.id}`}>
                                  <BarChart2 className="h-4 w-4" />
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
                                      <Button variant="destructive" size="icon" disabled={!isOwner} aria-label="حذف">
                                      <Trash2 className="h-4 w-4" />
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
                  <div className="text-right">
                    <CardTitle className="text-xl font-bold text-primary mb-2">{event.name}</CardTitle>
                    <CardDescription className="text-muted-foreground mb-4">{event.description}</CardDescription>
                     <div className="flex justify-end items-center gap-x-6 text-sm text-muted-foreground mt-4">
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
                </div>
                <Separator />
                <CardFooter className="p-3 bg-muted/50 flex items-center justify-between gap-2">
                   <div className="flex items-center gap-2">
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
            </Card>
          )
        })}
      </div>
    </TooltipProvider>
  );
}

