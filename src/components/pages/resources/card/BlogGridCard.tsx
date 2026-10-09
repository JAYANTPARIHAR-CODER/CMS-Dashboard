import Image from "next/image";
import FONTS from "@/assets/fonts";
import Link from "@/components/shared/LocalizedLink";
import Translate from "@/components/shared/Translate";
import type { BlogCardContentType } from "@/constants/pages/resources/blog-card";

const BlogGridCard = ({
  src,
  alt,
  date,
  title,
  slug,
  description,
  type,
}: BlogCardContentType) => {
  return (
    <Link
      href={`/resources/${slug}`}
      className="group block"
      aria-label={`Read more about ${title}`}
    >
      <div className="group bg-card rounded-2xl p-6 max-w-sm transition-all duration-200 ease-in-out transform will-change-transform hover:-translate-y-0.5 hover:shadow-lg group-hover:bg-gradient-to-br group-hover:from-[#A2F1DF] group-hover:to-[#caede5]">
        {/* image */}
        <div className="relative rounded-xl overflow-hidden mb-6">
          <Image
            src={src}
            width={280}
            height={160}
            alt={alt}
            className="object-cover w-full block transition-transform duration-300 group-hover:scale-105"
          />

          {/* overlay that appears on hover / focus */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm opacity-0 translate-y-2 group-hover:opacity-100 group-focus-within:opacity-100 group-hover:translate-y-0 group-focus-within:translate-y-0 transition-all duration-300 pointer-events-none">
            <span className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-black/40">
              <Translate text="Read more" />{" "}
            </span>
          </div>
        </div>

        <div className="flex text-xs items-center justify-between px-3 mb-4 text-muted-foreground">
          <span className="uppercase tracking-wide">
            <Translate text={type || "BLOG"} />
          </span>
          <span>
            <Translate text={date} />
          </span>
        </div>

        <div className="space-y-3">
          <h3
            className={`${FONTS.microgrammaBold.className} text-lg font-bold text-foreground leading-tight transition-colors duration-200 group-hover:text-accent-foreground`}
          >
            <Translate text={title} />
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground group-hover:text-accent-foreground/90 line-clamp-3">
            <Translate text={description} />
          </p>
        </div>
      </div>
    </Link>
  );
};

export default BlogGridCard;
