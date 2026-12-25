import { SectionHeader } from "@/components/ui/SectionHeader";
import { PRIVACY_POLICY_TEXT } from "@/constants/privacy";

export default function PrivacyPolicyPage() {
  return (
    <div className="pt-24 lg:pt-28">
      <section className="bg-neutral-50 py-20 md:py-28">
        <div className="container">
          <SectionHeader headingAs="h1" title="Privacy Policy" />
          <p className="mx-auto max-w-3xl text-center text-base leading-7 text-neutral-600">
            {PRIVACY_POLICY_TEXT}
          </p>
        </div>
      </section>
    </div>
  );
}
