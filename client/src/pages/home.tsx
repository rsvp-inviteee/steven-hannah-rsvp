import { useRef } from "react";
import Navigation from "@/components/navigation";
import RSVPForm from "@/components/rsvp-form";
import DigitalGuestbook from "@/components/digital-guestbook";
import Footer from "@/components/footer";

export default function Home() {
  const rsvpRef = useRef<HTMLDivElement>(null);

  const scrollToRSVP = () => {
    rsvpRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="modern-grid-bg">
      <Navigation onRSVPClick={scrollToRSVP} />

      <div ref={rsvpRef}>
        <RSVPForm />
      </div>

      <div id="guestbook">
        <DigitalGuestbook />
      </div>

      <Footer />
    </div>
  );
}