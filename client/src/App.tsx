import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Admin from "@/pages/admin-simple";
import NotFound from "@/pages/not-found";
import EmbedRSVP from "@/pages/embed-rsvp";
import EmbedGuestbookForm from "@/pages/embed-guestbook-form";
import EmbedGuestbookMessages from "@/pages/embed-guestbook-messages";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admin" component={Admin} />
      <Route path="/embed/rsvp" component={EmbedRSVP} />
      <Route path="/embed/guestbook-form" component={EmbedGuestbookForm} />
      <Route path="/embed/guestbook-messages" component={EmbedGuestbookMessages} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
