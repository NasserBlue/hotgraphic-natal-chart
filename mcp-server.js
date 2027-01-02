/**
 * HotGraphic Zodiac — Remote Streamable-HTTP MCP Server (JSON-RPC 2.0)
 * Exposes GET /mcp (manifest) and POST /mcp (initialize, tools/list, tools/call, ping).
 * Paid tools forward incoming x402 PAYMENT-SIGNATURE / X-PAYMENT headers to the local /paid/* routes
 * so Dual-Chain Base (eip155:8453) & Solana Mainnet USDC settlement happens through the exact same PayAI x402 middleware.
 */

export function registerZodiacMcpRoutes(
  app,
  { getPublicBaseUrl, port, baseNetwork, basePayTo, solanaNetwork, solanaPayTo, facilitatorUrl, trackAgentDiscovery, getSampleSummary }
) {
  const SERVER_INFO = {
    name: "hotgraphic-zodiac-mcp",
    version: "1.1.0",
    title: "HotGraphic Zodiac & Natal Chart MCP Server"
  };

  const ACCEPTED_NETWORKS = [
    { network: baseNetwork, chain: "Base Mainnet", asset: "USDC", payTo: basePayTo },
    { network: solanaNetwork, chain: "Solana Mainnet", asset: "USDC", payTo: solanaPayTo }
  ];

  const makeX402Meta = (price, endpoint) => ({
    price,
    asset: "USDC",
    facilitator: facilitatorUrl,
    accepts: ACCEPTED_NETWORKS,
    network: baseNetwork,
    payTo: basePayTo,
    solanaNetwork,
    solanaPayTo,
    endpoint
  });

  const TOOLS = [
    {
      name: "zodiac_ephemeris_calc",
      description: "Compute exact VSOP87/ELP2000 10-planet ecliptic longitudes, signs, houses, element counts, and major aspects from a Gregorian birth date and city (<30ms, deterministic, $0.05 USDC via Dual-Chain Base & Solana x402).",
      x402: makeX402Meta("$0.05", "/paid/ephemeris-calc"),
      inputSchema: {
        type: "object",
        required: ["birth_date"],
        properties: {
          birth_date: { type: "string", description: "Gregorian birth date in YYYY-MM-DD format (e.g., 1992-05-26)" },
          birth_city: { type: "string", description: "Nearest birth city and country for local timezone resolution (e.g., Riyadh, Saudi Arabia)" },
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          include_svg: { type: "boolean", default: false, description: "Include Astrotheme-style Natal Wheel inline SVG" }
        }
      }
    },
    {
      name: "zodiac_synastry_math",
      description: "Compute deterministic two-person synastry cross-aspects (0/60/90/120/180 deg with exact orbs), 4-way Sun/Moon element chemistry, and 180-degree balancing clusters (<30ms, $0.05 USDC via Dual-Chain Base & Solana x402).",
      x402: makeX402Meta("$0.05", "/paid/synastry-math"),
      inputSchema: {
        type: "object",
        required: ["person_a", "person_b"],
        properties: {
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          person_a: {
            type: "object",
            required: ["birth_date"],
            properties: {
              full_name: { type: "string" },
              birth_date: { type: "string", description: "YYYY-MM-DD" },
              birth_city: { type: "string" }
            }
          },
          person_b: {
            type: "object",
            required: ["birth_date"],
            properties: {
              full_name: { type: "string" },
              birth_date: { type: "string", description: "YYYY-MM-DD" },
              birth_city: { type: "string" }
            }
          }
        }
      }
    },
    {
      name: "zodiac_character_profile",
      description: "Generate a full third-person Zodiac & Natal Chart Character Profile in English or Arabic with strengths, Sun/Moon balance states, Do's/Don'ts, and 7-point How-to-Deal guide ($0.50 USDC via Dual-Chain Base & Solana x402).",
      x402: makeX402Meta("$0.50", "/paid/natal-chart"),
      inputSchema: {
        type: "object",
        required: ["full_name", "birth_date"],
        properties: {
          full_name: { type: "string" },
          birth_date: { type: "string", description: "YYYY-MM-DD" },
          gender: { type: "string", enum: ["male", "female"], default: "male" },
          birth_city: { type: "string" },
          language: { type: "string", enum: ["en", "ar"], default: "en" }
        }
      }
    },
    {
      name: "zodiac_compatibility_guide",
      description: "Generate a full 7-section positive Two-Person Compatibility & Understanding Guide in English or Arabic ($0.50 USDC via Dual-Chain Base & Solana x402).",
      x402: makeX402Meta("$0.50", "/paid/compatibility"),
      inputSchema: {
        type: "object",
        required: ["person_a", "person_b"],
        properties: {
          relationship_type: { type: "string", enum: ["love", "family", "friendship", "work", "general"], default: "general" },
          language: { type: "string", enum: ["en", "ar"], default: "en" },
          person_a: {
            type: "object",
            required: ["full_name", "birth_date"],
            properties: {
              full_name: { type: "string" },
              gender: { type: "string", enum: ["male", "female"] },
              birth_date: { type: "string" },
              birth_city: { type: "string" }
            }
          },
          person_b: {
            type: "object",
            required: ["full_name", "birth_date"],
            properties: {
              full_name: { type: "string" },
              gender: { type: "string", enum: ["male", "female"] },
              birth_date: { type: "string" },
              birth_city: { type: "string" }
            }
          }
        }
      }
    },
    {
      name: "zodiac_pricing_and_sample",
      description: "FREE discovery tool: returns live HotGraphic Zodiac x402 endpoints, USDC pricing, OpenAPI/A2A URLs, and a preview of Nasser Al-Jubaili's real sample report.",
      x402: { price: "$0.00", free: true },
      inputSchema: {
        type: "object",
        properties: {
          language: { type: "string", enum: ["en", "ar"], default: "en" }
        }
      }
    }
  ];

  const TOOL_TO_ROUTE = new Map([
    ["zodiac_ephemeris_calc", "/paid/ephemeris-calc"],
    ["zodiac_synastry_math", "/paid/synastry-math"],
    ["zodiac_character_profile", "/paid/natal-chart"],
    ["zodiac_compatibility_guide", "/paid/compatibility"]
  ]);

  app.get("/mcp", (req, res) => {
    const baseUrl = getPublicBaseUrl(req);
    trackAgentDiscovery?.(req, { endpoint: "/mcp", status: 200 });
    res.setHeader("Cache-Control", "no-cache, must-revalidate");
    res.json({
      protocol: "mcp",
      protocolVersion: "2025-03-26",
      transport: "streamable-http",
      endpoint: `${baseUrl}/mcp`,
      serverInfo: SERVER_INFO,
      payment: {
        protocol: "x402",
        asset: "USDC",
        facilitator: facilitatorUrl,
        networks: ACCEPTED_NETWORKS,
        network: baseNetwork,
        payTo: basePayTo,
        solanaNetwork,
        solanaPayTo,
        headers: ["PAYMENT-SIGNATURE", "X-PAYMENT"]
      },
      discovery: {
        openapi: `${baseUrl}/openapi.json`,
        x402: `${baseUrl}/.well-known/x402`,
        agentCard: `${baseUrl}/.well-known/agent.json`,
        llmsTxt: `${baseUrl}/llms.txt`,
        openSkillsRepo: "https://github.com/NasserBlue/hotgraphic-agent-skills"
      },
      tools: TOOLS
    });
  });

  app.post("/mcp", async (req, res) => {
    const baseUrl = getPublicBaseUrl(req);
    const body = req.body || {};
    const id = body.id ?? null;
    const method = String(body.method || "");
    const params = body.params || {};

    trackAgentDiscovery?.(req, { endpoint: `/mcp:${method || "unknown"}`, status: 200 });

    if (body.jsonrpc !== "2.0" || !method) {
      return res.status(400).json({
        jsonrpc: "2.0",
        id,
        error: { code: -32600, message: "Invalid JSON-RPC 2.0 request. Expected { jsonrpc: '2.0', method: 'initialize'|'tools/list'|'tools/call' }." }
      });
    }

    if (method === "notifications/initialized") {
      return res.status(204).end();
    }

    if (method === "ping") {
      return res.json({ jsonrpc: "2.0", id, result: {} });
    }

    if (method === "initialize") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params.protocolVersion || "2025-03-26",
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions: `HotGraphic Zodiac MCP Server. Call 'zodiac_pricing_and_sample' for free, or call paid tools with a Dual-Chain Base (${baseNetwork}) or Solana Mainnet USDC x402 PAYMENT-SIGNATURE header (or call ${baseUrl}/paid/* directly via @x402/fetch).`
        }
      });
    }

    if (method === "tools/list") {
      return res.json({
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }))
        }
      });
    }

    if (method === "tools/call") {
      const toolName = String(params.name || "");
      const args = params.arguments || {};

      if (toolName === "zodiac_pricing_and_sample") {
        const sample = await getSampleSummary(args.language === "ar" ? "ar" : "en");
        return res.json({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify({ baseUrl, facilitator: facilitatorUrl, x402Networks: ACCEPTED_NETWORKS, basePayTo, solanaPayTo, tools: TOOLS, sample }, null, 2) }],
            isError: false
          }
        });
      }

      const route = TOOL_TO_ROUTE.get(toolName) || null;
      if (!route) {
        return res.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: `Unknown tool: ${toolName}` }
        });
      }

      try {
        const forwardHeaders = { "Content-Type": "application/json" };
        const sig = req.headers["payment-signature"] || args._paymentSignature;
        const xpay = req.headers["x-payment"] || args._xPayment;
        if (sig) forwardHeaders["PAYMENT-SIGNATURE"] = String(sig);
        if (xpay) forwardHeaders["X-PAYMENT"] = String(xpay);

        const cleanArgs = { ...args };
        delete cleanArgs._paymentSignature;
        delete cleanArgs._xPayment;

        const internalRes = await fetch(`http://127.0.0.1:${port}${route}`, {
          method: "POST",
          headers: forwardHeaders,
          body: JSON.stringify(cleanArgs)
        });

        const payReqHdr = internalRes.headers.get("payment-required") || internalRes.headers.get("x-payment-required");
        const payResHdr = internalRes.headers.get("payment-response");
        if (payReqHdr) res.setHeader("PAYMENT-REQUIRED", payReqHdr);
        if (payResHdr) res.setHeader("PAYMENT-RESPONSE", payResHdr);

        const text = await internalRes.text();
        if (internalRes.status === 402) {
          return res.status(402).json({
            jsonrpc: "2.0",
            id,
            result: {
              isError: true,
              content: [{
                type: "text",
                text: JSON.stringify({
                  paymentRequired: true,
                  status: 402,
                  directEndpoint: `${baseUrl}${route}`,
                  facilitator: facilitatorUrl,
                  networks: ACCEPTED_NETWORKS,
                  network: baseNetwork,
                  asset: "USDC",
                  payTo: basePayTo,
                  solanaNetwork,
                  solanaPayTo,
                  howToPay: "Attach a Base (eip155:8453) or Solana Mainnet x402 PAYMENT-SIGNATURE header to POST /mcp or call the directEndpoint using @x402/fetch + @x402/evm or @x402/svm.",
                  paymentRequiredHeader: payReqHdr || null
                }, null, 2)
              }]
            }
          });
        }

        return res.json({
          jsonrpc: "2.0",
          id,
          result: {
            isError: !internalRes.ok,
            content: [{ type: "text", text }]
          }
        });
      } catch {
        return res.json({
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [{ type: "text", text: JSON.stringify({ error: "Upstream tool execution failed" }) }]
          }
        });
      }
    }

    return res.status(400).json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    });
  });
}
