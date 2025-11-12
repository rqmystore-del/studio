"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Textarea } from "@/components/ui/textarea";
import { addEvent, updateEvent } from "@/hooks/use-event-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import type { Event } from "@/lib/types";
import { useEffect } from "react";
import { useFirebase } from "@/firebase";

const formSchema = z.object({
  name: z.string().min(3, { message: "اسم الفعالية يجب أن يكون 3 أحرف على الأقل." }),
  description: z.string().min(10, { message: "الوصف يجب أن يكون 10 أحرف على الأقل." }),
  date: z.date({ required_error: "تاريخ الفعالية مطلوب." }),
  location: z.string().min(3, { message: "الموقع يجب أن يكون 3 أحرف على الأقل." }),
  googleMapsLink: z.string().url({ message: "الرجاء إدخال رابط صحيح لخرائط جوجل." }).optional().or(z.literal('')),
  imageUrl: z.string().url({ message: "الرجاء إدخال رابط صورة صحيح." }).optional().or(z.literal('')),
});

type CreateEventFormProps = {
  onFormSubmit: () => void;
  onCancel: () => void;
  eventToEdit: Event | null;
};

export function CreateEventForm({ onFormSubmit, onCancel, eventToEdit }: CreateEventFormProps) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      location: "",
      googleMapsLink: "",
      imageUrl: "",
    },
  });

  useEffect(() => {
    if (eventToEdit) {
      form.reset({
        name: eventToEdit.name,
        description: eventToEdit.description,
        date: new Date(eventToEdit.date),
        location: eventToEdit.location,
        googleMapsLink: eventToEdit.googleMapsLink || "",
        imageUrl: eventToEdit.imageUrl || "",
      });
    } else {
      form.reset({ name: "", description: "", location: "", date: undefined, googleMapsLink: "", imageUrl: "" });
    }
  }, [eventToEdit, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!firestore || !user) {
        toast({ variant: "destructive", title: "خطأ", description: "يجب أن تكون مسجلاً للدخول لتنفيذ هذا الإجراء." });
        return;
    }

    if (eventToEdit) {
      updateEvent(firestore, eventToEdit.id, values);
      toast({ title: "تم تحديث الفعالية", description: `تم تحديث "${values.name}" بنجاح.` });
    } else {
      addEvent(firestore, user.uid, values);
      toast({ title: "تم إنشاء الفعالية", description: `تم إنشاء "${values.name}" بنجاح.` });
    }
    form.reset();
    onFormSubmit();
  };

  return (
    <Card>
      <CardHeader className="text-right">
        <CardTitle>{eventToEdit ? 'تعديل فعالية' : 'إنشاء فعالية جديدة'}</CardTitle>
        <CardDescription>
          {eventToEdit ? 'قم بتحديث تفاصيل الفعالية أدناه.' : 'أدخل تفاصيل الفعالية لإنشاء دعوة جديدة.'}
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="text-right">
                  <FormLabel>اسم الفعالية</FormLabel>
                  <FormControl>
                    <Input className="text-right" placeholder="مثال: أسبوع الإرشاد الأكاديمي" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="text-right">
                  <FormLabel>وصف الفعالية</FormLabel>
                  <FormControl>
                    <Textarea className="text-right" placeholder="صف الفعالية والغرض منها..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col text-right">
                    <FormLabel>تاريخ ووقت الفعالية</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-between text-right font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>اختر تاريخ</span>
                            )}
                            <CalendarIcon className="mr-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) => date < new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem className="text-right">
                    <FormLabel>الموقع</FormLabel>
                    <FormControl>
                      <Input className="text-right" placeholder="مثال: مبنى 29، القاعة الرئيسية" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormField
              control={form.control}
              name="googleMapsLink"
              render={({ field }) => (
                <FormItem className="text-right">
                  <FormLabel>رابط الموقع على خرائط جوجل (اختياري)</FormLabel>
                  <FormControl>
                    <Input className="text-right" dir="ltr" placeholder="https://maps.app.goo.gl/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem className="text-right">
                  <FormLabel>رابط صورة الفعالية (اختياري)</FormLabel>
                  <FormControl>
                    <Input className="text-right" dir="ltr" placeholder="https://example.com/image.png" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex justify-start gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              إلغاء
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              {eventToEdit ? 'حفظ التعديلات' : 'إنشاء الفعالية'}
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
