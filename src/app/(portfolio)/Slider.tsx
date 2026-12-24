"use client";
import { useRef, useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import role from "./ResearchRole.module.css";
import s from "./Slider.module.css";

type Item = {
  id: number;
  title: string;
  description: string;
  label?: string | null;
  image?: string;
  video?: string;
  link?: string;
  pdf?: string;
};
export default function Slider({
  name,
  subtitle,
  research,
  items,
}: {
  name: string;
  subtitle: string;
  research: boolean;
  items: Item[];
}) {
  const id = name.toLowerCase();
  const rail = useRef<HTMLDivElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Item | null>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = rail.current!;
    function measure() {
      const left = el.scrollLeft > 2,
        right = el.scrollWidth - el.clientWidth - el.scrollLeft > 2;
      setEdges((old) =>
        old.left === left && old.right === right ? old : { left, right },
      );
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure);
    measure();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [items.length]);
  useEffect(() => {
    if (active) modal.current?.showModal();
  }, [active]);
  function move(direction: number) {
    const el = rail.current!;
    const first = el.children[0],
      second = el.children[1];
    if (second)
      el.scrollBy({
        left:
          direction *
          (second.getBoundingClientRect().left -
            first.getBoundingClientRect().left),
      });
  }
  return (
    <section className={s.section} id={id} aria-labelledby={id + "-title"}>
      <div className={s.head}>
        <div>
          <small>{subtitle}</small>
          <h2 id={id + "-title"}>
            {name}
            <span>.</span>
          </h2>
        </div>
        {(edges.left || edges.right) && (
          <div className={s.controls}>
            <button
              aria-label={"Previous " + name}
              disabled={!edges.left}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label={"Next " + name}
              disabled={!edges.right}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <div
        className={s.rail}
        data-projects={!research || undefined}
        ref={rail}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const next = e.key === "ArrowRight";
            const target = e.target as HTMLElement;
            const sibling = next
              ? target.nextElementSibling
              : target.previousElementSibling;
            if (
              target.parentElement === rail.current &&
              sibling instanceof HTMLElement
            )
              sibling.focus();
            else move(next ? 1 : -1);
          }
        }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            className={s.card}
            aria-haspopup="dialog"
            onClick={() => setActive(item)}
          >
            {!research && (
              <span
                className={s.cover}
                style={
                  item.image
                    ? { backgroundImage: 'url("' + item.image + '")' }
                    : undefined
                }
              />
            )}
            <span className={s.copy}>
              {research && item.label && (
                <span className={role.byline}>{item.label}</span>
              )}
              <strong>{item.title}</strong>
              {!research && item.label && (
                <span className={s.techStack}>
                  {item.label
                    .split(/[,·|•]/)
                    .map((t) => t.trim())
                    .filter(Boolean)
                    .map((t, i) => (
                      <span key={i} className={s.techTag}>
                        {t}
                      </span>
                    ))}
                </span>
              )}
              <span className={s.summary}>{item.description}</span>
              <span className={s.action}>
                {research ? "Read abstract" : "View details"}{" "}
                <ArrowUpRight size={18} />
              </span>
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={modal}
        className={s.modal}
        aria-labelledby={id + "-detail"}
        onClose={() => setActive(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        {active && (
          <div className={s.sheet}>
            <div className={s.bar}>
              <em>{research ? "Research" : "Project"}</em>
              <button aria-label="Close" onClick={() => modal.current?.close()}>
                <X />
              </button>
            </div>
            <h3 id={id + "-detail"}>{active.title}</h3>
            {research && active.label && (
              <span className={role.byline}>{active.label}</span>
            )}
            {active.image && (
              <a href={active.image} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={active.image} alt={active.title} />
              </a>
            )}
            <p>{active.description}</p>
            {active.video && (
              <video
                controls
                playsInline
                preload="metadata"
                src={active.video}
                aria-label={active.title}
              />
            )}
            {active.pdf && (
              <a
                className={s.link}
                style={{ marginRight: 12 }}
                href={active.pdf}
                target="_blank"
                rel="noreferrer"
              >
                View PDF <ArrowUpRight size={18} />
              </a>
            )}
            {active.link && (
              <a
                className={s.link}
                href={active.link}
                target="_blank"
                rel="noreferrer"
              >
                {research ? "Read paper" : "Open project"}{" "}
                <ArrowUpRight size={18} />
              </a>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
