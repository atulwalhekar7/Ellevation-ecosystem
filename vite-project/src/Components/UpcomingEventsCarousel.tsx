// src/Components/UpcomingEventsCarousel.tsx
// One reusable "Upcoming Events" carousel. Data comes from EventsData.ts via eventUtils.ts.

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { Link } from "react-router-dom"; // if you do not use react-router, see the note in the chat
import {
  formatDateLabel,
  getPromoEvents,
  type PromoContext,
  type PromoEvent,
} from "../Pages/eventUtils";
import "./UpcomingEventsCarousel.css";

type Props = {
  /** Which page the carousel is on. Decides which events are shown. */
  context: PromoContext;
  heading: string;
  subtext?: string;
  /** Detail pages: pass the current event id so it is not promoted. */
  excludeId?: string;
  /** Any extra ids to hide. */
  excludeIds?: string[];
  limit?: number;
  /** "View All Upcoming Events" destination (central calendar). */
  viewAllHref?: string;
  /** Builds the link for the Explore Event button. Match this to your routes in App.tsx. */
  getEventHref?: (event: PromoEvent) => string;
  /** Optional override for testing. */
  events?: PromoEvent[];
};

// Cards visible at once: 3 desktop, 2 tablet, 1 mobile.
function getVisibleCount(): number {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

function useVisibleCount(): number {
  const [count, setCount] = useState(getVisibleCount);
  useEffect(() => {
    const onResize = () => setCount(getVisibleCount());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return count;
}

export default function UpcomingEventsCarousel({
  context,
  heading,
  subtext,
  excludeId,
  excludeIds,
  limit,
  viewAllHref = "/events",
  getEventHref = (event) => `/events/${event.id}`,
  events: eventsOverride,
}: Props) {
  const headingId = useId();
  const trackRef = useRef<HTMLUListElement>(null);
  const visible = useVisibleCount();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Stable key so the list is only rebuilt when the inputs really change.
  const excludeKey = (excludeIds ?? []).join("|");
  const events = useMemo(
    () =>
      getPromoEvents({
        context,
        excludeId,
        excludeIds,
        limit,
        events: eventsOverride,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [context, excludeId, excludeKey, limit, eventsOverride]
  );

  const hasControls = events.length > visible;

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, events.length, visible]);

  const scrollByCard = (direction: 1 | -1) => {
    const el = trackRef.current;
    const firstCard = el?.querySelector("li");
    if (!el || !firstCard) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * (firstCard.getBoundingClientRect().width + gap),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  // Empty state: no eligible events → hide the whole section.
  if (events.length === 0) return null;

  return (
    <section className="uec" aria-labelledby={headingId}>
      <div className="uec__inner">
        <header className="uec__header">
          <h2 id={headingId} className="uec__heading">
            {heading}
          </h2>
          {subtext && <p className="uec__subtext">{subtext}</p>}
        </header>

        <div
          className="uec__carousel"
          style={{ ["--uec-visible" as string]: visible }}
          role="group"
          aria-roledescription="carousel"
          aria-label={heading}
        >
          {hasControls && (
            <button
              type="button"
              className="uec__arrow uec__arrow--prev"
              onClick={() => scrollByCard(-1)}
              disabled={!canPrev}
              aria-label="Previous events"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          <ul className="uec__track" ref={trackRef} onKeyDown={onKeyDown}>
            {events.map((event, index) => (
              <li className="uec__card" key={event.id}>
                <div className="uec__media">
                  {event.image ? (
                    <img
                     src={event.cardImage ?? event.image}
    alt={event.imageAlt || `${event.title}, hosted by ${event.brand}`}
                      loading={index < visible ? "eager" : "lazy"}
                      decoding="async"
                      width={800}
                      height={450}
                    />
                  ) : (
                    <div className="uec__media-fallback" aria-hidden="true" />
                  )}
                </div>

                <div className="uec__body">
                  <p className="uec__date">{formatDateLabel(event.date)}</p>
                  <p className="uec__brand">{event.brand}</p>
                  <h3 className="uec__title">{event.title}</h3>
                  <Link
                    className="uec__cta"
                    to={getEventHref(event)}
                    aria-label={`Explore Event: ${event.title}`}
                  >
                    Explore Event
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {hasControls && (
            <button
              type="button"
              className="uec__arrow uec__arrow--next"
              onClick={() => scrollByCard(1)}
              disabled={!canNext}
              aria-label="Next events"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

      <div className="uec__footer">
  <Link className="uec__viewall" to={viewAllHref}>
    View All Upcoming Events
  </Link>
</div>
      </div>
    </section>
  );
}