"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Swords, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TagCombobox } from "@/components/tag-combobox";
import { resolveTag, type Tag } from "@/lib/tags";

export function CompareForm({
  tags,
  initialA,
  initialB,
}: {
  tags: Tag[];
  initialA: string;
  initialB: string;
}) {
  const [a, setA] = useState<Tag | null>(resolveTag(initialA, tags));
  const [b, setB] = useState<Tag | null>(resolveTag(initialB, tags));
  const router = useRouter();
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!a || !b) return;
    start(() => router.push(`/compare?a=${a.value}&b=${b.value}`));
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto]">
      <TagCombobox tags={tags} value={a} onChange={setA} placeholder="First topic — e.g. React" />
      <div className="flex justify-center text-ink-dim">
        <Swords className="h-4 w-4" />
      </div>
      <TagCombobox tags={tags} value={b} onChange={setB} placeholder="Second topic — e.g. Vue" />
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={pending || !a || !b}
        className="px-6 text-base font-semibold"
      >
        {pending ? "Comparing…" : "Compare"} <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
