import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { PollResults } from "@/hooks/useLivePolls";

interface PollResultsChartProps {
  results: PollResults;
  options: string[];
  pollType: string;
  showPercentages?: boolean;
}

const BAR_COLORS = [
  "hsl(var(--primary))",
  "hsl(142 71% 45%)",
  "hsl(48 96% 53%)",
  "hsl(280 67% 51%)",
  "hsl(199 89% 48%)",
  "hsl(16 85% 57%)",
  "hsl(330 80% 55%)",
  "hsl(173 80% 40%)",
];

export function PollResultsChart({ results, options, pollType, showPercentages = true }: PollResultsChartProps) {
  if (pollType === "word_cloud") {
    return <WordCloudView words={results.wordCloud || []} />;
  }

  if (pollType === "yes_no") {
    return <DonutChart results={results} options={options} />;
  }

  return <BarChart results={results} options={options} showPercentages={showPercentages} />;
}

function BarChart({ results, options, showPercentages }: { results: PollResults; options: string[]; showPercentages: boolean }) {
  const maxVotes = Math.max(...options.map((_, i) => results[i] || 0), 1);

  return (
    <div className="space-y-3">
      {options.map((option, i) => {
        const count = results[i] || 0;
        const pct = results.total > 0 ? Math.round((count / results.total) * 100) : 0;
        const width = (count / maxVotes) * 100;

        return (
          <div key={i} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium truncate max-w-[70%]">{option}</span>
              <span className="text-muted-foreground">
                {showPercentages ? `${pct}%` : ""} ({count})
              </span>
            </div>
            <div className="h-8 bg-muted/50 rounded-md overflow-hidden relative">
              <motion.div
                className="h-full rounded-md"
                style={{ backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
              />
            </div>
          </div>
        );
      })}
      <p className="text-xs text-muted-foreground text-center mt-2">
        {results.total} total vote{results.total !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

function DonutChart({ results, options }: { results: PollResults; options: string[] }) {
  const yesCount = results[0] || 0;
  const noCount = results[1] || 0;
  const total = results.total || 1;
  const yesPct = Math.round((yesCount / total) * 100);
  const noPct = 100 - yesPct;

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const yesArc = (yesPct / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
          <circle cx="100" cy="100" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="24" />
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="24"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - yesArc }}
            transition={{ type: "spring", stiffness: 60, damping: 20 }}
    strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-bold"
            key={yesPct}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            {total > 0 ? `${yesPct}%` : "—"}
          </motion.span>
          <span className="text-xs text-muted-foreground">Yes</span>
        </div>
      </div>
      <div className="flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span>{options[0] || "Yes"}: {yesCount}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-muted" />
          <span>{options[1] || "No"}: {noCount}</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{results.total} total votes</p>
    </div>
  );
}

function WordCloudView({ words }: { words: { text: string; count: number }[] }) {
  if (words.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
        Waiting for responses...
      </div>
    );
  }

  const maxCount = Math.max(...words.map((w) => w.count));
  const minSize = 14;
  const maxSize = 48;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3 min-h-[200px] p-4">
      <AnimatePresence>
        {words.slice(0, 30).map((word) => {
          const size = minSize + ((word.count / maxCount) * (maxSize - minSize));
          const colorIndex = Math.floor(Math.random() * BAR_COLORS.length);
          return (
            <motion.span
              key={word.text}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="font-bold cursor-default"
              style={{
                fontSize: `${size}px`,
                color: BAR_COLORS[colorIndex],
              }}
              title={`${word.text}: ${word.count}`}
            >
              {word.text}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
