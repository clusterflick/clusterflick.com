import type { Meta, StoryObj } from "@storybook/react";
import { http, HttpResponse } from "msw";
import { expect } from "storybook/test";
import AssistantAccess from "@/components/assistant-access";
import { MCP_ORIGIN, type Connection } from "@/lib/assistant-access";
import { MockUserProvider } from "@/state/user-context";

const withConnections = (connections: Connection[]) => ({
  msw: {
    handlers: [
      http.get(`${MCP_ORIGIN}/connections`, () =>
        HttpResponse.json({ connections }),
      ),
    ],
  },
});

/**
 * `AssistantAccess` is where a reader sets up their AI assistant: buttons that
 * open one with Clusterflick's address filled in, the address and steps for the
 * rest, and the assistants they've connected, each to disconnect.
 *
 * **When to use:**
 * - On /personalise/ and /assistant, for a signed-in reader. Every account
 *   has `assistantAccess` until it's revoked (`useAssistantAccess`).
 *
 * **When NOT to use:**
 * - For a reader who is signed out, or whose access was revoked: it can't list
 *   their connections, and their assistant would be refused.
 */
const meta = {
  title: "Components/AssistantAccess",
  component: AssistantAccess,
  parameters: { backgrounds: { default: "dark" } },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <MockUserProvider value={{ status: "signed-in" }}>
        <Story />
      </MockUserProvider>
    ),
  ],
} satisfies Meta<typeof AssistantAccess>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Nothing connected yet. */
export const NoneConnected: Story = { parameters: withConnections([]) };

/** The address and steps, for an assistant with no button of its own. */
export const AddingItYourself: Story = {
  parameters: withConnections([]),
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole("button", { name: "ChatGPT or another" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    await expect(
      canvas.getByLabelText("The address to add to your assistant"),
    ).toBeVisible();
  },
};

/** One that can see the reader's lists, and one that can't. */
export const Connected: Story = {
  parameters: withConnections([
    {
      id: "grant1",
      name: "Claude",
      domain: "claude.ai",
      connectedAt: Date.UTC(2026, 11, 28),
      scopes: ["listings", "lists"],
    },
    {
      id: "grant2",
      name: "Cursor",
      connectedAt: Date.UTC(2026, 11, 20),
      scopes: ["listings"],
    },
  ]),
};
