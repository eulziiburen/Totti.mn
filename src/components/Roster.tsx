"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { RosterPlayer } from "@/lib/data";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { PdfTriggerLink } from "@/components/PdfTriggerLink";
import { useI18n } from "@/components/LocaleProvider";
import { playerPath } from "@/lib/paths";

export function Roster({ players: rosterPlayers }: { players: RosterPlayer[] }) {
  const [activeId, setActiveId] = useState(rosterPlayers[0]?.id ?? "");
  const panelRefs = useRef<Array<HTMLElement | null>>([]);
  const [canHover, setCanHover] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const mq = window.matchMedia("(hover:hover) and (pointer:fine) and (min-width:901px)");
    setCanHover(mq.matches);
    const listener = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  function focusPanel(i: number) {
    const el = panelRefs.current[(i + rosterPlayers.length) % rosterPlayers.length];
    el?.focus();
  }

  return (
    <section id="roster" className="border-y border-line bg-bg-1 py-[120px]">
      <div className="mx-auto max-w-[1180px] px-8">
        <RevealOnScroll className="mb-14 max-w-[640px]">
          <p className="font-mono text-[13px] uppercase tracking-[0.18em] text-gold">{t.roster.eyebrow}</p>
          <h2 className="mt-3.5 font-display text-[clamp(32px,4.5vw,54px)] uppercase leading-[0.92]">
            {t.roster.title}
          </h2>
          <p className="mt-4.5 text-base leading-relaxed text-muted">
            {t.roster.lead}
          </p>
        </RevealOnScroll>

        {rosterPlayers.length > 0 && (
        <RevealOnScroll className="flex h-[600px] flex-col gap-2.5 min-[901px]:flex-row max-[900px]:h-auto">
          {rosterPlayers.map((player, i) => {
            const active = player.id === activeId;
            return (
              <article
                key={player.id}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                tabIndex={0}
                role="button"
                aria-expanded={active}
                aria-label={`${player.name}, ${player.pos}`}
                onClick={() => setActiveId(player.id)}
                onFocus={() => setActiveId(player.id)}
                onMouseEnter={() => canHover && setActiveId(player.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(player.id);
                  }
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    focusPanel(i + 1);
                  }
                  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    focusPanel(i - 1);
                  }
                }}
                style={{
                  background:
                    "radial-gradient(circle at 30% 0%, rgba(212,175,55,.16), transparent 60%), linear-gradient(160deg, #1c1a15 0%, #0d0c0a 70%)",
                }}
                className={`group relative min-w-0 cursor-pointer overflow-hidden rounded-3xl text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] max-[900px]:h-[88px] max-[900px]:flex-none max-[900px]:transition-[height] ${
                  active
                    ? "flex-[3.4_1_0%] cursor-default max-[900px]:h-[470px]"
                    : "flex-[1_1_0%]"
                }`}
              >
                <span
                  className={`absolute inset-x-0 top-0 z-[4] h-1 origin-left scale-x-0 bg-amber transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${
                    active ? "scale-x-100" : ""
                  }`}
                  aria-hidden="true"
                />

                {player.photo && (
                  <Image
                    src={player.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1200px) 760px, (min-width: 901px) 64vw, 100vw"
                    quality={90}
                    className={`absolute inset-0 object-cover object-[center_20%] transition-[filter,transform] duration-[1200ms] ease-out ${
                      active
                        ? "scale-100 brightness-[1.04] contrast-[1.06] saturate-[1.1]"
                        : "scale-[1.06] grayscale sepia-[.3] brightness-[.62] contrast-[1.1] group-hover:brightness-[.8]"
                    }`}
                  />
                )}
                {/* Readability scrim: only the lower part while active so the photo stays clear */}
                <div
                  className="absolute inset-0 z-[1] transition-opacity duration-700"
                  style={{
                    background: active
                      ? "linear-gradient(to top, rgba(13,12,10,.88) 0%, rgba(13,12,10,.45) 20%, rgba(13,12,10,0) 42%)"
                      : "linear-gradient(to top, rgba(13,12,10,.9) 0%, rgba(13,12,10,.35) 55%, rgba(13,12,10,.15) 100%)",
                  }}
                  aria-hidden="true"
                />
                {/* Warm gold light from the top corner plus a soft vignette */}
                <div
                  className="pointer-events-none absolute inset-0 z-[1] mix-blend-soft-light"
                  style={{
                    background:
                      "radial-gradient(90% 70% at 100% 0%, rgba(232,196,90,.55), transparent 60%), radial-gradient(70% 60% at 0% 100%, rgba(212,175,55,.25), transparent 70%)",
                  }}
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 z-[1] shadow-[inset_0_0_100px_rgba(0,0,0,.3)]"
                  aria-hidden="true"
                />

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute left-5 top-[18px] z-[2] whitespace-nowrap font-display leading-[.85] tracking-[.01em] text-transparent transition-colors duration-500 [-webkit-text-stroke:2px_rgba(255,255,255,.16)] group-hover:[-webkit-text-stroke-color:rgba(212,175,55,.45)] max-[900px]:left-auto max-[900px]:right-3.5 max-[900px]:top-[-26px] ${
                    // Smaller and fainter on the open card so the outline doesn't sit on the player's face
                    !active
                      ? "text-[230px] min-[901px]:text-[300px]"
                      : player.ghost.length > 2
                        ? "text-[140px] min-[901px]:text-[120px] [-webkit-text-stroke-color:rgba(212,175,55,.3)]"
                        : "text-[230px] min-[901px]:text-[200px] [-webkit-text-stroke-color:rgba(212,175,55,.3)]"
                  }`}
                >
                  {player.ghost}
                </div>

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 z-[3] transition-opacity duration-300 ${
                    active ? "opacity-0" : ""
                  }`}
                >
                  <span className="absolute right-5 top-5 flex h-[34px] w-[34px] items-center justify-center rounded-full border border-amber/80 text-lg leading-none text-amber transition-colors group-hover:bg-amber group-hover:text-ink max-[900px]:right-4.5 max-[900px]:top-[27px] max-[900px]:h-8 max-[900px]:w-8">
                    +
                  </span>
                  <span className="absolute bottom-6.5 left-5.5 whitespace-nowrap font-display text-3xl uppercase tracking-[.03em] [writing-mode:vertical-rl] rotate-180 max-[900px]:[writing-mode:horizontal-tb] max-[900px]:rotate-0 max-[900px]:left-5.5 max-[900px]:bottom-auto max-[900px]:top-7 max-[900px]:text-[26px]">
                    {player.name}
                  </span>
                </div>

                <div
                  className={`absolute inset-x-0 bottom-0 z-[3] w-full min-w-[300px] px-7 pb-7 [text-shadow:0_2px_14px_rgba(0,0,0,.55)] transition-[opacity,transform] max-[900px]:min-w-0 max-[900px]:px-5 max-[900px]:pb-5 ${
                    active
                      ? "translate-y-0 pointer-events-auto opacity-100 duration-500 delay-300"
                      : "translate-y-[18px] pointer-events-none opacity-0 duration-300"
                  }`}
                  style={{ width: "min(460px, 100%)" }}
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-amber px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.1em] text-ink">
                      {player.pos}
                    </span>
                    {player.jersey && (
                      <span className="rounded-full border border-white/40 px-2.5 py-0.5 font-display text-xs tracking-[.04em]">
                        {player.jersey}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-[clamp(28px,3vw,40px)] uppercase leading-[.95] max-[900px]:text-[clamp(24px,7vw,32px)] max-[900px]:[overflow-wrap:anywhere]">
                    {player.name}
                  </h3>
                  <div className="mt-1.5 text-[13px] text-white/75">{player.team}</div>
                  <div className="mt-4 flex gap-7 border-t border-white/22 pt-3.5 max-[900px]:gap-6">
                    {player.stats.map((s) => (
                      <div key={s.label}>
                        <b className="block font-display text-[28px] leading-none tabular-nums text-amber max-[900px]:text-[24px]">
                          {s.value}
                        </b>
                        <span className="mt-1 block text-[10px] font-semibold tracking-[.12em] text-white/65">
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <a
                    href={playerPath(player.id)}
                    tabIndex={active ? 0 : -1}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-[11px] font-bold uppercase tracking-[.12em] transition-colors hover:border-amber hover:bg-amber hover:text-ink"
                  >
                    {t.roster.details}
                  </a>
                </div>
              </article>
            );
          })}
        </RevealOnScroll>
        )}

        <RevealOnScroll
          className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line-strong bg-bg-1 px-9 py-8"
        >
          <div>
            <h3 className="font-display text-[28px] uppercase leading-none tracking-[.01em]">
              {t.roster.catalogTitle}
            </h3>
            <p className="mt-2 text-[15px] leading-normal text-muted">
              {t.roster.catalogLead}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PdfTriggerLink
              pdfKey="male"
              className="inline-flex items-center gap-2.5 rounded-full bg-amber px-8 py-4 text-sm font-extrabold uppercase tracking-wider text-ink transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(212,175,55,0.3)]"
            >
              {t.roster.male}
            </PdfTriggerLink>
            <PdfTriggerLink
              pdfKey="female"
              className="inline-flex items-center gap-2.5 rounded-full border border-line-strong px-8 py-4 text-sm font-bold uppercase tracking-wider text-chalk transition-all hover:-translate-y-0.5 hover:border-chalk"
            >
              {t.roster.female}
            </PdfTriggerLink>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
