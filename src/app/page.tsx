import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
      <div className="flex items-center gap-4 mb-6">
        <Image src="https://h.top4top.io/p_3602zn85t1.png" alt="University Logo" width={80} height={80} className="h-20 w-20" />
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight font-headline">
            منصة الفعاليات
          </h1>
          <p className="text-xl text-muted-foreground">عمادة شؤون الطلاب - جامعة الملك عبدالعزيز</p>
        </div>
      </div>
      <p className="max-w-2xl mb-8 text-lg text-foreground/80">
        المنصة الموحدة لإنشاء وارسال الدعوات لحضور فعاليات العمادة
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
