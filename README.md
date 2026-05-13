# 🎓 EduBot Azure — Guia Completo de Instalação e Deploy

Bot de suporte universitário construído com **Azure Bot Service** + **Bot Framework SDK v4** (Node.js).

---

## 📋 Pré-requisitos

Antes de começar, instale e configure:

| Ferramenta | Link | Para quê |
|---|---|---|
| Node.js 18+ | https://nodejs.org | Rodar o bot |
| VS Code | https://code.visualstudio.com | Editar o código |
| Bot Framework Emulator | https://github.com/microsoft/BotFramework-Emulator/releases | Testar localmente |
| Azure CLI | https://docs.microsoft.com/cli/azure/install | Deploy na nuvem |
| Conta Azure | https://portal.azure.com | Hospedagem |

---

## 🚀 PARTE 1 — Rodar Localmente (sem Azure)

### Passo 1 — Clonar/abrir o projeto no VS Code

```bash
# Abra o terminal integrado do VS Code (Ctrl + `)
cd edubot-azure
```

### Passo 2 — Instalar dependências

```bash
npm install
```

### Passo 3 — Configurar variáveis de ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env
```

Abra o arquivo `.env` no VS Code. **Para testar localmente**, deixe as variáveis vazias mesmo:

```env
MicrosoftAppId=
MicrosoftAppPassword=
MicrosoftAppTenantId=
PORT=3978
```

> ⚠️ Com `MicrosoftAppId` vazio, o bot roda sem autenticação — perfeito para testes locais.

### Passo 4 — Iniciar o bot

```bash
npm start
```

Você verá no terminal:
```
╔══════════════════════════════════════════╗
║          🎓 EduBot está rodando!         ║
╠══════════════════════════════════════════╣
║  URL: http://localhost:3978/api/messages ║
║  Modo: Local (sem autenticação)          ║
╚══════════════════════════════════════════╝
```

### Passo 5 — Testar com Bot Framework Emulator

1. Abra o **Bot Framework Emulator**
2. Clique em **"Open Bot"**
3. Na URL do Bot, digite: `http://localhost:3978/api/messages`
4. Deixe **App ID** e **App Password** em branco
5. Clique em **"Connect"**
6. Pronto! O chat abre e você pode testar

**RAs para testar:**
- `12345` → Ana Silva (Engenharia de Software)
- `67890` → Pedro Souza (Ciência da Computação)

---

## ☁️ PARTE 2 — Deploy no Azure

### Passo 1 — Login no Azure CLI

Abra o terminal do VS Code e execute:

```bash
az login
```

Um browser vai abrir para você fazer login com sua conta Microsoft. Após logar, volte ao terminal.

### Passo 2 — Criar o App Registration (identidade do bot)

```bash
# Substitua "edubot-universitario" por um nome único de sua escolha
az ad app create --display-name "edubot-universitario" --sign-in-audience AzureADandPersonalMicrosoftAccount
```

O comando retorna um JSON. **Anote o valor de `appId`** (ex: `a1b2c3d4-...`).

### Passo 3 — Criar a senha do App

```bash
# Substitua SEU_APP_ID pelo appId do passo anterior
az ad app credential reset --id SEU_APP_ID --display-name "EduBotSecret"
```

**Anote o valor de `password`** que aparecer. Ele **não aparece novamente**.

### Passo 4 — Criar o Resource Group

```bash
# Cria um grupo de recursos na região de São Paulo
az group create --name "rg-edubot" --location "brazilsouth"
```

### Passo 5 — Criar o App Service Plan (servidor)

```bash
# Plano gratuito F1 para testes
az appservice plan create \
  --name "plan-edubot" \
  --resource-group "rg-edubot" \
  --sku F1 \
  --is-linux
```

### Passo 6 — Criar o Web App

```bash
# Substitua "edubot-universitario-app" por um nome único
az webapp create \
  --name "edubot-universitario-app" \
  --resource-group "rg-edubot" \
  --plan "plan-edubot" \
  --runtime "NODE:18-lts"
```

### Passo 7 — Configurar variáveis de ambiente no Azure

```bash
# Substitua pelos valores dos passos 2 e 3
az webapp config appsettings set \
  --name "edubot-universitario-app" \
  --resource-group "rg-edubot" \
  --settings \
    MicrosoftAppId="SEU_APP_ID" \
    MicrosoftAppPassword="SUA_SENHA" \
    WEBSITE_NODE_DEFAULT_VERSION="18-lts"
```

### Passo 8 — Fazer o deploy do código

```bash
# Cria o arquivo zip com o código (excluindo node_modules)
zip -r edubot.zip . --exclude "node_modules/*" --exclude ".git/*" --exclude ".env"

# Faz o deploy
az webapp deploy \
  --name "edubot-universitario-app" \
  --resource-group "rg-edubot" \
  --src-path "edubot.zip" \
  --type zip
```

