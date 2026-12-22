import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";
import SupportAssistant from "../support/SupportAssistant";

export default function MainLayout({ children }) {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-8">
        {children || <Outlet />}
      </main>
      <Footer onOpenAssistant={() => setAssistantOpen(true)} />
      <MobileBottomNav />
      <SupportAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
    </div>
  );
}
