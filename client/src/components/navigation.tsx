import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavigationProps {
  onRSVPClick: () => void;
}

export default function Navigation({ onRSVPClick }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (item: { id: string; isExternal?: boolean }) => {
    if (item.isExternal) {
      window.location.href = `/${item.id}`;
    } else {
      const element = document.getElementById(item.id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 backdrop-blur-sm border-b border-black translate-y-0 bg-[#f7f5f2]"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <div
            className="font-playfair text-xl font-bold cursor-pointer text-[#333333]"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >S & H</div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => handleNavClick({ id: "guestbook" })}
              className="font-montserrat hover:text-gray-600 transition-colors font-medium text-[#333333]"
            >
              Guestbook
            </button>
            <Button
              onClick={onRSVPClick}
              className="text-white hover:bg-gray-800 font-montserrat font-medium px-6 bg-[#333333]"
            >
              RSVP Now
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-black"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`md:hidden ${isMobileMenuOpen ? "block" : "hidden"}`}
        >
          <div className="py-4 space-y-3 border-t border-gray-300">
            <button
              onClick={() => {
                handleNavClick({ id: "guestbook" });
                setIsMobileMenuOpen(false);
              }}
              className="block w-full text-left text-black font-montserrat hover:text-gray-600 transition-colors py-2"
            >
              Guestbook
            </button>
            <Button
              onClick={() => {
                onRSVPClick();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-white hover:bg-gray-800 font-montserrat font-medium bg-[#333333]"
            >
              RSVP Now
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}