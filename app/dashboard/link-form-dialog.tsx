"use client";

import { useState, useTransition } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import type { Link } from "@/db/schema";
import { createLink, updateLink } from "./actions";

type LinkFormProps = {
  link?: Link;
  onDone: () => void;
};

function LinkForm({ link, onDone }: LinkFormProps) {
  const [originalUrl, setOriginalUrl] = useState(link?.originalUrl ?? "");
  const [shortCode, setShortCode] = useState(link?.shortCode ?? "");
  const [title, setTitle] = useState(link?.title ?? "");
  const [isActive, setIsActive] = useState(link?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const values = { originalUrl, shortCode, title, isActive };
      const result = link
        ? await updateLink({ id: link.id, ...values })
        : await createLink(values);
      if (result.success) {
        onDone();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
          <Input
            id="originalUrl"
            type="url"
            required
            placeholder="https://example.com/a/very/long/url"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            aria-invalid={error ? true : undefined}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="shortCode">Short code</FieldLabel>
          <Input
            id="shortCode"
            required={!!link}
            placeholder={link ? undefined : "Leave blank to generate one"}
            value={shortCode}
            onChange={(e) => setShortCode(e.target.value)}
          />
          <FieldDescription>
            3–32 letters, numbers, hyphens or underscores.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="title">Title (optional)</FieldLabel>
          <Input
            id="title"
            maxLength={255}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
        <Field orientation="horizontal">
          <Switch
            id="isActive"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
          <FieldLabel htmlFor="isActive">Active</FieldLabel>
        </Field>
        {error ? <FieldError>{error}</FieldError> : null}
        <DialogFooter>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {link ? "Save changes" : "Create link"}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  );
}

export function LinkFormDialog({ link }: { link?: Link }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {link ? (
        <DialogTrigger
          render={<Button variant="ghost" size="icon-sm" />}
          aria-label="Edit link"
        >
          <PencilIcon />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{link ? "Edit link" : "Create link"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Update the destination, short code, or status."
              : "Shorten a URL with an optional custom short code."}
          </DialogDescription>
        </DialogHeader>
        <LinkForm link={link} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
