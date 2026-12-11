import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { getHomePage } from '../../lib/content';
import { HeroGallery } from './hero-gallery';

const meta = {
  title: 'Sections/HeroGallery',
  component: HeroGallery,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof HeroGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: getHomePage().heroGallery },
};
