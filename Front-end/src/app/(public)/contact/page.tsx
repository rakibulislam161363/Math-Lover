import ContactFormSection from "../_component/contact/contactFormSection";
import ContactFollowSection from "../_component/contact/contactFollowSection";
import ContactHeroSection from "../_component/contact/contactHeroSection";
import ContactInfoSection from "../_component/contact/contactInfoSection";
import ContactMapSection from "../_component/contact/contactMapSection";

export default function ContactPage() {
  return (
    <main className="overflow-hidden bg-[#030913]">
      <ContactHeroSection />
      <ContactInfoSection />

      <div className="mx-auto grid w-full max-w-[1180px] gap-3 px-5 pb-0 pt-1 sm:px-8 lg:grid-cols-[1.65fr_0.9fr] lg:px-10">
        <ContactFormSection />
        <aside className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <ContactFollowSection />
          <ContactMapSection />
        </aside>
      </div>
    </main>
  );
}
