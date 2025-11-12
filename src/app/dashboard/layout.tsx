
'use client';
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/firebase";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { auth } = useFirebase();
  const router = useRouter();

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/');
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-24 items-center justify-between gap-4 border-b border-primary/20 bg-primary text-primary-foreground px-4 md:px-6 shadow-md z-10">
        <Link
          href="/dashboard"
          className="flex items-center gap-4 text-lg font-semibold md:text-base"
        >
          <Logo className="h-16 w-16" />
          <span className="font-headline text-xl">
            لوحة تحكم الفعاليات
          </span>
        </Link>
        <Button variant="outline" size="sm" onClick={handleLogout} className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
            <LogOut className="ml-2 h-4 w-4" />
            تسجيل الخروج
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 bg-muted/20">
        <div className="w-full lg:w-[70%] mx-auto">
          {children}
        </div>
      </main>
       <footer className="bg-primary text-primary-foreground mt-auto py-4 px-4 md:px-6">
        <div className="container mx-auto text-center text-sm">
          <p>جميع الحقوق محفوظة © 2025 | قسم تطوير النظم والأعمال الإلكترونية | عمادة شؤون الطلاب</p>
        </div>
      </footer>
    </div>
  );
}
