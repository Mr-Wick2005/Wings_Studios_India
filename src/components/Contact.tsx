import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Instagram,
  Youtube,
  Facebook,
} from "lucide-react";
import { Input, Textarea } from "./ui";
import emailjs from "@emailjs/browser";

export function Contact() {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.2 },
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus("idle");

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          message: formData.message,
          to_email: "info.wingsstudios@gmail.com",
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );

      setStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("EmailJS error:", error);
      setStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-24 lg:py-32 bg-gradient-to-b from-surface-1 to-background"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-20"
        >
          <span className="text-primary text-sm tracking-[0.22em] uppercase mb-4 block">
            Get In Touch
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-display text-foreground">
            Let&apos;s Create Together
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <label
                  htmlFor="name"
                  className="block text-foreground mb-2 text-xs font-medium uppercase tracking-wider"
                >
                  Your Name
                </label>
                <Input
                  id="name"
                  type="text"
                  inputSize="lg"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.4 }}
              >
                <label
                  htmlFor="email"
                  className="block text-foreground mb-2 text-xs font-medium uppercase tracking-wider"
                >
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  inputSize="lg"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                <label
                  htmlFor="message"
                  className="block text-foreground mb-2 text-xs font-medium uppercase tracking-wider"
                >
                  Your Message
                </label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="min-h-[150px]"
                  required
                />
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.6 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isLoading}
                className="w-full rounded-sm bg-primary text-primary-foreground py-4 font-medium uppercase tracking-wider hover:bg-primary-hover transition-colors duration-micro relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="relative z-raised">
                  {isLoading ? "Sending..." : "Send Message"}
                </span>
              </motion.button>

              {status === "success" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-success-muted border border-success/40 rounded-sm"
                >
                  <p className="text-success text-sm text-center">
                    Message sent. Our production desk will reply within 24 hours.
                  </p>
                </motion.div>
              )}

              {status === "error" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-destructive-muted border border-destructive/40 rounded-sm"
                >
                  <p className="text-destructive text-sm text-center">
                    Could not deliver message. Please email info@wingsstudiosindia.net directly.
                  </p>
                </motion.div>
              )}
            </form>
          </motion.div>

          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="flex items-start gap-4 group"
              >
                <div className="size-12 bg-accent-muted flex items-center justify-center rounded-sm border border-border">
                  <Mail className="text-primary" size={20} />
                </div>
                <div>
                  <h4 className="text-foreground font-medium mb-1">Email</h4>
                  <a
                    href="mailto:info@wingsstudiosindia.net"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    info@wingsstudiosindia.net
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="flex items-start gap-4 group"
              >
                <div className="size-12 bg-accent-muted flex items-center justify-center rounded-sm border border-border">
                  <Phone className="text-primary" size={20} />
                </div>
                <div>
                  <h4 className="text-foreground font-medium mb-1">Phone</h4>
                  <a
                    href="tel:+9199678929399"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    +91 99678929399
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex items-start gap-4 group"
              >
                <div className="size-12 bg-accent-muted flex items-center justify-center rounded-sm border border-border">
                  <MapPin className="text-primary" size={20} />
                </div>
                <div>
                  <h4 className="text-foreground font-medium mb-1">Location</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    201, 2nd Floor, ACME Plaza No 2, Opp. Sangam Cinema, Andheri
                    Kurla Road, Andheri East, Mumbai
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Social Media */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="pt-8 border-t border-border"
            >
              <h4 className="text-foreground mb-4 uppercase tracking-wider text-xs font-medium">
                Follow Us
              </h4>
              <div className="flex flex-wrap gap-3">
                {[
                  { Icon: Instagram, href: "#", label: "Instagram" },
                  { Icon: Facebook, href: "#", label: "Facebook" },
                  { Icon: Linkedin, href: "#", label: "LinkedIn" },
                  { Icon: Youtube, href: "#", label: "YouTube" },
                ].map(({ Icon, href, label }) => (
                  <motion.a
                    key={label}
                    href={href}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="size-11 rounded-sm border border-border bg-accent-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground text-primary transition-colors duration-micro"
                    aria-label={label}
                  >
                    <Icon size={18} />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
