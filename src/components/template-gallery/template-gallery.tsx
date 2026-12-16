'use client';

import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getTemplateId, type WebsiteTemplate } from '../../lib/content';
import { trackButtonClick } from '../../lib/analytics';
import { ContactPanel } from '../contact-panel/contact-panel';
import { Button } from '../ui/button/button';
import { Media } from '../ui/media/media';

interface TemplateGalleryProps {
  templates: WebsiteTemplate[];
  chooseLabel: string;
  /** `{template}` is replaced by the chosen template's name. */
  messageTemplate: string;
}

/** Pictures of each template. Choosing one opens the Contact us form with its name filled in. */
export const TemplateGallery = ({ templates, chooseLabel, messageTemplate }: TemplateGalleryProps) => {
  const [message, setMessage] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  const choose = (name: string) => {
    trackButtonClick(`choose_template_${getTemplateId(name)}`, 'templates');
    setMessage(messageTemplate.replace('{template}', name));
    setIsOpen(true);
  };

  // Arriving from a home page card: bring that template into view.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 300);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2">
        {templates.map((template, index) => {
          const [cover, ...others] = (template.images ?? []).filter(Boolean);
          const alt = template.imageAlt || template.name;

          return (
            <li key={`${template.name}-${index}`} id={getTemplateId(template.name)} className="flex scroll-mt-28 flex-col">
              {cover && (
                // Pointer shortcut only: the button below does the same for keyboard users.
                <div className="cursor-pointer" onClick={() => choose(template.name)}>
                  <div className="aspect-4/3 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]">
                    <Media src={cover} alt={alt} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
                  </div>
                  {others.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-3">
                      {others.map((image, position) => (
                        <div key={`${image}-${position}`} className="aspect-4/3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.035]">
                          <Media src={image} alt={`${alt}, view ${position + 2}`} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <p className="pt-5 font-mono text-[0.68rem] font-semibold uppercase tracking-widest text-vish-gray">{template.category}</p>
              <h2 className="mt-2 font-display text-3xl font-medium leading-none text-white">
                {template.name}
                <span className="text-vish-accent">.</span>
              </h2>
              <p className="mt-3 max-w-md flex-1 font-sans text-sm leading-relaxed text-gray-400 md:text-base">{template.description}</p>
              <Button
                type="button"
                variant="navigation"
                size="md"
                onClick={() => choose(template.name)}
                icon={<ArrowRight className="size-4" />}
                iconPosition="right"
                ariaLabel={`${chooseLabel}: ${template.name}`}
                className="mt-6 w-full sm:w-fit"
              >
                {chooseLabel}
              </Button>
            </li>
          );
        })}
      </ul>
      <ContactPanel isOpen={isOpen} onClose={close} initialMessage={message} />
    </>
  );
};
