import type { Meta, StoryObj } from "@storybook/react";
import OnOffList from "@/components/on-off-list";

/**
 * `OnOffList` says what something shares and what it doesn't, a line each, with
 * a green tick or a pink cross ahead of the wording.
 *
 * **When to use:**
 * - Showing how something stands: what an AI assistant can see, which sections
 *   a public profile has, which alerts are on.
 *
 * **When NOT to use:**
 * - Letting the reader change a setting: use `Switch`.
 */
const meta = {
  title: "Components/OnOffList",
  component: OnOffList,
  parameters: { backgrounds: { default: "dark" } },
  tags: ["autodocs"],
} satisfies Meta<typeof OnOffList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Some on, some off. */
export const Mixed: Story = {
  args: {
    label: "What it can see",
    items: [
      { id: "listings", on: true, label: "Searches the listings" },
      { id: "lists", on: false, label: "Can't see your lists" },
    ],
  },
};
