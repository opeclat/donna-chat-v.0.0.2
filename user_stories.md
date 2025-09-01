# Documentação de User Stories da Aplicação

Este documento detalha todos os User Stories (Estórias de Usuário) para cada funcionalidade e wireframe da aplicação Donna. Ele serve como um guia para entender as capacidades do sistema sob a perspectiva do usuário final.

---

## Wireframe 1: Interface de Chat (`/`)

Esta é a tela principal de interação, onde o usuário conversa com a IA.

### Funcionalidades e User Stories

#### 1. Enviar Mensagens e Interagir com a IA
- **User Story:** Como um usuário, eu quero digitar uma mensagem em uma caixa de texto e pressionar "Enviar" para que eu possa fazer uma pergunta ou dar uma instrução à IA e receber uma resposta.

#### 2. Alternar Modos de Interação (Chat vs. Agente)
- **User Story:** Como um usuário, eu quero poder alternar entre o "Modo Chat" e o "Modo Agente" para que eu possa escolher o tipo de interação mais adequado para minha necessidade, seja uma consulta rápida ou a criação de um plano de ação complexo.

#### 3. Receber e Visualizar Respostas do Modo Chat
- **User Story:** Como um usuário do Modo Chat, ao fazer uma pergunta, eu quero receber uma resposta informativa e bem formatada (em markdown) da IA para que eu possa obter o conhecimento jurídico que procuro.

#### 4. Receber e Visualizar Planos do Modo Agente
- **User Story:** Como um usuário do Modo Agente, ao descrever uma tarefa, eu quero receber um plano de ação detalhado e estruturado, para que eu possa entender os passos que a IA propõe para resolver minha solicitação.

#### 5. Aprovar Planos que Exigem Aprovação
- **User Story:** Como um usuário, quando um plano gerado pelo Modo Agente for complexo ou de alto risco, eu quero ver um botão "Aprovar Plano" para que eu possa revisar e autorizar a execução, mantendo o controle sobre as ações da IA.

#### 6. Editar um Plano Antes de Aprovar
- **User Story:** Como um usuário, ao clicar em "Aprovar Plano", eu quero que um modal se abra com uma caixa de texto contendo o plano, para que eu possa fazer ajustes e edições no texto antes de confirmar a execução.

#### 7. Copiar Respostas da IA
- **User Story:** Como um usuário, eu quero ter um botão "Copiar" em cada mensagem da IA para que eu possa facilmente transferir o texto gerado para a minha área de transferência e usá-lo em outros locais.

#### 8. Abrir Respostas no Editor de Documentos
- **User Story:** Como um usuário, eu quero ter um botão "Editar no Editor" em cada mensagem da IA para que eu possa levar o conteúdo gerado diretamente para o editor de documentos e começar a trabalhar nele.

#### 9. Acessar o Menu do Usuário
- **User Story:** Como um usuário, eu quero clicar em um ícone de "Configurações" ou no meu perfil para abrir um menu com opções como "Minhas Tarefas" e "Sair", para que eu possa gerenciar minha conta e atividades.

---

## Wireframe 2: Editor de Documentos (`/editor`)

Esta tela fornece uma ferramenta rica para criar, editar e analisar documentos com a ajuda da IA.

### Funcionalidades e User Stories

#### 1. Edição de Texto Rica (Rich Text)
- **User Story:** Como um usuário, eu quero ter uma barra de ferramentas com opções de formatação como Negrito, Itálico, Sublinhado, Listas e Alinhamento (Esquerda, Centro, Direita, Justificado) para que eu possa formatar meus documentos de forma profissional.
- **User Story:** Como um usuário, eu quero poder definir diferentes níveis de título (ex: Título 1, Título 2) para que eu possa estruturar meus documentos de maneira hierárquica e clara.

#### 2. Análise Inteligente de Documento com Funções de IA
- **User Story:** Como um usuário, eu quero ter botões de "Funções" de IA que, ao serem clicados, analisam o texto do meu documento e destacam visualmente as seções relevantes na área de "Análise da IA", para que eu possa obter insights rápidos sobre o conteúdo.

#### 3. Configurar e Personalizar Funções de IA
- **User Story:** Como um usuário, eu quero poder clicar em um ícone de engrenagem para configurar cada função de IA, permitindo-me editar seu nome, a instrução (prompt) que ela usa para análise e a cor do destaque, para que eu possa personalizar as ferramentas de acordo com minhas necessidades específicas.

#### 4. Carregar Conteúdo do Chat no Editor
- **User Story:** Como um usuário, quando eu clico em "Editar no Editor" em uma mensagem no chat, eu quero que o conteúdo daquela mensagem seja automaticamente carregado no Editor de Documentos, para que eu possa continuar meu trabalho sem interrupções.

#### 5. Exportar Documento
- **User Story:** Como um usuário, eu quero ter um botão "Exportar .docx" para que eu possa salvar meu trabalho em um formato de arquivo padrão e usá-lo fora da aplicação. (Nota: Atualmente um protótipo).

---

## Wireframe 3: Minhas Tarefas (`/tasks`)

Esta tela serve como um painel para o usuário acompanhar o progresso dos planos que foram aprovados e enviados para execução.

### Funcionalidades e User Stories

#### 1. Visualizar Histórico de Tarefas
- **User Story:** Como um usuário, ao navegar para "Minhas Tarefas", eu quero ver uma lista de todos os planos que eu aprovei, com o nome da tarefa e a data de envio, para que eu tenha um histórico do meu trabalho.

#### 2. Acompanhar Status da Tarefa
- **User Story:** Como um usuário, eu quero ver um status claro para cada tarefa (ex: "Concluído", "Em andamento", "Erro"), para que eu possa saber rapidamente o estado atual de cada uma.

#### 3. Ver Detalhes e Progresso das Etapas
- **User Story:** Como um usuário, eu quero poder expandir uma tarefa para ver as etapas individuais do plano e o status de cada uma (ex: "Concluído", "Pendente"), para que eu possa acompanhar o progresso em detalhes.

#### 4. Receber Notas do Agente
- **User Story:** Como um usuário, eu quero poder ver notas ou mensagens deixadas pelo agente de IA sobre uma tarefa específica, para que eu possa receber informações contextuais ou alertas sobre a execução.

#### 5. Abrir Documento Finalizado
- **User Story:** Como um usuário, quando uma tarefa estiver com o status "Concluído", eu quero que um botão "Abrir Documento Final" apareça, para que eu possa acessar o resultado final do trabalho do agente diretamente no editor.