import { useEffect, useRef, useState } from "react";

const AUTO_SLIDE_MS = 5000;
const SWIPE_MIN_PX = 40;

// Hiasan banner desktop: daun, ikon daur ulang, dan foto di sisi kanan
function BannerArt({ image, index }) {
  const clipId = `bannerArtClip-${index}`;
  const leafId = `bannerLeaf-${index}`;

  return (
    <svg
      viewBox="0 0 1456 290"
      className="absolute inset-0 hidden h-full w-full lg:block"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M834 0 C828 115 775 205 684 252 L684 290 L1456 290 L1456 0 Z" />
        </clipPath>

        <g id={leafId}>
          <path d="M0 0 C20 -36 70 -38 104 0 C70 38 20 36 0 0 Z" />
          <path d="M4 0 L88 0" fill="none" stroke="#285A3C" strokeWidth="3" />
        </g>
      </defs>

      <g fill="#47804A">
        <use href={`#${leafId}`} transform="translate(-12 62) rotate(-55)" />
        <use
          href={`#${leafId}`}
          transform="translate(-22 92) rotate(20) scale(0.8)"
        />
        <use href={`#${leafId}`} transform="translate(565 292) rotate(-118)" />
        <use
          href={`#${leafId}`}
          transform="translate(575 292) rotate(-48) scale(0.8)"
        />
      </g>

      <g transform="translate(675 138) scale(1.35)" opacity="0.14">
        {[0, 120, 240].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d="M-26 -15 L-12 -39 Q0 -56 12 -39 L22 -22"
              fill="none"
              stroke="white"
              strokeWidth="18"
              strokeLinejoin="round"
            />
            <path d="M38 -31 L34 -2 L6 -13 Z" fill="white" />
          </g>
        ))}
      </g>

      <g clipPath={`url(#${clipId})`}>
        <rect x="684" width="772" height="290" fill="#E98535" />
        <image
          href={image}
          x="684"
          y="-8"
          width="772"
          height="306"
          preserveAspectRatio="xMidYMid slice"
        />
      </g>

      <path d="M575 290 C665 232 815 232 945 290 Z" fill="#3D7443" />

      <g fill="#47804A">
        <use href={`#${leafId}`} transform="translate(1470 108) rotate(-135)" />
        <use
          href={`#${leafId}`}
          transform="translate(1468 98) rotate(-90) scale(0.85)"
        />
        <use href={`#${leafId}`} transform="translate(1365 302) rotate(-28)" />
        <use
          href={`#${leafId}`}
          transform="translate(1425 298) rotate(-78) scale(0.8)"
        />
      </g>

      <path
        d="M862 80 L888 75 M873 49 L894 65 M911 35 L914 58"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function PromoBanner({ slides }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);
  const total = slides.length;

  // Geser otomatis; berhenti saat kursor/fokus ada di banner
  // atau pengguna memilih "kurangi animasi" di perangkatnya
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (paused || reduceMotion || total < 2) return undefined;

    const timer = setTimeout(
      () => setActive((prev) => (prev + 1) % total),
      AUTO_SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [active, paused, total]);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (event) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    setPaused(false);
    if (start === null) return;

    const distance = event.changedTouches[0].clientX - start;
    if (Math.abs(distance) < SWIPE_MIN_PX) return;
    setActive((prev) => (prev + (distance < 0 ? 1 : -1) + total) % total);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Promosi SisaJadi"
      className="relative overflow-hidden rounded-2xl bg-[#285A3C] [container-type:inline-size]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${active * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.buttonLabel}
            aria-hidden={index !== active}
            className="relative flex min-h-[270px] w-full shrink-0 items-center overflow-hidden sm:min-h-[310px] lg:block lg:min-h-0 lg:aspect-[1456/290]"
          >
            <BannerArt image={slide.image} index={index} />

            <img
              src={slide.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-20 lg:hidden"
            />

            <div className="relative z-10 w-full px-7 py-10 text-white sm:px-12 lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[55%] lg:flex-col lg:justify-center lg:py-0 lg:pl-[5.1cqw] lg:pr-0">
              <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-[3.6cqw] lg:leading-[1.02]">
                {slide.title[0]}
                <br />
                {slide.title[1]}
              </h2>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-green-50 sm:text-base lg:mt-[0.8cqw] lg:max-w-[29cqw] lg:text-[1.45cqw] lg:leading-[1.25]">
                {slide.text}
              </p>

              <button
                type="button"
                onClick={slide.onClick}
                tabIndex={index === active ? 0 : -1}
                className="mt-6 inline-flex items-center gap-3 self-start rounded-full bg-[#E3822F] px-7 py-3 font-semibold text-white transition hover:bg-[#c96f22] lg:mt-[1.1cqw] lg:gap-[1cqw] lg:px-[1.8cqw] lg:py-[0.8cqw] lg:text-[1.25cqw]"
              >
                {slide.buttonLabel}
                <span aria-hidden="true" className="text-xl lg:text-[1.6cqw]">
                  →
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Titik navigasi */}
      <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 lg:bottom-[0.4cqw]">
        {slides.map((slide, index) => (
          <button
            key={slide.buttonLabel}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Slide ${index + 1} dari ${total}`}
            aria-current={index === active}
            className="p-2"
          >
            <span
              className={`block h-2.5 w-2.5 rounded-full border border-white transition-colors ${
                index === active ? "bg-white" : ""
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
