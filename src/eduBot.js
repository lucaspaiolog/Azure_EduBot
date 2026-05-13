// ============================================================
//  src/eduBot.js
//  Lógica principal do EduBot — Azure Bot Service
// ============================================================

const { ActivityHandler, MessageFactory, CardFactory } = require("botbuilder");
const db = require("../data/universidade");

// Estados de conversa para o fluxo de login
const ESTADO = {
  AGUARDANDO_RA: "aguardando_ra",
  LOGADO: "logado",
  AGUARDANDO_DISCIPLINA_HORARIO: "aguardando_disciplina_horario",
  AGUARDANDO_DISCIPLINA_PROVA: "aguardando_disciplina_prova",
};

class EduBot extends ActivityHandler {
  constructor(conversationState, userState) {
    super();

    // Acessores de estado
    this.conversationState = conversationState;
    this.userState = userState;
    this.estadoAcessor = conversationState.createProperty("estado");
    this.alunoAcessor = userState.createProperty("aluno");

    // ── Quando o usuário manda uma mensagem ─────────────────
    this.onMessage(async (context, next) => {
      const estadoAtual = await this.estadoAcessor.get(context, null);
      const alunoAtual = await this.alunoAcessor.get(context, null);
      const texto = context.activity.text?.trim().toLowerCase() || "";

      // Comandos globais que funcionam em qualquer estado
      if (texto === "sair" || texto === "logout" || texto === "deslogar") {
        await this.alunoAcessor.set(context, null);
        await this.estadoAcessor.set(context, null);
        await context.sendActivity(
          MessageFactory.text("👋 Sessão encerrada. Até logo! Digite qualquer coisa para começar novamente.")
        );
        await this.salvarEstado(context);
        return await next();
      }

      if (texto === "menu" || texto === "inicio" || texto === "início" || texto === "voltar") {
        if (alunoAtual) {
          await this.estadoAcessor.set(context, ESTADO.LOGADO);
          await this.enviarMenuPrincipal(context, alunoAtual);
          await this.salvarEstado(context);
          return await next();
        }
      }

      // ── Máquina de estados ──────────────────────────────
      if (!estadoAtual || !alunoAtual) {
        // Primeiro acesso ou não logado
        if (!estadoAtual) {
          await this.enviarBoasVindas(context);
          await this.estadoAcessor.set(context, ESTADO.AGUARDANDO_RA);
        } else if (estadoAtual === ESTADO.AGUARDANDO_RA) {
          await this.processarLogin(context, texto);
        }
      } else if (estadoAtual === ESTADO.LOGADO) {
        await this.processarMenuPrincipal(context, texto, alunoAtual);
      } else if (estadoAtual === ESTADO.AGUARDANDO_DISCIPLINA_HORARIO) {
        await this.processarConsultaHorario(context, texto, alunoAtual);
      } else if (estadoAtual === ESTADO.AGUARDANDO_DISCIPLINA_PROVA) {
        await this.processarConsultaProva(context, texto, alunoAtual);
      }

      await this.salvarEstado(context);
      await next();
    });

    // ── Quando um novo membro entra na conversa ─────────────
    this.onMembersAdded(async (context, next) => {
      for (const member of context.activity.membersAdded) {
        if (member.id !== context.activity.recipient.id) {
          await this.enviarBoasVindas(context);
          await this.estadoAcessor.set(context, ESTADO.AGUARDANDO_RA);
          await this.salvarEstado(context);
        }
      }
      await next();
    });
  }

  // ── Boas-vindas ─────────────────────────────────────────────
  async enviarBoasVindas(context) {
    const card = CardFactory.heroCard(
      "🎓 Bem-vindo ao EduBot!",
      "Seu assistente universitário inteligente. Estou aqui para te ajudar com horários, provas, documentos e muito mais!",
      [],
      [{ type: "imBack", title: "🚀 Começar", value: "começar" }]
    );
    await context.sendActivity(MessageFactory.attachment(card));
    await context.sendActivity(
      MessageFactory.text("Para começar, por favor informe seu **Registro Acadêmico (RA)**:")
    );
  }

