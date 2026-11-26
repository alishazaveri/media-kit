"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UsernameStep } from "@/components/onBoarding/UsernameStep";
import { SignupStep } from "@/components/onBoarding/SignupStep";
import { ConnectStep } from "@/components/onBoarding/ConnectStep";
import { PreviewStep } from "@/components/onBoarding/PreviewStep";
import { ActivateStep } from "@/components/onBoarding/ActivateStep";
import { useUser } from "@/contexts/UserContext";
import { trackPixelEvent } from "@/lib/pixel";
import { IS_FULLY_FREE } from "@/lib/features";

type Step = "username" | "signup" | "connect" | "preview" | "activate";

function resolveStep(searchParams: ReturnType<typeof useSearchParams>): Step {
  if (searchParams.get("error")) return "connect";
  if (searchParams.get("connected") === "true") return "activate";
  const stepParam = searchParams.get("step");
  if (stepParam === "connect") return "connect";
  if (stepParam === "preview") return "preview";
  if (stepParam === "activate") return "activate";
  return "username";
}

function resolveConnectError(searchParams: ReturnType<typeof useSearchParams>): string {
  const errorParam = searchParams.get("error");
  if (!errorParam) return "";
  return errorParam === "analytics_failed"
    ? "Something went wrong while fetching your Instagram analytics. Please try connecting again."
    : decodeURIComponent(errorParam);
}

function OnboardingContent() {
  const router = useRouter();
  const { refresh } = useUser();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>(() => resolveStep(searchParams));
  const [userId, setUserId] = useState("");
  const [connectError, setConnectError] = useState(() => resolveConnectError(searchParams));
  const [claimedUsername, setClaimedUsername] = useState("");
  const prefillUsername = searchParams.get("username") ?? undefined;
  const trialToken = searchParams.get("trial") ?? undefined;
  const refCode = searchParams.get("ref") ?? undefined;

  useEffect(() => {
    const errorParam = searchParams.get("error");
    if (errorParam) {
      setConnectError(
        errorParam === "analytics_failed"
          ? "Something went wrong while fetching your Instagram analytics. Please try connecting again."
          : decodeURIComponent(errorParam),
      );
      setStep("connect");
      return;
    }

    // Instagram OAuth just completed — go straight to plan selection
    if (searchParams.get("connected") === "true") {
      if (!sessionStorage.getItem("cr_fired")) {
        sessionStorage.setItem("cr_fired", "1");
        trackPixelEvent("CompleteRegistration");
      }
      if (IS_FULLY_FREE) {
        refresh();
        router.replace("/app/dashboard");
        return;
      }
      setStep("activate");
      router.replace("/app/onboarding?step=activate");
      return;
    }

    const stepParam = searchParams.get("step");
    // Plan selection step doesn't exist while the app is fully free
    if (IS_FULLY_FREE && stepParam === "activate") {
      router.replace("/app/dashboard");
      return;
    }
    if (stepParam === "connect") {
      setStep("connect");
    } else if (stepParam === "preview") {
      setStep("preview");
    } else if (stepParam === "activate") {
      setStep("activate");
    }
    // signup has no URL param — reloading lands back on username (default state)
  }, [searchParams]);

  return (
    <div>
      {step === "username" && (
        <UsernameStep
          prefill={prefillUsername}
          onNext={(u) => {
            setClaimedUsername(u);
            setStep("signup");
          }}
        />
      )}
      {step === "signup" && (
        <SignupStep
          claimedUsername={claimedUsername}
          trialToken={trialToken}
          refCode={refCode}
          onNext={(id) => {
            trackPixelEvent("Lead");
            setUserId(id);
            setStep("connect");
            router.replace("/app/onboarding?step=connect");
          }}
        />
      )}
      {step === "connect" && (
        <ConnectStep userId={userId} externalError={connectError} />
      )}
      {step === "preview" && (
        <PreviewStep
          onNext={() => {
            if (IS_FULLY_FREE) {
              refresh();
              router.push("/app/dashboard");
              return;
            }
            setStep("activate");
            router.replace("/app/onboarding?step=activate");
          }}
        />
      )}
      {step === "activate" && !IS_FULLY_FREE && (
        <ActivateStep onNext={() => { refresh(); router.push("/app/dashboard"); }} onSkip={() => router.push("/app/dashboard")} />
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingContent />
    </Suspense>
  );
}
