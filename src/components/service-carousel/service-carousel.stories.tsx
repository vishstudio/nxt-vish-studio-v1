import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { getHomePage } from '../../lib/content';
import { ServiceCarousel } from './service-carousel';

const meta = {
  title: 'Sections/ServiceCarousel',
  component: ServiceCarousel,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ServiceCarousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { slides: getHomePage().serviceSlides },
};
