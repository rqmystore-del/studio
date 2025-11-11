"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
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
import { BarChart2, Copy, MoreVertical, Pencil, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";
import type { Event } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { useFirebase } from "@/firebase";
import { deleteEvent } from "@/hooks/use-event-store";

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
    <Card className="mt-4">
        <CardHeader>
            <CardTitle className="text-right">قائمة الفعاليات</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="border rounded-lg">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="text-right">الموقع</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-center">إجراءات</TableHead>
                    <TableHead className="text-right">اسم الفعالية</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {events.map((event) => (
                    <TableRow key={event.id}>
                        <TableCell className="text-right text-muted-foreground">{event.location}</TableCell>
                        <TableCell className="text-right text-muted-foreground">
                        {format(new Date(event.date), "PPP")}
                        </TableCell>
                        <TableCell className="text-center">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">فتح القائمة</span>
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(event)} disabled={!user || user.uid !== event.ownerId}>
                                <Pencil className="ml-2 h-4 w-4" />
                                <span>تعديل</span>
                            </DropdownMenuItem>
                             <Link href={`/invitation/${event.id}`} target="_blank" rel="noopener noreferrer">
                                <DropdownMenuItem>
                                    <Eye className="ml-2 h-4 w-4" />
                                    <span>عرض الدعوة</span>
                                </DropdownMenuItem>
                            </Link>
                            <DropdownMenuItem onClick={() => handleCopyLink(event.id)}>
                                <Copy className="ml-2 h-4 w-4" />
                                <span>نسخ رابط الدعوة</span>
                            </DropdownMenuItem>
                            <Link href={`/dashboard/analytics/${event.id}`} passHref>
                                <DropdownMenuItem>
                                    <BarChart2 className="ml-2 h-4 w-4" />
                                    <span>عرض الإحصائيات</span>
                                </DropdownMenuItem>
                            </Link>
                            <DropdownMenuSeparator />
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem 
                                        onSelect={(e) => e.preventDefault()} 
                                        className="text-destructive focus:text-destructive"
                                        disabled={!user || user.uid !== event.ownerId}
                                    >
                                        <Trash2 className="ml-2 h-4 w-4" />
                                        <span>حذف</span>
                                    </DropdownMenuItem>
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
                            </DropdownMenuContent>
                        </DropdownMenu>
                        </TableCell>
                        <TableCell className="text-right font-medium">{event.name}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </div>
      </CardContent>
    </Card>
  );
}
