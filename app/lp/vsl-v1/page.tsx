import fs from "node:fs";
import path from "node:path";
import { Eyebrow } from "@/components/elements/eyebrow";
import { LeadQualifier } from "@/components/elements/lead-qualifier-modal";
import { ButtonLink } from "@/components/elements/button";
import Script from "next/script";
import { HeroCenteredWithDemo } from "@/components/sections/hero-centered-with-demo";
import { HeroLeftAlignedWithPhoto } from "@/components/sections/hero-left-aligned-with-photo";
import { FooterWithLinksAndSocialIcons } from "@/components/sections/footer-with-links-and-social-icons";
import { PreserveQueryParams } from "@/components/elements/preserve-query-params";
import { Wallpaper } from "@/components/elements/wallpaper";
import { Screenshot } from "@/components/elements/screenshot";
import { LoopVideo } from "@/components/elements/loop-video";
import { Section } from "@/components/elements/section";
import { PricingMultiTier, Plan } from "@/components/sections/pricing-multi-tier";
import { PlanComparisonTable } from "@/components/sections/plan-comparison-table";
import { FeaturesThreeColumn, Feature } from "@/components/sections/features-three-column";
import { FeatureThreeColumnWithDemos, Features as FeaturesThreeColumnWithDemos } from "@/components/sections/features-three-column-with-demos";
import { FeaturesStackedAlternatingWithDemos, Feature as FeatureStacked } from "@/components/sections/features-stacked-alternating-with-demos";
import { FeaturesWithLargeDemo, Feature as LargeDemoFeature } from "@/components/sections/features-with-large-demo";
import { MagnifyingGlassIcon } from "@/components/icons/magnifying-glass-icon";
import { ChatBubbleCircleIcon } from "@/components/icons/chat-bubble-circle-icon";
import { ChartLineIcon } from "@/components/icons/chart-line-icon";
import { UiLayoutIcon } from "@/components/icons/ui-layout-icon";
import { LightingBoltIcon } from "@/components/icons/lighting-bolt-icon";
import { TargetIcon } from "@/components/icons/target-icon";
import { MicrophoneIcon } from "@/components/icons/microphone-icon";
import { CalendarIcon } from "@/components/icons/calendar-icon";
import { ClockIcon } from "@/components/icons/clock-icon";
import { KickbordPricing } from "@/components/sections/kickbord-pricing";
import { ClientSuccess } from "@/components/sections/client-success";
import { FadeInSection } from "@/components/elements/fade-in-section";
import { MapPinIcon } from "@/components/icons/map-pin-icon";
import { StarIcon } from "@/components/icons/star-icon";
import { BellIcon } from "@/components/icons/bell-icon";
import { FloatingVideo } from "@/components/elements/floating-video";
import { BookingCalendar } from "@/components/elements/booking-calendar";
import { Suspense } from "react";

type SP = Record<string, string | string[] | undefined>

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const HERO_COPY = {
    default: {
        headline: "Turn your Google Business Profile into your next customer’s first choice.",
        subheadline: "Make it easier for local customers to find you, trust you, and take the next step—with a stronger profile and a review process that runs automatically.",
    },
    gbp: {
        headline: "Fresh reviews after every job, without you asking.",
        subheadline: "Every finished job gets a review request, every review gets a reply in your voice, and your profile stays active every month. Book a call and your profile audit will be done before we talk.",
    },
}

