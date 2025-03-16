"use client"

import { Suspense } from "react"
import InviteList from "./components/invite-list"
import { SkeletonLoader } from "@/app/components/SkeletonLoader"

export default function ListInvites() {
  return <Suspense fallback={<SkeletonLoader/>}><InviteList /></Suspense>
}