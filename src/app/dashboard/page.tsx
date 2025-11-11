"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateEventForm } from "@/components/dashboard/CreateEventForm";
import { EventsList } from "@/components/dashboard/EventsList";
import { useEvents } from "@/hooks/use-event-store";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event } from "@/lib/types";
import { useFirebase } from "@/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function DashboardPage() {
  const { user, isUserLoading } = useFirebase();
  const router = useRouter();
  const { events, isLoading: areEventsLoading, error } = useEvents(user?.uid);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState("events");

  useEffect(() => {
    // If user is not loading and is not logged in, redirect to login page.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    setActiveTab("create");
  };

  const handleFormSubmit = () => {
    setEditingEvent(null);
    setActiveTab("events");
  };

  const handleCancelEdit = () => {
    setEditingEvent(null);
    setActiveTab("events");
  }
  
  // Show skeleton loader while checking for user or loading events
  if (isUserLoading || areEventsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
           <Skeleton className="h-10 w-48" />
        </div>
        <div className="w-full flex justify-end">
            <Skeleton className="h-10 w-full md:w-[400px]" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  // Once loading is complete, if there's still no user, show nothing (or a message)
  // as the redirect will be happening.
  if (!user) {
    return (
      <div className="flex justify-center items-center h-64">
        <p>جاري إعادة توجيهك لتسجيل الدخول...</p>
      </div>
    );
  }

  if (error) {
     return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>حدث خطأ</AlertTitle>
        <AlertDescription>
          لم نتمكن من تحميل الفعاليات. يرجى المحاولة مرة أخرى لاحقاً.
        </AlertDescription>
      </Alert>
     )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight font-headline text-right">لوحة التحكم</h1>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="w-full flex justify-end">
          <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
            <TabsTrigger value="events">الفعاليات الحالية</TabsTrigger>
            <TabsTrigger value="create">إنشاء/تعديل فعالية</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="events">
          <EventsList events={events} onEdit={handleEdit} />
        </TabsContent>
        <TabsContent value="create">
          <CreateEventForm
            onFormSubmit={handleFormSubmit}
            onCancel={handleCancelEdit}
            eventToEdit={editingEvent}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
