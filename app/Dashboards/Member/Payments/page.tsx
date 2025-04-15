import { Suspense } from "react";
import ContributionSummary from "../components/ContributionSummary";
import Payments from "./components/Payments";
import { SkeletonLoader } from "@/app/components/SkeletonLoader";

export default function Pay(){

  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <Payments/>
    </Suspense>
     
      </>
  )
}

