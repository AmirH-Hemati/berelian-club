"use client";
import { Button, Spinner, Dialog, DialogTrigger } from "@repo/ui";
import { useUser, LoginForm, LoginOtpProvider } from "@repo/auth";
import Link from "next/link";

export default function LoginHeroButton() {
  const { user, isLoading } = useUser();

  return (
    <>
      {isLoading ? (
        <Spinner />
      ) : user ? (
        <Button
          asChild
          size="lg"
          className="gap-2 px-8 shadow-lg shadow-primary/20 h-10"
        >
          <Link href="/account">ورود به پنل اختصاصی</Link>
        </Button>
      ) : (
        <LoginOtpProvider>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="h-10">ورود به پنل اختصاصی</Button>
            </DialogTrigger>
            <LoginForm />
          </Dialog>
        </LoginOtpProvider>
      )}
    </>
  );
}
