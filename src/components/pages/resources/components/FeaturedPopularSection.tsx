"use client";

import { AnimatePresence, motion } from "framer-motion";
import FeaturedCard from "@/components/pages/resources/card/FeaturedCard";
import PopularCard from "@/components/pages/resources/card/PopularCard";
import TwoDotIcons from "@/components/shared/icons/TwoDotIcons";
import FullWidthSection from "@/components/shared/layout/FullWidthSection";
import Translate from "@/components/shared/Translate";
import { PopularCardContent } from "@/constants/pages/resources/popular-card";

interface FeaturedPopularSectionProps {
  showFeaturedAndPopular: boolean;
}

const FeaturedPopularSection = ({
  showFeaturedAndPopular,
}: FeaturedPopularSectionProps) => {
  return (
    <AnimatePresence mode="wait">
      {showFeaturedAndPopular && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          <FullWidthSection backgroundColor="none">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="w-full lg:flex-1">
                <div className="flex items-center gap-3 ps-8 mb-4">
                  <TwoDotIcons />
                  <h2 className="uppercase text-sm font-medium">
                    {" "}
                    <Translate text="Featured" />{" "}
                  </h2>
                </div>
                <FeaturedCard />
              </div>
              <div className="w-full lg:max-w-lg xl:max-w-xl">
                <div className="flex items-center gap-3 mb-4 ps-8">
                  <TwoDotIcons />
                  <h2 className="uppercase text-sm font-medium">
                    {" "}
                    <Translate text="Popular" />{" "}
                  </h2>
                </div>
                <div className="flex flex-col gap-6 lg:gap-8">
                  {PopularCardContent.map((item) => (
                    <PopularCard key={item.title} {...item} />
                  ))}
                </div>
              </div>
            </div>
          </FullWidthSection>
        </motion.section>
      )}
    </AnimatePresence>
  );
};

export default FeaturedPopularSection;
