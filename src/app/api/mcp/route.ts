import { NextRequest, NextResponse } from 'next/server';
import { getCmsData } from '@/lib/cms';

export const dynamic = 'force-dynamic';

const TOOLS = [
  {
    name: 'get_company_overview',
    description: 'Get PT Summa Investment Fund overview, vision, mission, and contact details.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_assets',
    description: 'List strategic land and property assets managed by PT Summa Investment Fund.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_projects',
    description: 'List landmark real-estate and integrated city projects.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_board',
    description: 'List Board of Directors and Commissioners.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
];

export async function GET() {
  return NextResponse.json({
    name: 'summainvestment-mcp',
    version: '1.0.0',
    protocolVersion: '2025-03-26',
    tools: TOOLS,
  });
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, { status: 400 });
  }

  const { id = null, method, params } = body || {};

  if (method === 'initialize') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        serverInfo: { name: 'summainvestment-mcp', version: '1.0.0' },
        capabilities: { tools: {}, resources: {}, prompts: {} },
      },
    });
  }

  if (method === 'ping') {
    return NextResponse.json({ jsonrpc: '2.0', id, result: {} });
  }

  if (method === 'tools/list') {
    return NextResponse.json({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }

  if (method === 'resources/list') {
    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: {
        resources: [
          { uri: 'https://summainvestment.co/llms.txt', name: 'Site Summary (llms.txt)', mimeType: 'text/plain' },
        ],
      },
    });
  }

  if (method === 'prompts/list') {
    return NextResponse.json({ jsonrpc: '2.0', id, result: { prompts: [] } });
  }

  if (method === 'tools/call') {
    const cms = await getCmsData();
    const toolName = params?.name;
    let payload: unknown = null;

    if (toolName === 'get_company_overview') {
      payload = {
        name: 'PT Summa Investment Fund',
        hero: cms?.hero,
        mission: cms?.mission,
        about: cms?.about,
        contact: {
          headOffice: cms?.footer?.headOffice,
          email: cms?.footer?.form?.recipientEmail || 'info@summafund.co.id',
        },
      };
    } else if (toolName === 'list_assets') {
      payload = cms?.exploration?.blocks || [];
    } else if (toolName === 'list_projects') {
      payload = cms?.strategy?.milestones || [];
    } else if (toolName === 'list_board') {
      payload = cms?.board?.members || [];
    } else {
      return NextResponse.json({ jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${toolName}` } }, { status: 404 });
    }

    return NextResponse.json({
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      },
    });
  }

  return NextResponse.json({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } }, { status: 404 });
}
