"use client";
import { useState, useTransition } from "react";
import { CalendarPlus, Lightbulb, Trash2 } from "lucide-react";
import { addIdea, removeIdea, scheduleIdea } from "@/app/actions";
import { iso } from "@/lib/ui";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function IdeasList({ ideas }: { ideas: string[] }) {
  const [text, setText] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <header>
        <h1 className="text-xl font-semibold tracking-tight">Ideas</h1>
        <p className="text-sm text-muted-foreground">Topics without a date yet. Pick a day to turn one into a draft for every platform.</p>
      </header>

      <form
        className="flex gap-2"
        onSubmit={(ev) => {
          ev.preventDefault();
          const t = text;
          setText("");
          start(() => addIdea(t));
        }}
      >
        <Input placeholder="e.g. 5 Figma plugins I use every day" value={text} onChange={(ev) => setText(ev.target.value)} aria-label="New idea" className="h-9" />
        <Button type="submit" disabled={!text.trim() || pending}>Add idea</Button>
      </form>

      {ideas.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
          <Lightbulb className="size-6 text-muted-foreground" aria-hidden />
          <p className="font-medium">No ideas yet</p>
          <p className="text-sm text-muted-foreground">Add one above, or ask Claude for ten ideas.</p>
        </div>
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {ideas.map((idea, i) => (
            <li key={`${i}-${idea}`} className="flex items-center gap-2 py-2 pr-2 pl-4 text-sm">
              <span className="min-w-0 flex-1">{idea}</span>
              <Popover>
                <PopoverTrigger render={<Button variant="outline" size="sm" disabled={pending} />}>
                  <CalendarPlus className="size-4" aria-hidden /> Schedule
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar mode="single" weekStartsOn={1} disabled={{ before: new Date() }} onSelect={(d) => d && start(() => scheduleIdea(i, iso(d)))} />
                </PopoverContent>
              </Popover>
              <DeleteIdea idea={idea} disabled={pending} onConfirm={() => start(() => removeIdea(i))} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Red delete button that asks before removing an idea (deleting can't be undone from the app). */
function DeleteIdea({ idea, disabled, onConfirm }: { idea: string; disabled: boolean; onConfirm: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
        aria-label={`Delete idea: ${idea}`}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="size-4" />
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this idea?</AlertDialogTitle>
            <AlertDialogDescription className="line-clamp-4">“{idea}”</AlertDialogDescription>
            <AlertDialogDescription>It will be removed from your ideas. This can’t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep idea</AlertDialogCancel>
            <Button
              className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
            >
              Delete idea
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
