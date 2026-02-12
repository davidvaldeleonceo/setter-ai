import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Zap,
  MessageSquare,
  Calendar,
  BarChart3,
  ArrowRight,
  Bot,
  Users,
  Bell,
  FileText,
  CheckCircle2,
  Star,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");

  const features = [
    {
      icon: MessageSquare,
      title: t("features.whatsapp.title"),
      description: t("features.whatsapp.description"),
    },
    {
      icon: Bot,
      title: t("features.ai.title"),
      description: t("features.ai.description"),
    },
    {
      icon: BarChart3,
      title: t("features.pipeline.title"),
      description: t("features.pipeline.description"),
    },
    {
      icon: Calendar,
      title: t("features.calendar.title"),
      description: t("features.calendar.description"),
    },
    {
      icon: Users,
      title: t("features.team.title"),
      description: t("features.team.description"),
    },
    {
      icon: Bell,
      title: t("features.notifications.title"),
      description: t("features.notifications.description"),
    },
    {
      icon: FileText,
      title: t("features.forms.title"),
      description: t("features.forms.description"),
    },
    {
      icon: Zap,
      title: t("features.followUps.title"),
      description: t("features.followUps.description"),
    },
  ];

  const steps = [
    {
      step: "01",
      title: t("howItWorks.step1.title"),
      description: t("howItWorks.step1.description"),
    },
    {
      step: "02",
      title: t("howItWorks.step2.title"),
      description: t("howItWorks.step2.description"),
    },
    {
      step: "03",
      title: t("howItWorks.step3.title"),
      description: t("howItWorks.step3.description"),
    },
    {
      step: "04",
      title: t("howItWorks.step4.title"),
      description: t("howItWorks.step4.description"),
    },
  ];

  const testimonials = [
    {
      name: t("testimonials.t1.name"),
      role: t("testimonials.t1.role"),
      quote: t("testimonials.t1.quote"),
    },
    {
      name: t("testimonials.t2.name"),
      role: t("testimonials.t2.role"),
      quote: t("testimonials.t2.quote"),
    },
    {
      name: t("testimonials.t3.name"),
      role: t("testimonials.t3.role"),
      quote: t("testimonials.t3.quote"),
    },
  ];

  const pricingPlans = [
    {
      name: t("pricing.starter.name"),
      price: "$49",
      period: t("pricing.period"),
      description: t("pricing.starter.description"),
      features: [
        t("pricing.starter.f1"),
        t("pricing.starter.f2"),
        t("pricing.starter.f3"),
        t("pricing.starter.f4"),
      ],
      highlighted: false,
    },
    {
      name: t("pricing.pro.name"),
      price: "$99",
      period: t("pricing.period"),
      description: t("pricing.pro.description"),
      features: [
        t("pricing.pro.f1"),
        t("pricing.pro.f2"),
        t("pricing.pro.f3"),
        t("pricing.pro.f4"),
        t("pricing.pro.f5"),
      ],
      highlighted: true,
    },
    {
      name: t("pricing.business.name"),
      price: "$199",
      period: t("pricing.period"),
      description: t("pricing.business.description"),
      features: [
        t("pricing.business.f1"),
        t("pricing.business.f2"),
        t("pricing.business.f3"),
        t("pricing.business.f4"),
        t("pricing.business.f5"),
        t("pricing.business.f6"),
      ],
      highlighted: false,
    },
  ];

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-24 text-center sm:px-6 sm:py-32 lg:py-40">
          <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur">
            <Zap className="h-4 w-4 text-primary" />
            {t("hero.badge")}
          </div>
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {t("hero.titleStart")}{" "}
            <span className="text-primary">{t("hero.titleHighlight")}</span>
          </h1>
          <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
            {t("hero.subtitle")}
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button size="lg" className="text-base" asChild>
              <Link href={`/${locale}/auth/sign-up`}>
                {t("cta.getStarted")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-base" asChild>
              <a href="#how-it-works">{t("cta.seeHow")}</a>
            </Button>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {t("hero.benefit1")}
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {t("hero.benefit2")}
            </span>
            <span className="hidden items-center gap-1 sm:flex">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {t("hero.benefit3")}
            </span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <Badge variant="outline" className="mb-4">
              {t("features.badge")}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("features.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("features.subtitle")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="border bg-background transition-shadow hover:shadow-md"
              >
                <CardHeader className="pb-3">
                  <feature.icon className="mb-2 h-10 w-10 text-primary" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <Badge variant="outline" className="mb-4">
              {t("howItWorks.badge")}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("howItWorks.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("howItWorks.subtitle")}
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.step} className="relative text-center">
                {index < steps.length - 1 && (
                  <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-border lg:block" />
                )}
                <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                  {step.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-t bg-muted/30 py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <Badge variant="outline" className="mb-4">
              {t("pricing.badge")}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("pricing.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("pricing.subtitle")}
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {pricingPlans.map((plan) => (
              <Card
                key={plan.name}
                className={
                  plan.highlighted
                    ? "relative border-2 border-primary shadow-lg"
                    : "border"
                }
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground">
                      {t("pricing.popular")}
                    </Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={plan.highlighted ? "default" : "outline"}
                    asChild
                  >
                    <Link href={`/${locale}/auth/sign-up`}>
                      {t("cta.getStarted")}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-16 text-center">
            <Badge variant="outline" className="mb-4">
              {t("testimonials.badge")}
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("testimonials.title")}
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border">
                <CardContent className="pt-6">
                  <div className="mb-4 flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="mb-6 text-sm text-muted-foreground">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                  <div>
                    <p className="text-sm font-semibold">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-primary py-24 text-primary-foreground">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t("cta.title")}
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/80">
            {t("cta.subtitle")}
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="text-base"
              asChild
            >
              <Link href={`/${locale}/auth/sign-up`}>
                {t("cta.getStarted")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-primary-foreground/60">
            {t("cta.noCreditCard")}
          </p>
        </div>
      </section>
    </main>
  );
}
