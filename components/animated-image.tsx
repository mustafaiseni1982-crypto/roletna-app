"use client";

import Image, { type ImageProps } from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type AnimatedImageProps = Omit<ImageProps, "alt" | "src"> & {
  src: ImageProps["src"];
  alt: string;
  containerClassName?: string;
  imageClassName?: string;
  revealDelay?: number;
  hoverScale?: number;
  hoverLift?: number;
  parallax?: boolean;
  parallaxDistance?: number;
};

export function AnimatedImage({
  src,
  alt,
  containerClassName,
  imageClassName,
  revealDelay = 0,
  hoverScale = 1.04,
  hoverLift = -3,
  parallax = false,
  parallaxDistance = 8,
  ...imageProps
}: AnimatedImageProps) {
  const reduceMotion = useReducedMotion();
  return parallax && !reduceMotion ? (
    <ParallaxAnimatedImage
      src={src}
      alt={alt}
      containerClassName={containerClassName}
      imageClassName={imageClassName}
      revealDelay={revealDelay}
      hoverScale={hoverScale}
      hoverLift={hoverLift}
      parallaxDistance={parallaxDistance}
      {...imageProps}
    />
  ) : (
    <BaseAnimatedImage
      src={src}
      alt={alt}
      containerClassName={containerClassName}
      imageClassName={imageClassName}
      revealDelay={revealDelay}
      hoverScale={hoverScale}
      hoverLift={hoverLift}
      {...imageProps}
    />
  );
}

function BaseAnimatedImage({
  src,
  alt,
  containerClassName,
  imageClassName,
  revealDelay,
  hoverScale,
  hoverLift,
  ...imageProps
}: Omit<AnimatedImageProps, "parallax" | "parallaxDistance">) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={
        reduceMotion
          ? undefined
          : { duration: 0.6, delay: revealDelay, ease: "easeOut" }
      }
      whileHover={reduceMotion ? undefined : { y: hoverLift }}
      className={cn(
        "group/image relative overflow-hidden rounded-2xl transition-all duration-300 ease-out will-change-transform",
        "hover:shadow-[0_16px_36px_rgba(16,28,56,0.28)]",
        containerClassName,
      )}
    >
      <motion.div
        whileHover={reduceMotion ? undefined : { scale: hoverScale }}
        transition={reduceMotion ? undefined : { duration: 0.38, ease: "easeOut" }}
        className="h-full w-full will-change-transform"
      >
        <Image
          src={src}
          alt={alt}
          {...imageProps}
          className={cn(
            "object-cover transition-transform duration-300 ease-out",
            imageClassName,
          )}
        />
      </motion.div>
    </motion.div>
  );
}

function ParallaxAnimatedImage({
  src,
  alt,
  containerClassName,
  imageClassName,
  revealDelay,
  hoverScale,
  hoverLift,
  parallaxDistance,
  ...imageProps
}: Omit<AnimatedImageProps, "parallax"> & { parallaxDistance: number }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [parallaxDistance, -parallaxDistance],
  );

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className="h-full w-full"
    >
      <BaseAnimatedImage
        src={src}
        alt={alt}
        containerClassName={containerClassName}
        imageClassName={imageClassName}
        revealDelay={revealDelay}
        hoverScale={hoverScale}
        hoverLift={hoverLift}
        {...imageProps}
      />
    </motion.div>
  );
}
