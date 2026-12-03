import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-chalk px-4 py-12">
      <Link
        href="/"
        className="mb-6 flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#5C1FD0]"
      >
        <Image
          alt="Buildemics"
          className="rounded-lg"
          height={32}
          src="/buildemics-icon.jpg"
          width={32}
        />
        <span>buildemics</span>
        <span className="rounded-full bg-[#F4F2FF] px-2.5 py-0.5 text-xs font-medium text-[#5C1FD0]">
          Directory
        </span>
      </Link>
      <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white" />}>
        <SignUp />
      </Suspense>
    </div>
  );
}
