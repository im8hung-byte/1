import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { CASSETTE_PHOTO } from "@/lib/catalog";

export const Route = createFileRoute("/practice")({ component: PracticePage });

const QUESTIONS = [
  {
    q: "Where does the bolt go?",
    options: ["On the face", "In the edge"],
    answer: 1,
    why: "The face stays a face. The bolt is in the edge.",
  },
  {
    q: "How wide is one bay?",
    options: ["50 inches", "98 inches", "3½ inches"],
    answer: 0,
    why: "Fifty wide. Ninety-eight tall. Three and a half thick.",
  },
  {
    q: "What does the roof do to a wall piece?",
    options: ["It cuts into it", "It sits on top, with its own sides"],
    answer: 1,
    why: "The roof is added. It does not cut a cassette.",
  },
] as const;

type Kind = "Solid" | "Glass" | "Door";
const WALL: Kind[] = ["Solid", "Glass", "Door", "Solid", "Solid"];
const PHOTO: Record<Kind, string> = {
  Solid: CASSETTE_PHOTO.SO,
  Glass: CASSETTE_PHOTO.GL,
  Door: CASSETTE_PHOTO.DR,
};

function PracticePage() {
  const [known, setKnown] = useState(false);
  const [repaired, setRepaired] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [grown, setGrown] = useState(false);
  const done = known && repaired && quiet && grown;

  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm text-[#6d645b]">Learn</p>
        <h1 className="mt-3 text-[clamp(40px,6vw,64px)] leading-[1.02]">Learn the piece until it is yours.</h1>
        <p className="mt-6 text-lg leading-8">
          A timber piece you can carry, know, repair, and add to. Do it here, with no tools. The shop can still make the pieces. The understanding stays with you.
        </p>

        <NameIt onDone={() => setKnown(true)} done={known} />
        {known ? <Repair quiet={false} onDone={() => setRepaired(true)} done={repaired} /> : null}
        {repaired ? <Repair quiet onDone={() => setQuiet(true)} done={quiet} /> : null}
        {quiet ? <Grow onDone={() => setGrown(true)} done={grown} /> : null}

        {done ? (
          <section className="mt-16 border-t border-[#e4ddd2] pt-10">
            <p className="text-sm text-[#6d645b]">Yours</p>
            <h2 className="mt-2 text-3xl">You can do this again without the page.</h2>
            <p className="mt-4 text-lg leading-8">
              Hold the load. Find the piece. Take it out. Fit the same bay. Add the next room when the family needs it. That is the privilege. It is not a duty, and it is not a finished permit. The parish is still the parish. This site does not take a card.
            </p>
            <p className="mt-8 flex flex-wrap gap-6 text-sm">
              <Link to="/help" className="bg-[#1d1d1f] px-5 py-3 text-white">Read the rest</Link>
              <Link to="/showroom" className="px-5 py-3 underline">Try it on a wall</Link>
            </p>
          </section>
        ) : null}
      </div>
    </Shell>
  );
}

