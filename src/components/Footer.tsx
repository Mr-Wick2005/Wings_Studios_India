import { motion } from "motion/react";
import { SmartImage } from "./ui";

export function Footer() {
  return (
    <footer className="relative bg-background border-t border-border">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-3"
          >
            <SmartImage
              src="/assets/logowings.png"
              alt="Wings Studios Logo"
              fit="contain"
              compactPlaceholder
              className="h-10 w-auto"
            />
            <span className="text-foreground font-display font-medium tracking-wide">
              WINGS STUDIOS
            </span>
          </motion.div>

          {/* Copyright */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-muted-foreground text-sm text-center md:text-left"
          >
            © 2026 Wings Studios India. All rights reserved.
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex gap-6 text-sm"
          >
            <a
              href="#privacy"
              className="text-muted-foreground hover:text-primary transition-colors duration-micro"
            >
              Privacy Policy
            </a>
            <a
              href="#terms"
              className="text-muted-foreground hover:text-primary transition-colors duration-micro"
            >
              Terms of Service
            </a>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
