"use client";

// Travel plan lives at /travel-plan — redirect to /plan which has the full planner.
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TravelPlanRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/plan"); }, [router]);
  return null;
}
