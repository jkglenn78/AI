
import { Suspense } from "react";
import { SignInButton, SignUpButton, Show } from "@clerk/nextjs";
import {
  ArrowRightIcon,
  BarChart3Icon,
  LinkIcon,
  LockIcon,
  PencilLineIcon,
  ScissorsIcon,
  ZapIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: ZapIcon,
    title: "Instant short links",
    description:
      "Paste a long URL and get a clean, shareable short link in a single click.",
  },
  {
    icon: PencilLineIcon,
    title: "Custom slugs",
    description:
      "Pick a memorable slug so your links are easy to read, remember, and trust.",
  },
  {
    icon: BarChart3Icon,
    title: "Manage in one place",
    description:
      "Keep every link in your personal dashboard and update or remove them anytime.",
  },
  {
    icon: LockIcon,
    title: "Private by default",
    description:
      "Your links belong to your account. Secure sign-in keeps them yours alone.",
  },
];

const steps = [
  {
    title: "Sign up for free",
    description: "Create your account in seconds — no credit card required.",
  },
  {
    title: "Paste your URL",
    description: "Drop in any long link and optionally choose a custom slug.",
  },
  {
    title: "Share anywhere",
    description: "Copy your short link and share it in posts, emails, or chats.",
  },
];

const faqs = [
  {
    question: "Is it free to use?",
    answer:
      "Yes. Creating an account and shortening links is free, with no credit card required.",
  },
  {
    question: "Can I choose my own short link?",
    answer:
      "Yes. When you create a link you can pick a custom slug so it is easy to remember.",
  },
  {
    question: "Who can see my links?",
    answer:
      "Your links are tied to your account and can only be managed by you after you sign in.",
  },
  {
    question: "Can I edit or delete a link later?",
    answer:
      "Absolutely. Update the destination or remove a link anytime from your dashboard.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-4 py-20 text-center sm:py-28">
        <Badge variant="secondary">
          <LinkIcon data-icon="inline-start" />
          Simple. Fast. Yours.
        </Badge>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Make long links short and shareable
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          Turn unwieldy URLs into clean, memorable links. Create, manage, and
          share them from one simple dashboard.
        </p>
        <Suspense>
        <Show when="signed-out">
          <div className="flex flex-col gap-3 sm:flex-row">
            <SignUpButton mode="modal">
              <Button size="lg">
                Get started free
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </SignUpButton>
            <SignInButton mode="modal">
              <Button size="lg" variant="outline">
                Sign in
              </Button>
            </SignInButton>
          </div>
        </Show>
        </Suspense>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need to share smarter
          </h2>
          <p className="max-w-xl text-muted-foreground">
            A focused set of tools for creating and managing short links.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, description }) => (
            <Card key={title}>
              <CardHeader>
                <Icon className="text-primary" />
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            How it works
          </h2>
          <p className="max-w-xl text-muted-foreground">
            From long URL to short link in three steps.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map(({ title, description }, index) => (
            <Card key={title}>
              <CardHeader>
                <Badge className="w-fit">Step {index + 1}</Badge>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      <section className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-20">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Quick answers to common questions.
          </p>
        </div>
        <Accordion defaultValue={[faqs[0].question]}>
          {faqs.map(({ question, answer }) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <Suspense>
      <Show when="signed-out">
        <section className="mx-auto w-full max-w-4xl px-4 pb-24">
          <Card>
            <CardHeader className="items-center text-center">
              <ScissorsIcon className="text-primary" />
              <CardTitle className="text-2xl">
                Ready to shorten your first link?
              </CardTitle>
              <CardDescription>
                Join now and start sharing cleaner links today.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <SignUpButton mode="modal">
                <Button size="lg">
                  Create your free account
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              </SignUpButton>
            </CardContent>
          </Card>
        </section>
      </Show>
      </Suspense>

      <Separator />

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-center gap-2 px-4 py-8 text-sm text-muted-foreground">
        <LinkIcon />
        <span>Link Shortener</span>
      </footer>
    </main>
  );
}
