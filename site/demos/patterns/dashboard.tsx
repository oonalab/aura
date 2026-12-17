"use client";

import { announce } from "@oona/aura/announce";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AuraAxis, AuraBars } from "@/lib/aura/charts";
import { AuraMeter } from "@/lib/aura/meter";
import { AuraNumber } from "@/lib/aura/number";
import { AuraStat } from "@/lib/aura/stat";
import { AuraWork } from "@/lib/aura/work";

const EVERY_MS = 4000;
const FETCH_MS = 1200;
// A reading that lands sooner than this never shows the pending fill.
const SHOW_AFTER_MS = 300;
const GOAL = 24;
const COMPACT: Intl.NumberFormatOptions = { notation: "compact", maximumFractionDigits: 1 };
// Fourteen days, 24 November to 7 December. The axis labels every other day.
const DATES = Array.from({ length: 14 }, (_, i) => (i < 7 ? `${24 + i} Nov` : `${i - 6} Dec`));
const AXIS = DATES.map((date, i) => (i % 2 ? "" : date.split(" ")[0]));

interface Snapshot {
  reach: number;
  watchHours: number;
  followers: number;
  saves: number;
  posts: number;
  days: number[];
}

const FIRST: Snapshot = {
  reach: 48210,
  watchHours: 1284,
  followers: 312,
  saves: 1906,
  posts: 17,
  days: [2.1, 2.6, 3.4, 2.2, 2.8, 4.1, 3.6, 2.4, 2.9, 3.1, 2.7, 3.8, 4.4, 1.2].map((k) => k * 1000),
};

/** Stands in for your API: each call returns the next reading, a little higher than the last. */
function next(now: Snapshot, tick: number): Snapshot {
  const grow = (value: number, by: number) => Math.round(value + by * (0.6 + ((tick * 7919) % 10) / 10));
  const days = [...now.days];
  days[days.length - 1] = grow(days[days.length - 1], 420);
  return {
    reach: grow(now.reach, 900),
    watchHours: grow(now.watchHours, 14),
    followers: grow(now.followers, 6),
    saves: grow(now.saves, 31),
    posts: Math.min(GOAL, now.posts + (tick % 3 === 2 ? 1 : 0)),
    days,
  };
}

const time = (date: Date) => date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

export default function Dashboard() {
  const [data, setData] = useState(FIRST);
  const [tick, setTick] = useState(0);
  const [pending, setPending] = useState(false);
  const [paused, setPaused] = useState(false);
  const [updated, setUpdated] = useState("");
  const [approved, setApproved] = useState(false);

  // Refresh on a timer. A fetch is not the agent: no mark, no words. The values that are
  // changing take the pending fill once the fetch is slow, then the numbers roll.
  useEffect(() => {
    if (paused) return;
    const slow = setTimeout(() => setPending(true), EVERY_MS - FETCH_MS + SHOW_AFTER_MS);
    const land = setTimeout(() => {
      setData((now) => next(now, tick + 1));
      setTick(tick + 1);
      setUpdated(time(new Date()));
      setPending(false);
    }, EVERY_MS);
    return () => {
      clearTimeout(slow);
      clearTimeout(land);
    };
  }, [paused, tick]);

  useEffect(() => setUpdated(time(new Date())), []);

  function approve() {
    setApproved(true);
    announce("Thursday's reel is scheduled for 18:00.");
  }

  const today = data.days.length - 1;
  const fill = pending ? "aura-pending" : undefined;
  return (
    <div className="aura-raised flex w-full flex-col gap-3 p-3 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3 px-1 pb-1">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold tracking-tight">This week</h3>
          <p className="text-[13px] text-muted-foreground">{paused ? "Paused" : `Updated ${updated}`}</p>
        </div>
        <Button variant="secondary" size="sm" className="rounded-full" onClick={() => {
            setPaused(!paused);
            setPending(false);
          }} aria-pressed={paused}>
          {paused ? <Play /> : <Pause />}
          {paused ? "Resume updates" : "Pause updates"}
        </Button>
      </header>

      {/* The one lit thing: the agent asks. Scheduling publishes, so the answer opens a confirm step. */}
      <section
        aria-label="Waiting on you"
        data-beam="breathe"
        data-busy={!approved || undefined}
        className="aura-panel aura-beam flex min-h-16 flex-wrap items-center gap-3 p-3"
      >
        {approved ? (
          <>
            <span className="rounded-md border px-2 py-0.5 text-xs font-medium text-muted-foreground">Scheduled</span>
            <p className="text-[14px]">Thursday's reel goes out at 18:00.</p>
          </>
        ) : (
          <AuraWork work={{ state: "waiting", say: "Thursday's reel is cut and captioned. Schedule it for 18:00?" }} className="w-full">
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" className="rounded-full">
                  Schedule…
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Schedule Thursday's reel?</DialogTitle>
                  <DialogDescription>It goes out to Instagram on Thursday at 18:00. You can move or cancel it until then.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="ghost">Cancel</Button>
                  </DialogClose>
                  <Button onClick={approve}>Schedule for 18:00</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </AuraWork>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-busy={pending}>
        <AuraStat label="Reach" value={data.reach} format={COMPACT} verdict="+12%" note="vs last week" className={fill} />
        <AuraStat label="Watch hours" value={data.watchHours} verdict="+4%" note="vs last week" className={fill} />
        <AuraStat label="New followers" value={data.followers} verdict="+38" note="this week" className={fill} />
        <AuraStat label="Saves" value={data.saves} format={COMPACT} verdict="+9%" note="vs last week" className={fill} />
      </div>

      <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
        <section aria-label="Reach per day" className="aura-panel flex flex-col gap-3 p-4">
          <p className="aura-label">Reach per day</p>
          <AuraBars
            values={data.days}
            label={`Reach per day for 14 days; today so far is ${data.days[today].toLocaleString("en-US")}.`}
            usual={[2400, 3400]}
            strong={[today]}
            names={DATES.map((date, i) => (i === today ? "Today" : date))}
            format={(v) => v.toLocaleString("en-US")}
          />
          <AuraAxis labels={AXIS} />
        </section>
        <section aria-label="Posting goal" className="aura-panel flex flex-col justify-between gap-4 p-4">
          <p className="aura-label">Posting goal</p>
          <p className="flex items-baseline gap-1.5">
            <AuraNumber value={data.posts} className="text-3xl" />
            <span className="aura-num text-muted-foreground">/ {GOAL}</span>
          </p>
          <AuraMeter value={data.posts / GOAL} label={`${data.posts} of ${GOAL} posts this month`} />
          <p className="text-[13px] text-muted-foreground">Posts this month</p>
        </section>
      </div>
    </div>
  );
}
