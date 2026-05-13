// ============================================================
//  index.js
//  Servidor principal do EduBot — Azure Bot Service
// ============================================================

require("dotenv").config();

const restify = require("restify");
const {
  CloudAdapter,
  ConfigurationServiceClientCredentialFactory,
  FAiSFLPsZTFZJXrn782gs7AreLyrGpMLaZKEsh8tr4YQ,
  MemoryStorage,
  ConversationState,
  UserState,
  ConfigurationBotFrameworkAuthentication,
} = require("botbuilder");
const { EduBot } = require("./src/eduBot");

// ── Configuração do Adapter (Atualizado para Single Tenant) ──
// O adapter moderno é responsável por receber/enviar mensagens e validar tokens
const credentialsFactory = new ConfigurationServiceClientCredentialFactory({
  MicrosoftAppId: process.env.MicrosoftAppId || "",
  MicrosoftAppPassword: process.env.MicrosoftAppPassword || "",
  MicrosoftAppType: process.env.MicrosoftAppType || "SingleTenant",
  MicrosoftAppTenantId: process.env.MicrosoftAppTenantId || ""
});

const botFrameworkAuthentication = new ConfigurationBotFrameworkAuthentication(
  {},
  credentialsFactory
);

const adapter = new CloudAdapter(botFrameworkAuthentication);

// Tratamento global de erros
adapter.onTurnError = async (context, error) => {
  console.error(`\n[onTurnError] Erro não tratado: ${error}`);
  console.error(error);

  // Limpa o estado de conversa para evitar loop de erro
  await context.sendActivity(
    "⚠️ Ops! Ocorreu um erro inesperado. Por favor, tente novamente digitando **menu**."
  );
  if (conversationState) {
    await conversationState.delete(context);
  }
};

// ── Armazenamento de Estado ──────────────────────────────────
// MemoryStorage para desenvolvimento local
// Em produção: substituir por CosmosDbPartitionedStorage
const memoryStorage = new MemoryStorage();
const conversationState = new ConversationState(memoryStorage);
const userState = new UserState(memoryStorage);

// ── Instância do Bot ─────────────────────────────────────────
const bot = new EduBot(conversationState, userState);

// ── Servidor HTTP com Restify ────────────────────────────────
const server = restify.createServer();
server.use(restify.plugins.bodyParser());

server.listen(process.env.PORT || 3978, () => {
  console.log(`\n╔══════════════════════════════════════════╗`);
  console.log(`║          🎓 EduBot está rodando!         ║`);
  console.log(`╠══════════════════════════════════════════╣`);
  console.log(`║  URL: http://localhost:${process.env.PORT || 3978}/api/messages  ║`);
  console.log(`║  Modo: ${process.env.MicrosoftAppId ? "Azure (autenticado)" : "Local (sem autenticação)"}           ║`);
  console.log(`╚══════════════════════════════════════════╝\n`);
  console.log(`💡 Use o Bot Framework Emulator para testar localmente.`);
  console.log(`   Endpoint: http://localhost:${process.env.PORT || 3978}/api/messages\n`);
});

// ── Endpoint principal do bot ────────────────────────────────
// Azure Bot Service envia todas as mensagens para este endpoint
server.post("/api/messages", async (req, res) => {
  // CloudAdapter utiliza process() no lugar do antigo processActivity()
  await adapter.process(req, res, async (context) => {
    await bot.run(context);
  });
});

// ── Health check ─────────────────────────────────────────────
server.get("/health", (req, res, next) => {
  res.send({ status: "ok", bot: "EduBot", timestamp: new Date().toISOString() });
  return next();
});