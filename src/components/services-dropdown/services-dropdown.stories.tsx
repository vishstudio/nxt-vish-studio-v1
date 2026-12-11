import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { getSiteSettings } from '../../lib/content';
import { getIcon } from '../../lib/icons';
import { ServicesDropdown } from './services-dropdown';

const { servicesMenu } = getSiteSettings().navigation;

const meta = {
  title: 'Navigation/ServicesDropdown',
  component: ServicesDropdown,
  parameters: { layout: 'fullscreen' },
  // Stands in for the nav pill the panel is positioned against.
  decorators: [(Story) => <div className="relative mx-auto my-4 flex w-fit bg-black p-1"><Story /></div>],
} satisfies Meta<typeof ServicesDropdown>;

export default meta;

export const Open: StoryObj<typeof meta> = {
  args: {
    label: 'Services',
    items: servicesMenu.items.map((item) => ({
      name: item.label,
      href: item.href,
      description: item.description,
      category: item.category,
      icon: getIcon(item.icon),
    })),
    overviewLabel: servicesMenu.overviewLabel,
    overviewHref: '/services',
    isOpen: true,
    onOpenChange: () => {},
    triggerClassName: 'inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm text-white',
  },
};