function NameIt({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [step, setStep] = useState(0);
  const [note, setNote] = useState("Three things. If you can say them, the repair can start.");
  const item = QUESTIONS[step];

  function choose(index: number) {
    if (!item || done) return;
    if (index !== item.answer) {
      setNote("Not that. Look again.");
      return;
    }
    if (step + 1 >= QUESTIONS.length) {
      setNote(item.why);
      onDone();
      return;
    }
    setNote(item.why);
    setStep(step + 1);
  }

  return (
    <section className="mt-16 border-t border-[#e4ddd2] pt-10">
      <p className="text-sm text-[#6d645b]">1 · Name it</p>
      <h2 className="mt-2 text-3xl">{done ? "You can say what it is." : item?.q}</h2>
      <p className="mt-4 text-lg leading-8">{note}</p>
      {done ? null : (
        <div className="mt-6 flex flex-wrap gap-3">
          {item?.options.map((option, index) => (
            <button key={option} type="button" className="border border-[#2a241e] px-4 py-3 text-sm" onClick={() => choose(index)}>
              {option}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Repair({ quiet, onDone, done }: { quiet: boolean; onDone: () => void; done: boolean }) {
  const [bays, setBays] = useState<Array<Kind | null>>(WALL);
  const [held, setHeld] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [spare, setSpare] = useState<Kind | null>(null);
  const [clean, setClean] = useState(true);
  const [note, setNote] = useState(quiet ? "Same wall. No instructions. Hold, then the door, then out, then the new piece." : "Hold the load before a piece comes out.");

  function reset(message: string) {
    setBays(WALL);
    setHeld(false);
    setPicked(null);
    setSpare(null);
    setClean(true);
    setNote(message);
  }

  function miss(message: string) {
    setClean(false);
    setNote(message);
  }

  function hold() {
    if (done || held) return;
    setHeld(true);
    setNote(quiet ? "The load is held." : "The load is held. Now choose the door.");
  }

  function pick(index: number) {
    if (done) return;
    if (!held) return miss("It is still holding the house. Support it first, the way you would a car.");
    if (spare) return miss("The bay is empty. Fit the new piece.");
    if (bays[index] !== "Door") return miss("Find the door. That is the piece coming out.");
    setPicked(index);
    setNote(quiet ? "The door." : "The door. Take it out.");
  }

  function takeOut() {
    if (done) return;
    if (!held) return miss("Support it first.");
    if (picked == null || bays[picked] == null) return miss("Choose the door first.");
    const piece = bays[picked];
    const next = [...bays];
    next[picked] = null;
    setBays(next);
    setSpare(piece);
    setNote(quiet ? "It is out." : "It is out. It can be a fence. Fit a solid piece in the empty bay.");
  }

  function fit() {
    if (done) return;
    if (picked == null || spare == null) return miss("Take the door out first.");
    const next = [...bays];
    next[picked] = "Solid";
    setBays(next);
    setSpare(null);
    if (clean) {
      setNote(quiet ? "That is the reflex starting." : "The bay is full again. Now do it once with the words put away.");
      onDone();
      return;
    }
    reset(quiet ? "Again, from memory. One wrong step sends you back." : "Again. Hold, then the door, then out, then the new piece.");
  }

  return (
    <section className="mt-16 border-t border-[#e4ddd2] pt-10">
      <p className="text-sm text-[#6d645b]">{quiet ? "3 · From memory" : "2 · Repair it"}</p>
      <h2 className="mt-2 text-3xl">{done ? (quiet ? "You did it without the words." : "The piece is back in.") : quiet ? "The same repair. Remember the order." : "Hold it. Then the piece."}</h2>
      <p className="mt-4 text-lg leading-8">{note}</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {bays.map((bay, index) => (
          <button
            key={index}
            type="button"
            onClick={() => pick(index)}
            className={`h-44 w-24 shrink-0 overflow-hidden border ${picked === index ? "border-[#2a241e] ring-2 ring-[#2a241e]" : "border-[#cfc6ba]"} ${bay ? "bg-[#f7f4ef]" : "bg-[#fffdf8]"}`}
          >
            {bay ? <img src={PHOTO[bay]} alt={bay} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-xs text-[#6d645b]">Empty</span>}
          </button>
        ))}
      </div>
      {spare ? <p className="mt-3 text-sm text-[#6d645b]">Set aside: {spare}. It can be a fence, or the side of the next room.</p> : null}
      {done ? null : (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="border border-[#2a241e] px-4 py-3 text-sm" onClick={hold}>{held ? "Load held" : "Hold the load"}</button>
          <button type="button" className="border border-[#2a241e] px-4 py-3 text-sm" onClick={takeOut}>Take it out</button>
          <button type="button" className="bg-[#1d1d1f] px-4 py-3 text-sm text-white" onClick={fit}>Fit a solid piece</button>
        </div>
      )}
    </section>
  );
}

function Grow({ onDone, done }: { onDone: () => void; done: boolean }) {
  const [count, setCount] = useState(1);

  function add() {
    const next = Math.min(16, count + 1);
    setCount(next);
    if (next >= 16) onDone();
  }

  const line =
    count === 1
      ? "One piece. Two people can walk it up a track. It is not a room."
      : count < 5
        ? "A wall, starting. Still one side. Not yet a place you can close."
        : count === 5
          ? "A wall of five. Five times 50, plus four joints of ⅛ inch, is 250½ inches. Circle what is left. Do not hide it."
          : count < 10
            ? "You have turned a corner. A Greenwood 3 inch square tube, 20 ft, takes the wind. The bolt goes through the tube into the edge. One stick is one corner."
            : count < 16
              ? "A room you can close. These are the lower pieces. The short ones go above, and the roof sits on top with its own sides, when you choose them."
              : "The next room. The same piece. The first room did not have to come down.";

  return (
    <section className="mt-16 border-t border-[#e4ddd2] pt-10">
      <p className="text-sm text-[#6d645b]">4 · Add the next room</p>
      <h2 className="mt-2 text-3xl">{done ? "The house grew. It did not have to be poured again." : "From one piece to the next room."}</h2>
      <p className="mt-4 text-lg leading-8">{line}</p>
      <p className="mt-2 text-sm text-[#6d645b]">{count} {count === 1 ? "piece" : "pieces"}</p>
      <div className="mt-6 flex max-w-md flex-wrap gap-2">
        {Array.from({ length: count }, (_, index) => (
          <img key={index} src={CASSETTE_PHOTO.SO} alt="" className="h-24 w-12 border border-[#2a241e] object-cover" />
        ))}
      </div>
      {done ? null : (
        <div className="mt-6 flex gap-3">
          <button type="button" className="bg-[#1d1d1f] px-4 py-3 text-sm text-white" onClick={add}>Add a piece</button>
          <button type="button" className="border border-[#2a241e] px-4 py-3 text-sm" onClick={() => setCount(Math.max(1, count - 1))}>Take one back</button>
        </div>
      )}
    </section>
  );
}