  // ── Login com RA ─────────────────────────────────────────────
  async processarLogin(context, ra) {
    const raLimpo = ra.replace(/\D/g, ""); // Remove não-dígitos
    const aluno = db.alunos[raLimpo];

    if (aluno) {
      await this.alunoAcessor.set(context, aluno);
      await this.estadoAcessor.set(context, ESTADO.LOGADO);
      await context.sendActivity(
        MessageFactory.text(`✅ Identificado com sucesso!\n\nOlá, **${aluno.nome}**! Curso: ${aluno.curso} — ${aluno.periodo}º período.`)
      );
      await this.enviarMenuPrincipal(context, aluno);
    } else {
      await context.sendActivity(
        MessageFactory.text(
          `❌ RA **${ra}** não encontrado.\n\n` +
          `💡 *Para testar, use os RAs de exemplo:*\n` +
          `• **12345** — Ana Silva (Engenharia de Software)\n` +
          `• **67890** — Pedro Souza (Ciência da Computação)\n\n` +
          `Digite seu RA novamente:`
        )
      );
    }
  }

  // ── Menu Principal ───────────────────────────────────────────
  async enviarMenuPrincipal(context, aluno) {
    const card = CardFactory.heroCard(
      `📚 O que você precisa, ${aluno.nome.split(" ")[0]}?`,
      `Selecione uma opção ou digite sua dúvida:`,
      [],
      [
        { type: "imBack", title: "📅 Horários de Aulas", value: "1" },
        { type: "imBack", title: "📝 Próximas Provas", value: "2" },
        { type: "imBack", title: "📄 Documentos", value: "3" },
        { type: "imBack", title: "📢 Eventos e Bolsas", value: "4" },
        { type: "imBack", title: "❓ Dúvidas / FAQ", value: "5" },
        { type: "imBack", title: "🎓 Meu Perfil", value: "6" },
      ]
    );
    await context.sendActivity(MessageFactory.attachment(card));
  }

  // ── Processar escolha do menu ────────────────────────────────
  async processarMenuPrincipal(context, texto, aluno) {
    // Mapeamento de palavras-chave para opções
    const mapa = {
      "1": "horario", horário: "horario", horario: "horario", aula: "horario", aulas: "horario",
      "2": "prova", prova: "prova", provas: "prova", "prova ": "prova", exame: "prova",
      "3": "documentos", documento: "documentos", documentos: "documentos",
        declaração: "documentos", declaracao: "documentos", histórico: "documentos", historico: "documentos",
      "4": "eventos", evento: "eventos", eventos: "eventos", bolsa: "eventos", bolsas: "eventos",
      "5": "faq", dúvida: "faq", duvida: "faq", "faq": "faq", ajuda: "faq", pergunta: "faq",
      "6": "perfil", perfil: "perfil", meu: "perfil",
    };

    const opcao = mapa[texto] || this.detectarIntencao(texto);

    switch (opcao) {
      case "horario":
        await this.iniciarConsultaHorario(context, aluno);
        break;
      case "prova":
        await this.iniciarConsultaProva(context, aluno);
        break;
      case "documentos":
        await this.mostrarDocumentos(context, aluno);
        break;
      case "eventos":
        await this.mostrarEventos(context);
        break;
      case "faq":
        await this.mostrarFaq(context);
        break;
      case "perfil":
        await this.mostrarPerfil(context, aluno);
        break;
      default:
        await context.sendActivity(
          MessageFactory.text(
            `🤔 Não entendi "${context.activity.text}". Tente digitar o **número da opção** (1 a 6) ou uma palavra-chave como *horário*, *prova*, *documento*.\n\n` +
            `Digite **menu** para ver o menu novamente.`
          )
        );
        await this.enviarMenuPrincipal(context, aluno);
    }
  }

  // ── Detecção simples de intenção ────────────────────────────
  detectarIntencao(texto) {
    if (texto.includes("hor") || texto.includes("aula")) return "horario";
    if (texto.includes("prov") || texto.includes("exame") || texto.includes("test")) return "prova";
    if (texto.includes("doc") || texto.includes("declar") || texto.includes("histor")) return "documentos";
    if (texto.includes("event") || texto.includes("bolsa") || texto.includes("feira")) return "eventos";
    if (texto.includes("duvid") || texto.includes("dúvid") || texto.includes("faq") || texto.includes("secret")) return "faq";
    if (texto.includes("perfil") || texto.includes("meu") || texto.includes("dados")) return "perfil";
    return null;
  }

  // ── Horários ─────────────────────────────────────────────────
  async iniciarConsultaHorario(context, aluno) {
    await this.estadoAcessor.set(context, ESTADO.AGUARDANDO_DISCIPLINA_HORARIO);

    const botoes = aluno.disciplinas.map((d) => ({
      type: "imBack",
      title: d,
      value: d,
    }));
    botoes.push({ type: "imBack", title: "↩ Voltar ao Menu", value: "menu" });

    const card = CardFactory.heroCard(
      "📅 Consulta de Horários",
      "Selecione a disciplina que deseja consultar:",
      [],
      botoes
    );
    await context.sendActivity(MessageFactory.attachment(card));
  }

