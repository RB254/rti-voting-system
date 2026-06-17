import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ShieldCheck, Vote, Lock, Eye, CheckCircle2, ChevronRight, BarChart3, Users } from "lucide-react";
import { AppShell } from "@/layouts/AppShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RTI Vote Connect — A secure ballot built for you" },
      { name: "description", content: "Cast your ballot in Kenya Railways Training Institute student elections. Anonymous, transparent, secure." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <AppShell>
      {/* LINKTREE STYLE HERO - Split Screen */}
      <section className="relative overflow-hidden bg-canvas pt-12 pb-24 sm:pt-20 sm:pb-32 lg:pb-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-16 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-6 text-center lg:text-left z-10 relative">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <div className="inline-flex items-center gap-2 bg-maroon/10 text-maroon rounded-full px-4 py-1.5 text-sm font-semibold mb-8">
                  <ShieldCheck className="h-4 w-4" />
                  RTI Vote Connect 2026
                </div>
                
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-charcoal leading-[1.1]">
                  A secure ballot <br />
                  <span className="text-maroon">built for you.</span>
                </h1>
                
                <p className="mt-6 text-lg sm:text-xl text-charcoal/70 max-w-2xl mx-auto lg:mx-0">
                  The official student elections platform of Kenya Railways Training Institute.
                  Verify your eligibility, meet the candidates, and cast a ballot that can never be traced back to you.
                </p>
                
                <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full transition-all duration-200 hover:scale-105 shadow-xl shadow-maroon/20 hover:shadow-2xl hover:shadow-maroon/30 bg-maroon text-white hover:bg-maroon-deep border-2 border-transparent">
                      Log In
                    </Button>
                  </Link>
                  <Link to="/signup" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-maroon/30 border-2 border-maroon/30 text-charcoal hover:bg-maroon hover:border-maroon hover:text-white bg-transparent">
                      Register to Vote
                    </Button>
                  </Link>
                  <Link to="/login" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full transition-all duration-200 hover:scale-105 shadow-lg shadow-black/5 hover:shadow-xl hover:shadow-maroon/30 border-2 border-maroon/30 text-charcoal hover:bg-maroon hover:border-maroon hover:text-white bg-transparent">
                      View Results
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Right Mockup */}
            <div className="lg:col-span-6 mt-16 lg:mt-0 relative hidden md:block">
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }} 
                animate={{ opacity: 1, scale: 1, rotate: 0 }} 
                transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                className="relative mx-auto w-full max-w-[320px]"
              >
                {/* Floating Mockup Phone */}
                <div className="float-y relative bg-white border-[8px] border-charcoal rounded-[3rem] shadow-2xl overflow-hidden aspect-[9/19]">
                  {/* Notch */}
                  <div className="absolute top-0 inset-x-0 h-6 bg-charcoal rounded-b-3xl w-40 mx-auto z-20"></div>
                  
                  {/* Screen Content */}
                  <div className="bg-canvas h-full p-6 pt-12 flex flex-col gap-4">
                    <div className="bg-maroon rounded-2xl p-4 text-white shadow-lg">
                      <div className="text-xs opacity-80 uppercase tracking-widest font-semibold mb-1">Guild President</div>
                      <div className="font-bold text-lg leading-tight">Select your candidate</div>
                    </div>
                    
                    {[
                      { name: "Brian Kiprotich", course: "Railway Ops" },
                      { name: "Faith Wanjiru", course: "Transport Eng" },
                      { name: "Mohamed Hassan", course: "Signalling" },
                    ].map((c, i) => (
                      <motion.div 
                        key={i}
                        whileHover={{ scale: 1.03, y: -2 }}
                        className="bg-white p-4 rounded-xl shadow-sm border border-black/5 flex items-center justify-between cursor-pointer group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-input-gray flex items-center justify-center font-bold text-maroon">
                            {c.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-sm">{c.name}</div>
                            <div className="text-xs text-charcoal/50">{c.course}</div>
                          </div>
                        </div>
                        <div className="h-5 w-5 rounded-full border-2 border-border group-hover:border-terracotta transition-colors"></div>
                      </motion.div>
                    ))}
                    
                    <div className="mt-auto">
                      <div className="w-full bg-terracotta rounded-full py-3 text-center text-white font-semibold text-sm shadow-md">
                        Review Ballot
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decorative Elements */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -right-12 top-20 bg-white p-4 rounded-2xl shadow-xl border border-black/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 text-green-700 p-2 rounded-full">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="font-semibold text-sm">Identity Verified</div>
                  </div>
                </motion.div>
                
                <motion.div 
                  animate={{ y: [0, 15, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -left-16 bottom-32 bg-white p-4 rounded-2xl shadow-xl border border-black/5"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 text-blue-700 p-2 rounded-full">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="font-semibold text-sm">Anonymised Vote</div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS SECTION */}
      <section className="py-20 bg-white border-y border-black/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            {[
              { icon: Users, label: "Active Student Voters", value: "12,400+" },
              { icon: ShieldCheck, label: "Secure Ballots Cast", value: "100%" },
              { icon: Vote, label: "Open Elections", value: "3" },
              { icon: BarChart3, label: "Real-time Auditing", value: "24/7" },
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-maroon/10 text-maroon flex items-center justify-center mb-4">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-3xl font-bold text-charcoal">{stat.value}</div>
                <div className="text-sm text-charcoal/60 mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES / HOW IT WORKS */}
      <section id="how" className="py-24 bg-canvas">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl sm:text-5xl font-bold text-charcoal">Four steps. <span className="text-maroon">Zero compromises.</span></h2>
            <p className="mt-4 text-lg text-charcoal/60">
              A frictionless voting experience designed for the modern student. Built on immutable principles.
            </p>
          </motion.div>

          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Lock, title: "1. Authenticate", body: "Sign in with your RTI Student ID. We confirm eligibility instantly." },
              { icon: Eye, title: "2. Review", body: "Read each candidate's manifesto and pledges in a unified panel." },
              { icon: Vote, title: "3. Select", body: "Navigate the intuitive ballot wizard. Pick one candidate per position." },
              { icon: CheckCircle2, title: "4. Cast", body: "Once submitted, your ballot is irreversibly anonymised and committed." },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ scale: 1.03, y: -5 }}
                className="bg-white rounded-3xl p-8 shadow-sm border border-black/5 hover:border-maroon/30 transition-all cursor-default"
              >
                <div className="h-14 w-14 rounded-2xl bg-maroon text-white flex items-center justify-center mb-6 shadow-lg shadow-maroon/20">
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-charcoal">{step.title}</h3>
                <p className="mt-3 text-charcoal/60 leading-relaxed">
                  {step.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="py-24 bg-maroon text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 relative text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl sm:text-6xl font-bold tracking-tight">Your voice matters.</h2>
            <p className="mt-6 text-xl text-white/80 max-w-2xl mx-auto">
              Join thousands of RTI students shaping the future of the institution. The polls are open and waiting for your secure ballot.
            </p>
            <div className="mt-10">
              <Link to="/login">
                <Button size="lg" className="h-16 px-10 text-xl bg-white text-maroon hover:bg-canvas rounded-full transition-transform hover:scale-105 shadow-xl">
                  Get Started Now <ChevronRight className="ml-2 h-6 w-6" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

    </AppShell>
  );
}
