import { Play } from "lucide-react";
import { useState } from "react";

/**
 * Fast-loading media renderer:
 * - Images use native loading="lazy" + decoding="async"
 * - YouTube videos use a click-to-load facade so zero heavy iframe JS loads upfront
 */
export function MediaSlot({ media }) {
  const [loadedVideoIdx, setLoadedVideoIdx] = useState({});

  if (!media || media.length === 0) return null;

  return (
    <div className="space-y-4">
      {media.map((item, idx) => {
        if (item.type === "image") {
          return (
            <figure
              key={idx}
              className="rounded-xl overflow-hidden border border-black/15 dark:border-white/20 bg-white dark:bg-black"
            >
              <img
                src={item.src}
                alt={item.alt || "Concept diagram"}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover"
              />
              {item.caption && (
                <figcaption className="px-4 py-2 text-xs text-black/65 dark:text-white/70">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (item.type === "youtube") {
          const isLoaded = Boolean(loadedVideoIdx[idx]);
          return (
            <div
              key={idx}
              className="rounded-xl overflow-hidden border border-black/15 dark:border-white/20 bg-black aspect-video relative"
            >
              {isLoaded ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube-nocookie.com/embed/${item.videoId}?autoplay=1`}
                  title={item.title || "Video explanation"}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setLoadedVideoIdx((p) => ({ ...p, [idx]: true }))}
                  className="w-full h-full relative group cursor-pointer flex items-center justify-center"
                >
                  <img
                    src={`https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`}
                    alt={item.title || "Load video"}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <span className="absolute flex items-center gap-2 px-4 py-2.5 rounded-full bg-black text-white border border-white/30 font-medium text-sm shadow-lg group-hover:scale-105 transition-transform">
                    <Play className="w-4 h-4 fill-current" />
                    {item.title || "Play Video"}
                  </span>
                </button>
              )}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