export default async function VslV1({ searchParams }: { searchParams: Promise<SP> }) {
    const sp = await searchParams
    const hero = first(sp.h) === "gbp" ? HERO_COPY.gbp : HERO_COPY.default

    const baselineImg = "/images/3cab-maps-baseline.png"
    const currentImg = "/images/3cab-maps-now-december.png"
    const publicDir = path.join(process.cwd(), "public")
    const mapsComparison =
        fs.existsSync(path.join(publicDir, baselineImg)) &&
        fs.existsSync(path.join(publicDir, currentImg))
            ? { baselineSrc: baselineImg, currentSrc: currentImg }
            : null

    return (
        <div>
            <PreserveQueryParams />
            <div className="w-full flex items-center justify-center my-6">
                <img src="/logos/kb-icon-white.png"  className="h-16 not-dark:hidden" alt="Kickbord Logo" />
                <img src="/logos/kb-icon-blk.png"  className="h-16  dark:hidden" alt="Kickbord Logo" />
            </div>
            <HeroCenteredWithDemo
                        eyebrow={<Eyebrow>Marketing for home service businesses</Eyebrow>}
                        headline={hero.headline}
                        subheadline={<p>{hero.subheadline}</p>}
                      
                        demo={
                         <>                           
                          <Script src="https://fast.wistia.com/embed/91avpg3417.js" async type="module" />
                          <wistia-player
                              media-id="91avpg3417"
                              aspect="1.7777777777777777"
                              className="w-full h-full"
                            />
                          
                          </>
                        }
                        footer={<LeadQualifier  />}
            />
           

            <FeaturesWithLargeDemo
              eyebrow="Google Business Profile &amp; reputation"
              headline="Climb to the top of local search, and stay there."
              subheadline="We start with a full audit of your Google Business Profile, fix what&rsquo;s holding it back, then keep it maintained every month so you keep outranking the competition."
              demo={
                <Screenshot wallpaper="green" placement="bottom">
                  <LoopVideo
                    name="gbp-demo"
                    label="A Google Business Profile gets audited, fixed, and starts collecting and answering reviews automatically"
                  />
                </Screenshot>
              }
              features={
                <>
                  <LargeDemoFeature
                    icon={<MagnifyingGlassIcon />}
                    headline="Profile audit"
                    subheadline={<p>We review your categories, services, photos, hours, and ranking across your service area, and fix every gap.</p>}
                  />
                  <LargeDemoFeature
                    icon={<ChatBubbleCircleIcon />}
                    headline="Ongoing reputation management"
                    subheadline={<p>Review requests go out after every job, every review gets a reply, and you hear about a bad one right away.</p>}
                  />
                  <LargeDemoFeature
                    icon={<ChartLineIcon />}
                    headline="Rank higher every month"
                    subheadline={<p>Fresh posts, photos, and reviews keep your profile active, so you keep moving up in search and the map pack.</p>}
                  />
                </>
              }
            />

            <FeaturesWithLargeDemo
              eyebrow="New website"
              headline="A website that turns visitors into booked jobs."
              subheadline="Customers check your site before they call. We build you a fast, modern site that earns their trust and makes it easy to reach you."
              demo={
                <Screenshot wallpaper="blue" placement="bottom">
                  <LoopVideo
                    name="website-demo"
                    label="A new contractor website with a chat widget capturing a lead"
                  />
                </Screenshot>
              }
              features={
                <>
                  <LargeDemoFeature
                    icon={<UiLayoutIcon />}
                    headline="Built for your business"
                    subheadline={<p>A custom design that matches your brand, not a generic template.</p>}
                  />
                  <LargeDemoFeature
                    icon={<LightingBoltIcon />}
                    headline="Fast and mobile-first"
                    subheadline={<p>Loads quickly and looks great on phones, where most of your customers find you.</p>}
                  />
                  <LargeDemoFeature
                    icon={<TargetIcon />}
                    headline="Made to convert"
                    subheadline={<p>Clear calls to action, click-to-call, and online booking turn visits into jobs.</p>}
                  />
                </>
              }
            />

            <FeaturesWithLargeDemo
              eyebrow="AI fallback receptionist"
              headline="Never miss a call again."
              subheadline="When you&rsquo;re on a job or after hours, our AI receptionist picks up, so every caller gets an answer and every lead gets captured."
              demo={
                <Screenshot wallpaper="purple" placement="bottom">
                  <LoopVideo
                    name="receptionist-demo"
                    label="A missed call rolls to the AI receptionist, which captures the caller's details and texts them to the owner"
                  />
                </Screenshot>
              }
              features={
                <>
                  <LargeDemoFeature
                    icon={<MicrophoneIcon />}
                    headline="Answers when you can&rsquo;t"
                    subheadline={<p>Calls you miss roll over to the AI, which greets callers by your business name and handles the conversation.</p>}
                  />
                  <LargeDemoFeature
                    icon={<CalendarIcon />}
                    headline="Captures and books the job"
                    subheadline={<p>It collects the caller&rsquo;s details and what they need, and can book them straight onto your calendar.</p>}
                  />
                  <LargeDemoFeature
                    icon={<ClockIcon />}
                    headline="Covers you 24/7"
                    subheadline={<p>Nights, weekends, and busy days are covered, and you get a summary of every call.</p>}
                  />
                </>
              }
            />
            <ClientSuccess mapsComparison={mapsComparison} />
            <Section
              className="overflow-hidden"
              eyebrow="Results"
              headline="Proof it works."
              subheadline="Results from businesses running on the platform behind Kickbord. Results vary by market and industry."
            >
              
              <iframe
                src="https://www.merchynt.com/customer-stories-iframe"
                title="Customer stories"
                width="100%"
                height="3000"
                frameBorder={0}
                style={{ border: "none", overflow: "hidden" }}
                allowFullScreen
              />
            </Section>
           
            <FadeInSection delay={100}>
              <FeaturesStackedAlternatingWithDemos
                eyebrow="How it works"
                headline="From kickoff to live in three steps."
                features={
                  <>
                    <FeatureStacked
                      headline="Step 1 — Demo Call (20 Mins)"
                      subheadline={<p>We start by understanding your business, your customers, and your goals. This shapes every decision that follows.</p>}
                      cta={<ButtonLink href="#lead-qualifier" size="lg">Start here</ButtonLink>}
                      demo={
                        <img
                          src="/images/zoom-call.png"
                          alt=""
                          width={1500}
                          height={1240}
                        />
                      }
                    />
                    <FeatureStacked
                      headline="Step 2 — Build &amp; Configure (7-10 Days)"
                      subheadline={<p>We build your website, configure your AI agent, or execute your campaign strategy — fast, with full transparency.</p>}
                      cta={<ButtonLink href="#lead-qualifier" size="lg">See the process</ButtonLink>}
                      demo={
                        <img
                          src="/images/build.png"
                          alt=""
                          width={1500}
                          height={1240}
                        />
                      }
                    />
                    <FeatureStacked
                      headline="Step 3 — Launch &amp; Optimize (Ongoing)"
                      subheadline={<p>Your deliverable goes live with performance checks and a clear handoff. We stay available for questions and iteration.</p>}
                      cta={<ButtonLink href="#lead-qualifier" size="lg">Get started</ButtonLink>}
                      demo={
                        <img
                          src="/images/review.png"
                          alt=""
                          width={1500}
                          height={1240}
                        />
                      }
                    />
                  </>
                }
              />
            </FadeInSection>

            <KickbordPricing ctaHref="#lead-qualifier" />
            <FooterWithLinksAndSocialIcons 
              links={
                <div className="flex flex-wrap justify-center gap-6 text-sm text-olive-600">
                  <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-olive-900">Privacy</a>
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-olive-900">Terms</a>
                  <a href="/security" target="_blank" rel="noopener noreferrer" className="hover:text-olive-900">Security</a>
                </div>
              }
              fineprint="© 2026 Kickbord. All rights reserved."
            />
        </div>
    );
}