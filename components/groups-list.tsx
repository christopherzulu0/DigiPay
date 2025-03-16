import { SkeletonLoader } from "@/app/components/SkeletonLoader";
import { Suspense } from "react";
import { GroupSettings } from "./group-settings";


export function GroupsList() {
 

  return (
    <>
    <Suspense fallback={<SkeletonLoader/>}>
    <GroupSettings/>
    </Suspense>
    </>
  )
}