> ⚠️ **No Windows (PowerShell)**, use este comando para criar o zip:
> ```powershell
> Compress-Archive -Path * -DestinationPath edubot.zip -Force
> ```

### Passo 9 — Criar o Azure Bot

Acesse o **Portal Azure** (portal.azure.com):

1. Clique em **"Criar um recurso"**
2. Pesquise **"Azure Bot"**
3. Clique em **Criar**
4. Preencha:
   - **Bot handle:** `edubot-universitario` (nome único)
   - **Subscription:** sua assinatura
   - **Resource Group:** `rg-edubot`
   - **Pricing tier:** `F0` (gratuito)
   - **Microsoft App ID:** cole o App ID do Passo 2
5. Clique em **Review + Create** → **Create**

### Passo 10 — Configurar o Messaging Endpoint

Após criar o Azure Bot:

1. No portal, abra o recurso **Azure Bot** criado
2. Clique em **"Configuration"** no menu lateral
3. Em **Messaging endpoint**, coloque:
   ```
   https://edubot-universitario-app.azurewebsites.net/api/messages
   ```
   *(substitua pelo nome do seu Web App)*
4. Clique em **Apply**

### Passo 11 — Testar no Azure

1. No Azure Bot, clique em **"Test in Web Chat"** no menu lateral
2. Converse com o bot diretamente no portal! 🎉

---

## 💬 PARTE 3 — Conectar ao Microsoft Teams (opcional)

1. No Azure Bot → **Channels**
2. Clique no ícone do **Microsoft Teams**
3. Aceite os termos e clique em **Save**
4. Clique em **"Open in Teams"** para adicionar o bot ao Teams

---

## 🗂️ Estrutura do Projeto

```
edubot-azure/
│
├── index.js              # Servidor principal (Restify + Adapter)
├── package.json          # Dependências do projeto
├── .env.example          # Modelo das variáveis de ambiente
├── .env                  # Suas variáveis (NÃO commitar no Git!)
├── .gitignore
│
├── src/
│   └── eduBot.js         # Lógica completa do bot (diálogos, estados)
│
├── data/
│   └── universidade.js   # Banco de dados simulado (alunos, horários, provas)
│
└── deploy/
    └── azuredeploy.json  # Template ARM para deploy automatizado
```

---

## 🧩 Como Funciona o Código

```
Usuário envia mensagem
        ↓
  index.js (Adapter)        ← Recebe HTTP POST do Azure
        ↓
  eduBot.js (run)           ← Intercepta ações especiais (docs, FAQ)
        ↓
  onMessage handler         ← Máquina de estados
        ↓
  ┌─────────────────────────────────┐
  │  ESTADO: aguardando_ra          │ → processarLogin()
  │  ESTADO: logado                 │ → processarMenuPrincipal()
  │  ESTADO: aguardando_horario     │ → processarConsultaHorario()
  │  ESTADO: aguardando_prova       │ → processarConsultaProva()
  └─────────────────────────────────┘
        ↓
  Resposta enviada ao usuário via Azure Bot Channel
```

---

## 🔧 Dicas de Desenvolvimento

### Atualizar o código após mudanças

```bash
# Recria o zip e faz novo deploy
zip -r edubot.zip . --exclude "node_modules/*" --exclude ".git/*" --exclude ".env"
az webapp deploy --name "edubot-universitario-app" --resource-group "rg-edubot" --src-path "edubot.zip" --type zip
```

### Ver logs em tempo real

```bash
az webapp log tail --name "edubot-universitario-app" --resource-group "rg-edubot"
```

### Adicionar um novo aluno no banco de dados

Abra `data/universidade.js` e adicione no objeto `alunos`:

```javascript
"11111": {
  nome: "Maria Oliveira",
  curso: "Sistemas de Informação",
  periodo: 2,
  ra: "11111",
  email: "maria.oliveira@uni.edu.br",
  situacao: "Matriculado",
  disciplinas: ["Cálculo I", "Programação Orientada a Objetos"],
},
```

---

## ❓ Problemas Comuns

| Erro | Solução |
|---|---|
| `Cannot find module 'botbuilder'` | Execute `npm install` novamente |
| Bot não responde no Emulator | Verifique se o servidor está rodando na porta 3978 |
| `401 Unauthorized` no Azure | Confira o MicrosoftAppId e MicrosoftAppPassword no `.env` |
| `502 Bad Gateway` no Azure | Verifique os logs com `az webapp log tail` |
| Mensagens não chegam no Teams | Confirme o Messaging Endpoint no Azure Bot |

---

## 📞 Recursos Úteis

- [Documentação Azure Bot Service](https://docs.microsoft.com/azure/bot-service)
- [Bot Framework SDK Node.js](https://github.com/microsoft/botbuilder-js)
- [Bot Framework Emulator](https://github.com/microsoft/BotFramework-Emulator)
- [Exemplos oficiais Microsoft](https://github.com/microsoft/BotBuilder-Samples)
