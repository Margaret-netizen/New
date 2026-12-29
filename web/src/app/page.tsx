"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Shield, Video, MessageSquare, CheckCircle, Briefcase, X } from "lucide-react";
import { NkomoLogo } from "@/components/NkomoLogo";
import { Button } from "@/components/Button";
import { useApp } from "@/lib/store";

const FEATURES = [
  { icon: Video, label: "Video & Audio" },
  { icon: MessageSquare, label: "Private Chat" },
  { icon: CheckCircle, label: "Verified Counselors" },
];

export default function WelcomePage() {
  const router = useRouter();
  const { user, signInAsClient, signInAsCounselor } = useApp();
  const [showSignIn, setShowSignIn] = useState(false);
  const [clientName, setClientName] = useState("Adeola Osei");
  const [clientEmail, setClientEmail] = useState("adeola.osei@example.com");

  useEffect(() => {
    if (user?.role === "counselor") router.replace("/counselor");
    else if (user?.role === "client") router.replace("/dashboard");
  }, [user, router]);

  const handleSignInAsCounselor = () => {
    signInAsCounselor();
    router.push("/counselor");
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center bg-background px-6 py-10 md:px-12 md:py-16">
      <div className="w-full max-w-5xl md:flex md:items-center md:justify-between md:gap-12 md:rounded-[32px] md:border md:border-card-border md:bg-white/70 md:p-11 md:shadow-[0_12px_28px_rgba(15,76,58,0.15)]">
        {/* Left column */}
        <div className="flex flex-col items-center md:items-start md:flex-[1.15]">
          <div className="mb-[18px] rounded-[32px] border border-primary/10 bg-white/85 p-3.5 shadow-[0_2px_6px_rgba(15,76,58,0.06)]">
            <NkomoLogo size="lg" />
          </div>

          <div className="mb-4 flex items-center gap-1.5 rounded-2xl bg-mint-light px-3 py-2 text-text-emerald">
            <Shield size={13} className="text-mint" />
            <span className="text-xs font-medium">100% Confidential &amp; Encrypted</span>
          </div>

          <h1 className="mb-3.5 text-center text-[32px] leading-10 font-semibold tracking-[-0.5px] text-primary md:text-left md:text-[42px] md:leading-[50px]">
            Your safe space
            <br />
            to talk &amp; heal
          </h1>

          <p className="mb-5 max-w-[460px] text-center text-[15px] leading-[23px] text-text-secondary md:text-left md:text-base md:leading-[25px]">
            Private counseling with qualified African and diaspora mental health professionals.
            Real support, real people, wherever you are.
          </p>

          <div className="flex flex-wrap justify-center gap-2 md:justify-start">
            {FEATURES.map((f) => (
              <span
                key={f.label}
                className="flex items-center gap-1.5 rounded-2xl border border-primary/10 bg-white px-3 py-2 text-xs font-semibold text-primary shadow-[0_2px_6px_rgba(15,76,58,0.06)]"
              >
                <f.icon size={12} />
                {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="mt-6 flex w-full flex-col items-center md:mt-0 md:w-auto md:flex-[0.9] md:rounded-3xl md:border md:border-card-border md:bg-white md:p-6 md:shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <div className="relative mb-5 h-[180px] w-full max-w-[320px] overflow-hidden rounded-[22px] shadow-[0_6px_16px_rgba(15,76,58,0.1)] md:h-[220px] md:max-w-none">
            <Image
              src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&auto=format&fit=crop&q=80"
              alt="A calm moment of stretching outdoors at sunrise"
              fill
              sizes="(min-width: 768px) 420px, 320px"
              className="object-cover"
              priority
            />
          </div>

          <div className="flex w-full max-w-[400px] flex-col gap-2.5">
            <Button
              size="lg"
              fullWidth
              className="shadow-[0_6px_16px_rgba(15,76,58,0.1)]"
              onClick={() => router.push("/onboarding/topics")}
            >
              Get Started Now
            </Button>

            <Button variant="secondary" size="md" fullWidth onClick={() => setShowSignIn(true)}>
              Sign In to My Account
            </Button>

            <button
              onClick={handleSignInAsCounselor}
              className="mt-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-text-secondary underline underline-offset-2"
            >
              <Briefcase size={14} />
              Are you a practitioner? Sign in as Dr. Ama Mensah
            </button>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs font-semibold text-text-muted">
        Better mental health, a brighter you
      </p>

      {showSignIn && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,40,31,0.55)] p-5"
          onClick={() => setShowSignIn(false)}
        >
          <div
            className="w-full max-w-[420px] rounded-[20px] bg-white p-6 shadow-[0_20px_40px_rgba(15,76,58,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-1.5 flex items-center justify-between">
              <h2 className="text-[22px] font-semibold text-primary">Welcome back</h2>
              <button
                onClick={() => setShowSignIn(false)}
                className="rounded-2xl bg-[#F3F4F6] p-1.5 text-text-secondary"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-4.5 text-[13px] text-text-secondary">
              Continue to your Nkomo care workspace.
            </p>

            <label className="mb-3.5 block">
              <span className="mb-1.5 block text-xs font-medium text-text-primary">Full Name</span>
              <input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-control border border-[#DCE6DF] bg-[#F6F9F7] px-3.5 py-3 text-sm text-text-primary outline-none focus:border-primary/40"
              />
            </label>

            <label className="mb-3.5 block">
              <span className="mb-1.5 block text-xs font-medium text-text-primary">Email</span>
              <input
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="you@example.com"
                type="email"
                className="w-full rounded-control border border-[#DCE6DF] bg-[#F6F9F7] px-3.5 py-3 text-sm text-text-primary outline-none focus:border-primary/40"
              />
            </label>

            <Button
              size="lg"
              fullWidth
              className="mt-2"
              onClick={() => {
                setShowSignIn(false);
                signInAsClient(clientName, clientEmail);
                router.push("/dashboard");
              }}
            >
              Continue as Client
            </Button>

            <div className="my-3.5 flex items-center gap-2.5">
              <span className="h-px flex-1 bg-[#E5ECE7]" />
              <span className="text-xs font-semibold text-text-muted">or</span>
              <span className="h-px flex-1 bg-[#E5ECE7]" />
            </div>

            <Button
              variant="outline"
              size="md"
              fullWidth
              onClick={() => {
                setShowSignIn(false);
                handleSignInAsCounselor();
              }}
            >
              Sign in as Counselor (Dr. Ama Mensah)
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
