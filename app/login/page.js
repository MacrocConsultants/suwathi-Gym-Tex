'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { toast } from 'sonner';

export default function LoginPage() {
  const [busy, setBusy] = useState(false);
  const handleSubmit = (e) => {
    e.preventDefault();
    toast.info('Customer auth via Supabase will be enabled once Supabase keys are added.');
  };
  return (
    <div className="container py-14 max-w-md">
      <Card className="border-maroon/20">
        <CardHeader>
          <CardTitle className="font-display text-maroon text-2xl text-center">Welcome back</CardTitle>
          <p className="text-sm text-muted-foreground text-center">Sign in to your Swathi Gudiyattam Textiles account.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div><Label>Email</Label><Input type="email" required /></div>
            <div><Label>Password</Label><Input type="password" required /></div>
            <Button type="submit" disabled={busy} className="w-full bg-maroon hover:bg-maroon/90 text-primary-foreground">Sign In</Button>
          </form>
          <p className="text-sm text-center mt-4 text-muted-foreground">Don't have an account? <Link href="/signup" className="text-maroon font-medium hover:underline">Sign up</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}
