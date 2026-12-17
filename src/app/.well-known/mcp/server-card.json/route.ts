import { NextResponse } from 'next/server';

export const dynamic = 'force-static';

export async function GET() {
  const card = {
    $schema: 'https://modelcontextprotocol.io/schemas/server-card/v1.json',
    name: 'summainvestment-mcp',
    title: 'PT Summa Investment Fund',
    version: '1.0.0',
    description:
      'Official read-only MCP server for PT Summa Investment Fund providing structured access to corporate profile, strategic real-estate assets, landmark projects, and board governance.',
    websiteUrl: 'https://summainvestment.co',
    endpoint: 'https://summainvestment.co/api/mcp',
    transport: {
      type: 'streamable-http',
      endpoint: 'https://summainvestment.co/api/mcp',
    },
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false },
    },
    tools: [
      {
        name: 'get_company_overview',
        description: 'Returns PT Summa Investment Fund overview, vision, mission, and contact details.',
      },
      {
        name: 'list_assets',
        description: 'Lists the strategic land and property assets managed by PT Summa Investment Fund.',
      },
      {
        name: 'list_projects',
        description: 'Lists landmark real-estate and integrated city projects with metrics and deck links.',
      },
      {
        name: 'list_board',
        description: 'Lists the Board of Directors and Commissioners.',
      },
    ],
  };

  return NextResponse.json(card, {
    headers: {
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
