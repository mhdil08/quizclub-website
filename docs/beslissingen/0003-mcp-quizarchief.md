# 3. Een MCP server voor het archief

- **Beslissing:** het project krijgt een lokale MCP server (`mcp/`, aangesloten in `.mcp.json`) met drie tools voor het archief: speler_overzicht, lijst_avonden en avond_uitslag.
- **Waarom:** zo hoeft een agent het archief (meer dan 2 000 regels) niet te lezen of zelf te tellen. De tool rekent altijd op dezelfde manier, en die berekening controleerde ik met `node mcp/probeer.js`.
- **Andere mogelijkheid:** de agent telkens een klein script laten schrijven (zie AGENTS.md).
- **Wie en wanneer:** Ilyas, december 2026. De packages (@modelcontextprotocol/server en client 2.4.0, zod 4.6.7) nagekeken op npmjs.com.
