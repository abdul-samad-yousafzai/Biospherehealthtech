import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Mail, MapPin, Phone, Loader2, MapPinned } from "lucide-react";
import { FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { COMPANY, SERVICES } from "@/constants/data";
import { fadeUp, stagger } from "@/lib/motion";
import {
  buildMailtoHref,
  buildTelephoneHref,
  buildWhatsAppHref,
  COMPANY_CONTACT_DEFAULTS,
  getCompanyContactSettings,
  type CompanyContactSettings,
} from "@/lib/siteContent";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone").max(20),
  service: z.string().min(1, "Please pick a service"),
  message: z.string().trim().min(5, "Message is too short").max(1000),
});

type FormData = z.infer<typeof schema>;
type Errors = Partial<Record<keyof FormData, string>>;

export function Contact() {
  const [contact, setContact] = useState<CompanyContactSettings>(COMPANY_CONTACT_DEFAULTS);
  const [data, setData] = useState<FormData>({ name: "", email: "", phone: "", service: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    void getCompanyContactSettings().then((settings) => {
      if (active) setContact(settings);
    });
    return () => {
      active = false;
    };
  }, []);

  const whatsappHref = buildWhatsAppHref(contact.whatsapp);
  const emailHref = buildMailtoHref(contact.email);
  const info = [
    { icon: <MapPin className="h-5 w-5" />, label: "Visit Us", value: contact.address, href: undefined },
    { icon: <Mail className="h-5 w-5" />, label: "Email Us", value: contact.email, href: emailHref },
    { icon: <Phone className="h-5 w-5" />, label: "Call Us", value: contact.phone, href: buildTelephoneHref(contact.phone) },
  ];

  function update<K extends keyof FormData>(k: K, v: string) {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const fe: Errors = {};
      parsed.error.issues.forEach((i) => { fe[i.path[0] as keyof FormData] = i.message; });
      setErrors(fe);
      return;
    }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSending(false);
    toast.success("Message sent successfully!", { description: "We'll get back to you within 24 hours." });
    setData({ name: "", email: "", phone: "", service: "", message: "" });
  }

  const inputCls = "w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-all focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10";

  return (
    <section id="contact" className="relative bg-neutral-50 py-24 md:py-32">
      <div className="container">
        <SectionHeader
          eyebrow="Get In Touch"
          title={<>Let's Build Healthcare's <span className="text-gradient">Future Together</span></>}
          subtitle="Tell us what you need — our team will respond within one business day."
        />

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start"
        >
          {/* Left info */}
          <motion.div variants={fadeUp} className="space-y-5">
            {info.map((i) => {
              const Body = (
                <div className="flex items-start gap-4 rounded-2xl bg-white p-5 md:p-6 shadow-soft hover:shadow-elegant transition-shadow border border-neutral-100">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-glow shrink-0">
                    {i.icon}
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-neutral-500 font-medium">{i.label}</div>
                    <div className="mt-1 flex items-center gap-2 text-neutral-900 font-medium break-all">
                      <span>{i.value}</span>
                    </div>
                  </div>
                </div>
              );
              if (i.label === "Call Us") {
                return (
                  <div key={i.label}>
                    {i.href ? (
                      <div className="flex items-start gap-4 rounded-2xl bg-white p-5 md:p-6 shadow-soft hover:shadow-elegant transition-shadow border border-neutral-100">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-glow shrink-0">
                          {i.icon}
                        </div>
                        <div>
                          <div className="text-xs uppercase tracking-wider text-neutral-500 font-medium">{i.label}</div>
                          <div className="mt-1 flex items-center gap-2 text-neutral-900 font-medium break-all">
                            <a href={i.href} className="hover:text-primary transition-colors">{i.value}</a>
                            {whatsappHref && (
                              <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="shrink-0 text-accent transition-colors hover:text-primary"
                              >
                                <FaWhatsapp className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      Body
                    )}
                  </div>
                );
              }
              return i.href ? (
                <a
                  key={i.label}
                  href={i.href}
                  {...(i.label === "Email Us"
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="block"
                >
                  {Body}
                </a>
              ) : (
                <div key={i.label}>{Body}</div>
              );
            })}

            {/* Stylized map */}
            <div className="relative h-56 rounded-3xl overflow-hidden border border-neutral-100 shadow-soft">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-neutral-100 to-accent/15" />
              <svg className="absolute inset-0 w-full h-full opacity-40" aria-hidden="true">
                <defs>
                  <pattern id="map-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                    <path d="M 32 0 L 0 0 0 32" fill="none" stroke="hsl(var(--primary))" strokeOpacity="0.25" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#map-grid)" />
                <path d="M 0 130 Q 200 100 400 140 T 800 120" stroke="hsl(var(--primary))" strokeOpacity="0.4" strokeWidth="2" fill="none" />
                <path d="M 0 80 Q 250 120 500 90 T 900 110" stroke="hsl(var(--accent))" strokeOpacity="0.4" strokeWidth="2" fill="none" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-brand shadow-glow">
                    <MapPinned className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="rounded-full bg-white/90 backdrop-blur px-4 py-1.5 text-sm font-medium text-neutral-800 shadow-soft">
                  {contact.address}
                </div>
              </div>
            </div>

            {/* Social */}
            <div className="flex items-center gap-3">
              {whatsappHref && (
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-neutral-200 text-neutral-700 hover:bg-accent hover:text-white hover:border-accent transition-colors">
                  <FaWhatsapp className="h-5 w-5" />
                </a>
              )}
              <a href={buildMailtoHref(contact.email)} aria-label="Email" className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-neutral-200 text-neutral-700 hover:bg-primary hover:text-white hover:border-primary transition-colors">
                <Mail className="h-5 w-5" />
              </a>
              <a href={COMPANY.linkedinHref} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-neutral-200 text-neutral-700 hover:bg-primary hover:text-white hover:border-primary transition-colors">
                <FaLinkedinIn className="h-5 w-5" />
              </a>
            </div>
          </motion.div>

          {/* Right form */}
          <motion.form
            variants={fadeUp}
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl bg-white p-6 md:p-10 shadow-elegant border border-neutral-100"
          >
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-2">Full Name</label>
                <input id="name" value={data.name} onChange={(e) => update("name", e.target.value)} className={inputCls} placeholder="Your name" maxLength={100} />
                {errors.name && <p className="mt-1.5 text-xs text-destructive">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">Email Address</label>
                <input id="email" type="email" value={data.email} onChange={(e) => update("email", e.target.value)} className={inputCls} placeholder="you@example.com" maxLength={255} />
                {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email}</p>}
              </div>
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-neutral-700 mb-2">Phone Number</label>
                <input id="phone" type="tel" value={data.phone} onChange={(e) => update("phone", e.target.value)} className={inputCls} placeholder="+92 ..." maxLength={20} />
                {errors.phone && <p className="mt-1.5 text-xs text-destructive">{errors.phone}</p>}
              </div>
              <div>
                <label htmlFor="service" className="block text-sm font-medium text-neutral-700 mb-2">Service Interest</label>
                <select id="service" value={data.service} onChange={(e) => update("service", e.target.value)} className={inputCls}>
                  <option value="">Select a service</option>
                  {SERVICES.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
                </select>
                {errors.service && <p className="mt-1.5 text-xs text-destructive">{errors.service}</p>}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="message" className="block text-sm font-medium text-neutral-700 mb-2">Message</label>
              <textarea id="message" rows={4} value={data.message} onChange={(e) => update("message", e.target.value)} className={inputCls + " resize-none"} placeholder="Tell us about your equipment needs..." maxLength={1000} />
              {errors.message && <p className="mt-1.5 text-xs text-destructive">{errors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mt-7 group inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-brand px-7 py-3.5 text-sm font-semibold text-white shadow-glow hover:shadow-glow-accent hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {sending ? (<><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>) : (<>Send Message <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>)}
            </button>
          </motion.form>
        </motion.div>
      </div>
    </section>
  );
}
