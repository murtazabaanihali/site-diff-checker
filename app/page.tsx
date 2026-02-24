import Link from "next/link";
import { ArrowRight, Shield, Globe, Brain } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-background">
        <div className="container mx-auto px-6 py-24">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-12">
              <h1 className="text-7xl font-light tracking-tight text-foreground mb-8">
                Web Monitor
              </h1>
              <p className="text-2xl text-muted-foreground font-light leading-relaxed">
                Track website changes automatically and get AI-powered summaries
                of what matters.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link href="/monitor">
                <Button
                  size="lg"
                  className="bg-foreground hover:bg-foreground/90 text-background rounded-full px-8 py-4 text-base font-medium transition-all duration-200 hover:scale-105"
                >
                  <span>Start Monitoring</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <Link href="/status">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-border hover:border-foreground text-muted-foreground hover:text-foreground rounded-full px-8 py-4 text-base font-medium transition-all duration-200"
                >
                  Check Status
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Private Sessions</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                <span>Secure & Private</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                <span>No Account Required</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted border-t border-border">
        <div className="container mx-auto px-6 py-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-light text-foreground mb-6">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
              Get started in minutes with our simple, privacy-focused approach
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-sm border border-border">
                <Shield className="h-8 w-8 text-foreground" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-foreground">
                  Auto-Create Session
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Visit and we automatically create a secure, private session
                  for you.
                </p>
              </div>
            </div>

            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-sm border border-border">
                <Globe className="h-8 w-8 text-foreground" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-foreground">
                  Add Your URLs
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Monitor up to 8 URLs — pricing pages, docs, policies,
                  anything.
                </p>
              </div>
            </div>

            <div className="text-center space-y-6">
              <div className="mx-auto w-16 h-16 bg-background rounded-full flex items-center justify-center shadow-sm border border-border">
                <Brain className="h-8 w-8 text-foreground" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-medium text-foreground">
                  Monitor & Summarize
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get AI-powered summaries of changes, completely private to
                  you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="bg-background border-t border-border">
        <div className="container mx-auto px-6 py-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-light text-foreground mb-6">
              Why Choose Web Monitor?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-light">
              Everything you need to track website changes, with complete
              privacy.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center p-8 bg-muted rounded-2xl border border-border">
              <div className="mx-auto mb-6 w-12 h-12 bg-background rounded-full flex items-center justify-center">
                <Shield className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-3">
                Complete Privacy
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Your data stays in your browser session. No accounts, no
                tracking.
              </p>
            </div>

            <div className="text-center p-8 bg-muted rounded-2xl border border-border">
              <div className="mx-auto mb-6 w-12 h-12 bg-background rounded-full flex items-center justify-center">
                <Brain className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-3">
                AI Summaries
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Get intelligent summaries of what changed, saving you time.
              </p>
            </div>

            <div className="text-center p-8 bg-muted rounded-2xl border border-border">
              <div className="mx-auto mb-6 w-12 h-12 bg-background rounded-full flex items-center justify-center">
                <Globe className="h-6 w-6 text-foreground" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-3">
                Instant Setup
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                Start monitoring in seconds. No signup or configuration
                required.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-muted border-t border-border">
        <div className="container mx-auto px-6 py-32">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center p-8 bg-background rounded-2xl border border-border">
              <div className="text-4xl font-light text-foreground mb-3">8</div>
              <div className="text-muted-foreground">URLs you can monitor</div>
            </div>
            <div className="text-center p-8 bg-background rounded-2xl border border-border">
              <div className="text-4xl font-light text-foreground mb-3">5</div>
              <div className="text-muted-foreground">
                Historical checks per URL
              </div>
            </div>
            <div className="text-center p-8 bg-background rounded-2xl border border-border">
              <div className="text-4xl font-light text-foreground mb-3">∞</div>
              <div className="text-muted-foreground">
                Manual checks available
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-background border-t border-border">
        <div className="container mx-auto px-6 py-32">
          <div className="text-center max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl font-light text-foreground">
              Ready to start monitoring?
            </h2>
            <p className="text-lg text-muted-foreground font-light">
              Join thousands of users who trust Web Monitor for their website
              tracking needs.
            </p>
            <Link href="/monitor">
              <Button className="bg-foreground hover:bg-foreground/90 text-background rounded-full px-10 py-4 text-base font-medium transition-all duration-200 hover:scale-105">
                Get Started Now
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
