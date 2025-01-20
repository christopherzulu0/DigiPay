import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import LandingPage from "./Landing/page";

export default async function Home() {
return(
<>
<LandingPage/>
</>
)
}