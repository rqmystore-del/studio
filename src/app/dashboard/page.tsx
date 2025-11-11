"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateEventForm } from "@/components/dashboard/CreateEventForm";
import { EventsList } from "@/components/dashboard/EventsList";
import { useEvents } from "@/hooks/use-event-store";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event } from "@/lib/types";
import { useFirebase } from "@/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { initiateAnonymousSignIn } from "@/firebase/non-blocking-login";

export default function DashboardPage() {
  const { user, auth, isUserLoading } = useFirebase();
  const { events, isLoading: areEventsLoading, error } = useEvents(user?.uid);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState("events");

  useEffect(() => {
    // For demo purposes, sign in user anonymously if not already signed in.
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);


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

  if (areEventsLoading || isUserLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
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
