import type { Metadata } from "next";
import { getBookCallPage } from "@/src/lib/content";
import { toMetadata } from "@/src/lib/seo";
import { BookCall } from "@/src/components/book-call/book-call";
import { Contact } from "@/src/components/contact/contact";
import { PageLayout } from "@/src/components/ui/page-layout/page-layout";
import { Section } from "@/src/components/ui/section/section";

export const metadata: Metadata = toMetadata(getBookCallPage().seo);

const BookCallPage = () => {
  return (
    <PageLayout showScrollPrompt={false} footer={<Contact />}>
      <Section className="pb-24 pt-10 md:pb-32 md:pt-16">
        <BookCall />
      </Section>
    </PageLayout>
  );
}

export default BookCallPage;
