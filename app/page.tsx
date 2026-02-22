import { Dashboard } from "@/components/Dashboard";

export const metadata = {
  title: "Hardware Sentinel",
  description: "Real-time system monitoring dashboard",
};

export default function Home() {
  return (
    <main className="min-h-screen relative flex items-center justify-center p-4 sm:p-8 overflow-hidden">

      {/* Background decorative elements */}
      <div className="fixed inset-0 z-0 bg-[#0a0a0f]" />
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-900/10 blur-[150px] pointer-events-none z-0" />
      <div className="fixed top-[40%] right-[10%] w-[30%] h-[30%] rounded-full bg-pink-900/10 blur-[100px] pointer-events-none z-0" />

      {/* Grid pattern overlay */}
      <div className="fixed inset-0 z-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_10%,transparent_100%)] pointer-events-none" />

      {/* Main Content */}
      <div className="relative z-10 w-full">
        <Dashboard />
      </div>

    </main>
  );
}
