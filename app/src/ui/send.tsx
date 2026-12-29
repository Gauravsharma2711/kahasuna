"use client";

import { useId, useState } from "react";
import { phoneDigits, whatsAppLink } from "@/engine/messages";
import type { Kind } from "@/engine/types";
import { main, second } from "./buttons";
import { ArrowIcon } from "./icons";

interface Props {
  kind: Kind;
  title: string;
  text: string;
  original?: string; // offered as a second thing to send
  quiet?: boolean; // this step has another main button
}

/** A finished message, with Send to WhatsApp and Copy. The page cannot send anything by itself: the user picks the chat and presses send. */
export function Send({ kind, title, text, original, quiet }: Props) {
  const [done, setDone] = useState<"copied" | "whatsapp" | "failed" | "failed-whatsapp" | null>(null);
  const [typed, setTyped] = useState("");
  const [whole, setWhole] = useState(false); // send the original text instead
  const id = useId();
  const number = phoneDigits(typed);
  const sending = whole && original ? original : text;

  const copy = async (then: "copied" | "whatsapp") => {
    try {
      await navigator.clipboard.writeText(sending);
      setDone(then);
    } catch {
      setDone(then === "copied" ? "failed" : "failed-whatsapp");
    }
  };
  const share = () => navigator.share({ text: sending }).catch(() => {}); // closing the share window is not a problem

  const chat = number ? "In the chat that opens," : `Now choose ${kind === "complaint" ? "the chat where you complained" : "who to send it to"},`;
  const note = {
    copied: "Copied. You can paste it anywhere.",
    whatsapp: `Copied. ${chat} check the message and press send. If the message box is empty, paste it there.`,
    failed: "Your browser did not let us copy. Press and hold the message above to copy it yourself.",
    "failed-whatsapp": `${chat} check the message and press send. Your browser did not let us copy it, so if the message box is empty, copy the message above yourself.`,
  };

  return (
    <section className={quiet ? "mt-4" : "on-dark mt-6 rounded-xl bg-leaf p-4 text-white sm:p-5"}>
      <h3 className="text-2xl">{title}</h3>
      <p className={`mt-3 max-h-80 select-all overflow-y-auto whitespace-pre-wrap break-words rounded-lg p-3.5 text-ink ${quiet ? "bg-paper" : "bg-white"}`}>{sending}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a className={quiet ? second : main} href={whatsAppLink(sending, number ?? "")} target="_blank" rel="noopener noreferrer" onClick={() => void copy("whatsapp")}>
          <span className="mid">Send to WhatsApp</span>{!quiet && <> <ArrowIcon /></>}
        </a>
        <button type="button" className={second} onClick={() => copy("copied")}><span className="mid">{done === "copied" ? "Copied" : "Copy"}</span></button>
      </div>
      <p role="status" className="mt-3 text-[0.95rem]">{done ? note[done] : "This opens WhatsApp with your message. You choose the chat and press send. We do not keep a copy."}</p>
      <details className="mt-3">
        <summary className="py-1 font-medium underline underline-offset-4">More ways to send</summary>
        <label htmlFor={`${id}-number`} className="mt-2 block">Their WhatsApp number, if you know it</label>
        <input id={`${id}-number`} type="tel" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby={`${id}-help`} className="mt-1 w-full max-w-xs rounded-lg border border-ink/40 bg-white px-3 py-2 text-ink" />
        <p id={`${id}-help`} role="status" className="mt-1.5 text-[0.95rem]">
          {typed.trim() && !number ? "This is not a full phone number, so WhatsApp will ask you to choose the chat." : "Use the number on your bill or in the company’s own app. Search results can show fake ones. We do not save it."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          {original && <button type="button" className="py-1 font-medium underline underline-offset-4" onClick={() => { setWhole(!whole); setDone(null); }}>{whole ? "Send the short message again" : "Send my full original text instead"}</button>}
          {typeof navigator !== "undefined" && "share" in navigator && <button type="button" className="py-1 font-medium underline underline-offset-4" onClick={share}>Share another way</button>}
        </div>
      </details>
    </section>
  );
}
