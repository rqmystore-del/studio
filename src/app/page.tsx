import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
      <div className="flex items-center gap-4 mb-6">
        <Logo className="h-20 w-20 text-primary" />
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-headline">
            منصة الفعاليات
          </h1>
          <p className="text-xl text-muted-foreground">عمادة شؤون الطلاب - جامعة الملك عبدالعزيز</p>
        </div>
      </div>
      <p className="max-w-2xl mb-8 text-lg text-foreground/80">
        مرحباً بكم في المنصة الموحدة لإدارة وإنشاء دعوات الفعاليات في جامعة الملك عبد العزيز.
        يمكنك الدخول كـ "مسؤول تجريبي" للوصول إلى لوحة التحكم واستكشاف الميزات.
      </p>
      <Button asChild className="text-lg" size="lg">
        <Link href="/login">
          الدخول إلى لوحة التحكم
          <ArrowLeft className="mr-2 h-5 w-5" />
        </Link>
      </Button>
    </main>
  );
}
