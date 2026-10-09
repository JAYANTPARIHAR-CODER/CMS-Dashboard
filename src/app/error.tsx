"use client";

import { useEffect } from "react";
import FONTS from "@/assets/fonts";
import Translate from "@/components/shared/Translate";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application Error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center text-center max-w-lg mx-auto min-h-[60vh] space-y-8 p-4">
      <div className="flex justify-center mb-4">
        <h1
          className={`${FONTS.microgrammaBold.className} text-6xl text-primary md:text-8xl`}
        >
          500
        </h1>
      </div>
      <div className="space-y-4">
        <h2
          className={`${FONTS.microgrammaBold.className} text-2xl text-primary md:text-3xl`}
        >
          <Translate text="Something went wrong!" />
        </h2>
        <p className="text-zinc-600 text-lg leading-relaxed">
          <Translate text="We apologize, but an unexpected error occurred. Our team has been notified." />
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 w-full">
        <button
          onClick={() => reset()}
          className="bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors w-full sm:w-auto"
        >
          <Translate text="Try again" />
        </button>
      </div>
    </div>
  );
}
