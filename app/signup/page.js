'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function SignupPage() {
  const handleSubmit = (e) => {
    e.preventDefault();
    toast.info('Customer signup via Supabase will be enabled once Supabase keys are added.');
  };
  return (
    <div className="container py-14 max-w-md">
      <Card className="border-maroon/20">
        <CardHeader>
          <CardTitle className="font-display text-maroon text-2xl text-center">Create your account</CardTitle>
          <p className="text-sm text-muted-foreground text-center">Join the Swathi family for exclusive offers.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>Full Name</Label><Input required /></div>
            <div><Label>Email</Label><Input type="email" required /></div>
            <div><Label>Phone</Label><Input type="tel" required /></div>
            <div><Label>Password</Label><Input type="password" required /></div>
            <Button type="submit" className="w-full bg-maroon hover:bg-maroon/90 text-primary-foreground">Create Account</Button>
          </form>
          <p className="text-sm text-center mt-4 text-muted-foreground">Already a member? <Link href="/login" className="text-maroon font-medium hover:underline">Sign in</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}
