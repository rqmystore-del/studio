
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirebase } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { auth } = useFirebase();
  const { toast } = useToast();

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: 'تم تسجيل الدخول بنجاح',
        description: 'جاري إعادة توجيهك إلى لوحة التحكم.',
      });
      router.push('/dashboard');
    } catch (error: any) {
      // If the credential is invalid, it could be because the user doesn't exist.
      // For this specific admin user, we can create it on the fly.
      if (error.code === 'auth/invalid-credential' && email === 'admin@example.com') {
        try {
          await createUserWithEmailAndPassword(auth, email, password);
           toast({
            title: 'تم إنشاء حساب المدير وتسجيل الدخول بنجاح',
            description: 'جاري إعادة توجيهك إلى لوحة التحكم.',
          });
          router.push('/dashboard');
        } catch (creationError: any) {
           toast({
            variant: 'destructive',
            title: 'خطأ في إنشاء الحساب',
            description: 'لم نتمكن من إنشاء حساب المدير. قد تكون كلمة المرور ضعيفة.',
          });
        }
      } else {
         let errorMessage = 'فشل تسجيل الدخول. يرجى التحقق من بريدك الإلكتروني وكلمة المرور.';
        if (error.code === 'auth/invalid-credential') {
          errorMessage = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage = 'صيغة البريد الإلكتروني غير صحيحة.';
        }
        
        toast({
          variant: 'destructive',
          title: 'خطأ في تسجيل الدخول',
          description: errorMessage,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <Image src="https://h.top4top.io/p_3602zn85t1.png" alt="University Logo" width={128} height={128} className="h-32 w-32" />
            </div>
            <CardTitle className="text-3xl font-bold font-headline text-primary">منصة الفعاليات</CardTitle>
            <CardTitle className="text-2xl font-headline mt-4">تسجيل الدخول</CardTitle>
            <CardDescription>
                أدخل بريدك الإلكتروني وكلمة المرور للوصول للوحة التحكم.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-right">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input
              id="email"
              type="email"
              placeholder="admin@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              dir="ltr"
            />
          </div>
          <div className="space-y-2 text-right">
            <Label htmlFor="password">كلمة المرور</Label>
            <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} disabled={isLoading}>
            {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            تسجيل الدخول
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
