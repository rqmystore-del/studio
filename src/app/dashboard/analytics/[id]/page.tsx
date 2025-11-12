
"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { useEvent } from "@/hooks/use-event-store";
import type { Event } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Users,
  UserCheck,
  UserX,
  FileDown,
  ArrowRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { Terminal } from "lucide-react";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { useFirebase } from "@/firebase";
import { Rsvp } from "@/lib/types";
import { Separator } from "@/components/ui/separator";
import * as XLSX from 'xlsx';


export default function AnalyticsPage() {
  const params = useParams();
  const eventId = params.id as string;
  const { event, isLoading, error } = useEvent(eventId);
  const { user } = useFirebase();

  const isOwner = useMemo(() => {
    return user && event && event.ownerId === user.uid;
  }, [user, event]);


  const stats = useMemo(() => {
    if (!event || !event.rsvps) return { attending: 0, declined: 0, total: 0 };
    const attending = event.rsvps.filter(
      (r: Rsvp) => r.status === "ATTENDING"
    ).length;
    const declined = event.rsvps.filter(
      (r: Rsvp) => r.status === "DECLINED"
    ).length;
    return { attending, declined, total: event.rsvps.length };
  }, [event]);

  const attendees = useMemo(() => {
    if (!event || !event.rsvps) return [];
    return event.rsvps.filter((r: Rsvp) => r.status === "ATTENDING");
  }, [event]);

  const decliners = useMemo(() => {
    if (!event || !event.rsvps) return [];
    return event.rsvps.filter((r: Rsvp) => r.status === "DECLINED");
  }, [event]);

  const handleExport = () => {
    if (!event || !attendees) return;

    // Prepare data for worksheet
    const exportData = attendees.map(attendee => ({
      'الاسم الكامل': attendee.name,
      'رقم الجوال': attendee.mobile || '-',
    }));
  
    // Create a new worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
  
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendees');
  
    // Generate XLSX file and trigger download
    XLSX.writeFile(workbook, `attendees_${event.id}.xlsx`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/2" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }
  
  if (error) {
    return (
     <Alert variant="destructive">
       <Terminal className="h-4 w-4" />
       <AlertTitle>حدث خطأ</AlertTitle>
       <AlertDescription>
         لم نتمكن من تحميل بيانات الفعالية. يرجى المحاولة مرة أخرى لاحقاً.
       </AlertDescription>
     </Alert>
    )
 }

 if (!event) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">لم يتم العثور على الفعالية</h1>
        <p className="text-muted-foreground">
          قد يكون قد تم حذف الفعالية أو أن الرابط غير صحيح.
        </p>
        <Button asChild className="mt-4">
            <Link href="/dashboard">
                <ArrowRight className="ml-2 h-4 w-4" />
                العودة للوحة التحكم
            </Link>
        </Button>
      </div>
    );
  }

  if (!isOwner) {
     return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">غير مصرح لك بالوصول</h1>
        <p className="text-muted-foreground">
          أنت لا تملك الصلاحية لعرض إحصائيات هذه الفعالية.
        </p>
        <Button asChild className="mt-4">
            <Link href="/dashboard">
                <ArrowRight className="ml-2 h-4 w-4" />
                العودة للوحة التحكم
            </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">
            إحصائيات الفعالية
          </h1>
          <p className="text-muted-foreground text-lg">{event.name}</p>
        </div>
        <Button asChild>
          <Link href="/dashboard">
            <ArrowRight className="ml-2 h-4 w-4" />
            العودة للوحة التحكم
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الموافقون على الحضور</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.attending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">المعتذرون عن الحضور</CardTitle>
            <UserX className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.declined}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الردود</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
      </div>
      
      <div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>قائمة المدعوين</CardTitle>
              <CardDescription>
                قائمة بجميع من ردوا على الدعوة (حضور ومعتذرون).
              </CardDescription>
            </div>
            <Button onClick={handleExport} disabled={!attendees || attendees.length === 0}>
              <FileDown className="ml-2 h-4 w-4" />
              تصدير إلى Excel
            </Button>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  {attendees && attendees.length > 0 && (
                     <TableRow>
                          <TableCell colSpan={2} className="p-0 bg-green-50 dark:bg-green-900/20">
                             <div className="flex items-center my-2">
                              <Separator className="flex-1"/>
                               <h3 className="px-4 text-sm font-semibold text-green-600 dark:text-green-400">قائمة المؤكد حضورهم</h3>
                              <Separator className="flex-1"/>
                             </div>
                          </TableCell>
                      </TableRow>
                  )}
                  <TableRow>
                    <TableHead className="text-right bg-muted/50">الاسم الكامل</TableHead>
                    <TableHead className="text-right bg-muted/50">رقم الجوال</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendees && attendees.length > 0 ? (
                      attendees.map((attendee) => (
                        <TableRow key={attendee.id}>
                          <TableCell className="font-medium py-2">{attendee.name}</TableCell>
                          <TableCell className="py-2" dir="ltr">{attendee.mobile || '-'}</TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="h-24 text-center">
                        لا يوجد حضور مسجل بعد.
                      </TableCell>
                    </TableRow>
                  )}
                  {(decliners && decliners.length > 0) && (
                     <>
                        <TableRow>
                            <TableCell colSpan={2} className="p-0 bg-red-50 dark:bg-red-900/20">
                               <div className="flex items-center my-2">
                                <Separator className="flex-1"/>
                                 <h3 className="px-4 text-sm font-semibold text-destructive">قائمة المعتذرين</h3>
                                <Separator className="flex-1"/>
                               </div>
                            </TableCell>
                        </TableRow>
                        {decliners.map((decliner) => (
                          <TableRow key={decliner.id}>
                            <TableCell className="font-medium py-2">{decliner.name}</TableCell>
                            <TableCell className="py-2" dir="ltr">{decliner.mobile || '-'}</TableCell>
                          </TableRow>
                        ))}
                     </>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  );
}
