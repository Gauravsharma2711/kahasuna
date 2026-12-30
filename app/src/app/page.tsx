import { DatePage, Lane, Parrot } from "@/ui/art";
import { Checker } from "@/ui/checker";
import { ArrowIcon } from "@/ui/icons";
import { Intro } from "@/ui/intro";
import { HowItWorks, Research, Uses } from "@/ui/sections";
import { Stickers } from "@/ui/stickers";
import { WhereItBroke } from "@/ui/trail";
import { SpotTheTrap } from "@/ui/trap";

const LINKS = [["How it works", "#how"], ["Our research", "#research"], ["Spot the lost fact", "#game"], ["Other uses", "#uses"]];
const REPO = "https://github.com/Gauravsharma2711/kahasuna";

const Logo = () => <span className="flex items-center gap-2 font-display text-[1.7rem] leading-none tracking-tight"><Parrot className="h-9" />Kahasuna</span>;

export default function Home() {
  return (
    <>
      <Intro />
      <header data-drop className="sticky top-3 z-40 mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between gap-4 rounded-2xl bg-white py-2 pl-4 pr-2 shadow-[0_6px_24px_-12px_rgb(23_35_28/0.4)]">
        <a href="#top" aria-label="Kahasuna, back to the top"><Logo /></a>
        <nav aria-label="Main" className="hidden gap-7 md:flex">{LINKS.map(([name, to]) => <a key={to} href={to} className="py-2 underline-offset-4 hover:underline">{name}</a>)}</nav>
        <a href="#check" className="inline-flex min-h-11 items-center rounded-xl bg-leaf px-4 font-medium text-white hover:bg-leafy"><span className="mid">Check a message</span></a>
      </header>

      <main id="top">
        <section className="relative -mt-18 grid lg:min-h-[54rem] lg:grid-cols-[1fr_1.12fr]">
          <div className="flex flex-col justify-center px-4 lg:sticky lg:top-0 lg:h-[54rem] pb-10 pt-28 sm:px-6 lg:pl-[max(1.5rem,calc((100vw-72rem)/2))] lg:pr-10">
            <h1 className="text-[3.4rem] sm:text-7xl xl:text-[5.4rem]"><span data-rise className="block">You said it.</span><span data-rise className="block">Did they hear it?</span></h1>
            <p data-rise className="mt-6 max-w-[29rem] text-xl leading-snug text-soft">Paste your message and their reply. See which amounts, dates and order numbers survived, even when AI rewrote it.</p>
            <p data-rise className="mt-7 hidden lg:block"><a href="#check" className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-beak py-1.5 pl-5 pr-1.5 font-medium text-white hover:bg-[#b52f13]"><span className="mid">Try the sample complaint</span> <ArrowIcon /></a></p>
            <p data-rise className="mt-7 max-w-[29rem] text-soft">Free. No sign-up. We never save your text.</p>
          </div>
          <div className="grain relative flex items-center justify-center overflow-clip px-3 pb-24 pt-10 sm:px-8 lg:rounded-bl-[5rem] lg:pb-28 lg:pt-28">
            <div className="absolute inset-0"><Lane className="sticky top-0 block h-full max-h-[54rem] w-full" /></div> {/* the street stays still while a long result scrolls */}
            <div className="relative z-10 w-full max-w-[34rem]"><Checker /></div>
            <div data-fallen className="absolute bottom-3 left-5 w-20 rotate-12 sm:left-10 sm:w-24 lg:bottom-20"><DatePage className="w-full" /></div>
          </div>
        </section>
        <HowItWorks />
        <Research />
        <SpotTheTrap />
        <Uses />
        <WhereItBroke />
      </main>

      <footer className="on-dark overflow-hidden bg-plum text-white">
        <div className="mx-auto max-w-[75rem] px-4 pt-20 sm:px-6">
          <h2 className="text-5xl sm:text-7xl">Kaha, said. Suna, heard.</h2>
          <p className="mt-5 max-w-xl text-lg text-[#ecd9e2]">Made by Gaurav Sharma for IRYS Prove &amp; Build. The samples are made up. The research numbers are real, and anyone can check them.</p>
          <p className="mt-6 flex flex-wrap gap-x-7 gap-y-3">{[...LINKS, ["Code and data on GitHub", REPO]].map(([name, to]) => <a key={to} href={to} className="py-1 underline underline-offset-4">{name}</a>)}</p>
          <Stickers />
        </div>
      </footer>
    </>
  );
}
