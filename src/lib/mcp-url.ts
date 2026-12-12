// The one public URL for this MCP server — shared by the Connect panel's
// config snippets and the setup sidebar's step-by-step instructions, so
// they can't drift apart.
export const MCP_URL = process.env.NEXT_PUBLIC_APP_URL
  ? `${process.env.NEXT_PUBLIC_APP_URL}/api/mcp`
  : "https://your-domain.example/api/mcp";
