import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      className="bg-gray-50 border-t border-black py-8 px-6"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <div className="flex flex-col md:flex-row justify-center items-center gap-6">
          {/* Admin Login */}
          <motion.a
            href="/admin"
            className="hover:text-gray-600 font-montserrat text-sm font-medium transition-colors text-[#333333]"
            whileHover={{ scale: 1.05 }}
          >
            Admin Login
          </motion.a>
          
          {/* Separator */}
          <div className="hidden md:block w-px h-4 bg-black"></div>
          
          {/* Inquiries Contact */}
          <div className="text-gray-600 font-montserrat text-sm">
            For inquiries: <a 
              href="mailto:contact@rsvpblisscreations.site" 
              className="text-black hover:text-gray-600 font-medium transition-colors"
            >
              rsvpblisscreations.site
            </a>
          </div>
        </div>
        
        {/* Copyright */}
        <div className="text-gray-500 font-montserrat text-xs">
          © 2025 Wedding RSVP System
        </div>
      </div>
    </motion.footer>
  );
}