import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <Logo />
          </div>
          <CardTitle className="text-3xl font-headline">
            منصة دعوات الفعاليات الجامعية
          </CardTitle>
          <CardDescription className="text-lg">
            أهلاً بكم في منصة إدارة فعاليات جامعة الملك عبد العزيز
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">
            هذه نسخة تجريبية مصممة لعرض الميزات الأساسية للنظام. يمكنك الدخول
            كـ "مسؤول تجريبي" للوصول إلى لوحة التحكم واستكشاف وظائف إنشاء
            الفعاليات وتتبع الحضور.
          </p>
        </CardContent>
        <CardFooter>
          <Button asChild className="w-full text-lg" size="lg">
            <Link href="/dashboard">
              الدخول كمسؤول تجريبي
              <ArrowLeft className="mr-2 h-5 w-5" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