  async processarConsultaHorario(context, texto, aluno) {
    if (texto === "menu" || texto === "voltar") {
      await this.estadoAcessor.set(context, ESTADO.LOGADO);
      await this.enviarMenuPrincipal(context, aluno);
      return;
    }

    // Busca a disciplina (case-insensitive, parcial)
    const disciplina = aluno.disciplinas.find(
      (d) => d.toLowerCase().includes(texto) || texto.includes(d.toLowerCase())
    );

    if (disciplina && db.horarios[disciplina]) {
      const h = db.horarios[disciplina];
      await context.sendActivity(
        MessageFactory.text(
          `📅 **${disciplina}**\n\n` +
          `👨‍🏫 Professor: ${h.professor}\n` +
          `📍 Sala: ${h.sala}\n` +
          `🕐 Horário: ${h.horario}\n` +
          `📆 Próximo encontro: **${h.proximo_encontro}**`
        )
      );

      // Oferecer consultar outra ou voltar
      const card = CardFactory.heroCard("", "", [], [
        { type: "imBack", title: "📅 Consultar outra disciplina", value: "horario" },
        { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
      ]);
      await context.sendActivity(MessageFactory.attachment(card));
      await this.estadoAcessor.set(context, ESTADO.LOGADO);
    } else {
      await context.sendActivity(
        MessageFactory.text(
          `❌ Disciplina não encontrada. Tente digitar o nome da disciplina ou escolha uma das opções acima.`
        )
      );
    }
  }

  // ── Provas ───────────────────────────────────────────────────
  async iniciarConsultaProva(context, aluno) {
    await this.estadoAcessor.set(context, ESTADO.AGUARDANDO_DISCIPLINA_PROVA);

    // Mostrar todas as provas de uma vez como cards
    await context.sendActivity(MessageFactory.text("📝 **Suas próximas provas:**\n"));

    for (const disc of aluno.disciplinas) {
      const p = db.provas[disc];
      if (p) {
        await context.sendActivity(
          MessageFactory.text(
            `📝 **${disc}**\n` +
            `📅 Data: **${p.data}** às **${p.horario}**\n` +
            `📍 Sala: ${p.sala}\n` +
            `📖 Conteúdo: ${p.conteudo}`
          )
        );
      }
    }

    const card = CardFactory.heroCard("", "", [], [
      { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
    ]);
    await context.sendActivity(MessageFactory.attachment(card));
    await this.estadoAcessor.set(context, ESTADO.LOGADO);
  }

  async processarConsultaProva(context, texto, aluno) {
    await this.estadoAcessor.set(context, ESTADO.LOGADO);
    await this.enviarMenuPrincipal(context, aluno);
  }

  // ── Documentos ───────────────────────────────────────────────
  async mostrarDocumentos(context, aluno) {
    const card = CardFactory.heroCard(
      "📄 Documentos Acadêmicos",
      `Olá ${aluno.nome}! Qual documento você precisa?`,
      [],
      [
        { type: "imBack", title: "📋 Declaração de Matrícula", value: "gerar_declaracao" },
        { type: "imBack", title: "📊 Histórico Escolar", value: "gerar_historico" },
        { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
      ]
    );
    await context.sendActivity(MessageFactory.attachment(card));
  }

  // ── Eventos ──────────────────────────────────────────────────
  async mostrarEventos(context) {
    await context.sendActivity(MessageFactory.text("📢 **Eventos e Oportunidades:**\n"));

    for (const e of db.eventos) {
      await context.sendActivity(
        MessageFactory.text(
          `🎯 **${e.titulo}**\n` +
          `📅 ${e.data}\n` +
          `📍 ${e.local}\n` +
          `ℹ️ ${e.descricao}`
        )
      );
    }

    const card = CardFactory.heroCard("", "", [], [
      { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
    ]);
    await context.sendActivity(MessageFactory.attachment(card));
  }

  // ── FAQ ──────────────────────────────────────────────────────
  async mostrarFaq(context) {
    await context.sendActivity(MessageFactory.text("❓ **Perguntas Frequentes:**\n"));

    const botoes = db.faq.map((item, i) => ({
      type: "imBack",
      title: `${i + 1}. ${item.pergunta}`,
      value: `faq_${i}`,
    }));
    botoes.push({ type: "imBack", title: "↩ Voltar ao Menu", value: "menu" });

    const card = CardFactory.heroCard(
      "Selecione uma pergunta:",
      "",
      [],
      botoes
    );
    await context.sendActivity(MessageFactory.attachment(card));
  }

  // ── Perfil ───────────────────────────────────────────────────
  async mostrarPerfil(context, aluno) {
    await context.sendActivity(
      MessageFactory.text(
        `🎓 **Seus Dados Acadêmicos**\n\n` +
        `👤 Nome: **${aluno.nome}**\n` +
        `🆔 RA: ${aluno.ra}\n` +
        `📚 Curso: ${aluno.curso}\n` +
        `📆 Período: ${aluno.periodo}º período\n` +
        `📧 E-mail: ${aluno.email}\n` +
        `✅ Situação: ${aluno.situacao}\n\n` +
        `**Disciplinas matriculadas:**\n` +
        aluno.disciplinas.map((d) => `• ${d}`).join("\n")
      )
    );

    const card = CardFactory.heroCard("", "", [], [
      { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
      { type: "imBack", title: "🚪 Sair", value: "sair" },
    ]);
    await context.sendActivity(MessageFactory.attachment(card));
  }

  // ── Salvar estado ─────────────────────────────────────────────
  async salvarEstado(context) {
    await this.conversationState.saveChanges(context, false);
    await this.userState.saveChanges(context, false);
  }

  // ── Processar ações especiais (botões de documentos/FAQ) ──────
  async run(context) {
    const texto = context.activity.text?.trim().toLowerCase() || "";
    const alunoAtual = await this.alunoAcessor.get(context, null);

    // Interceptar ações de documentos e FAQ antes do fluxo normal
    if (alunoAtual) {
      if (texto === "gerar_declaracao") {
        await context.sendActivity(
          MessageFactory.text(
            `📋 **Declaração de Matrícula Gerada!**\n\n` +
            `─────────────────────────────\n` +
            `**UNIVERSIDADE EDUBOT**\n` +
            `**DECLARAÇÃO DE MATRÍCULA**\n` +
            `─────────────────────────────\n\n` +
            `Declaramos que **${alunoAtual.nome}**, portador do RA **${alunoAtual.ra}**, está regularmente matriculado no curso de **${alunoAtual.curso}**, no **${alunoAtual.periodo}º período**, no semestre letivo 2025/1.\n\n` +
            `📅 Emitido em: ${new Date().toLocaleDateString("pt-BR")}\n\n` +
            `✅ *Documento válido para fins acadêmicos. Para versão com assinatura digital, acesse o Portal do Aluno.*`
          )
        );
        const card = CardFactory.heroCard("", "", [], [
          { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
        ]);
        await context.sendActivity(MessageFactory.attachment(card));
        await this.salvarEstado(context);
        return;
      }

      if (texto === "gerar_historico") {
        await context.sendActivity(
          MessageFactory.text(
            `📊 **Histórico Escolar**\n\n` +
            `Aluno: **${alunoAtual.nome}** | RA: ${alunoAtual.ra}\n` +
            `Curso: ${alunoAtual.curso}\n\n` +
            `**Disciplinas cursadas (semestre atual):**\n` +
            alunoAtual.disciplinas.map((d) => `• ${d} — Em andamento`).join("\n") +
            `\n\n✅ *Para histórico completo com notas, acesse o Portal do Aluno ou a Secretaria Acadêmica.*`
          )
        );
        const card = CardFactory.heroCard("", "", [], [
          { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
        ]);
        await context.sendActivity(MessageFactory.attachment(card));
        await this.salvarEstado(context);
        return;
      }

      // Responder perguntas do FAQ
      if (texto.startsWith("faq_")) {
        const idx = parseInt(texto.replace("faq_", ""));
        const item = db.faq[idx];
        if (item) {
          await context.sendActivity(
            MessageFactory.text(`❓ **${item.pergunta}**\n\n${item.resposta}`)
          );
          const card = CardFactory.heroCard("", "", [], [
            { type: "imBack", title: "❓ Ver mais perguntas", value: "5" },
            { type: "imBack", title: "↩ Voltar ao Menu", value: "menu" },
          ]);
          await context.sendActivity(MessageFactory.attachment(card));
          await this.salvarEstado(context);
          return;
        }
      }
    }

    await super.run(context);
  }
}

module.exports.EduBot = EduBot;
