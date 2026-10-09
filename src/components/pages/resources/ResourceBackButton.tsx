"use client";

import { useRouter } from "next/navigation";
import Translate from "@/components/shared/Translate";
import { buttonVariants } from "@/components/ui/button";

export default function ResourceBackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className={`text-xs ${buttonVariants({ variant: "link" })} cursor-pointer`}
    >
      <Translate text="BACK" />{" "}
    </button>
  );
}
