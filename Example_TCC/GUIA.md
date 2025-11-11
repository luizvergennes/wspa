# Guia para Elaboração de TCC de Produto (Baseado em Modelo de Sucesso)

Este guia detalha como estruturar seu Trabalho de Conclusão de Curso com foco em desenvolvimento de produto, seguindo um modelo que foi elogiado por sua clareza, rigor técnico e organização lógica.

## Filosofia Geral do Documento

O documento de referência segue uma narrativa coesa e profissional:
1.  **Por que este projeto deve existir?** (Modelo de Negócio)
2.  **O que exatamente será construído e como?** (Especificação do Produto)
3.  **Como foi construído na prática?** (Desenvolvimento)
4.  **A construção funciona como esperado?** (Resultados/Testes)
5.  **Qual a conclusão e o que vem a seguir?** (Análise Crítica)

Manter essa linha de raciocínio tornará seu trabalho claro, lógico e fácil de avaliar.

---

## Capítulo 1: Modelo de Negócio

**Propósito:** Justificar a relevância do seu projeto do ponto de vista de mercado, social e tecnológico. Você precisa convencer o leitor de que existe um problema real e que sua ideia é uma solução viável e inovadora.

### 1.1 Introdução
*   **O que fazer:** Apresente o contexto geral da sua área de atuação. Introduza os conceitos-chave (ex: aplicativos móveis, Interação Humano-Computador, acessibilidade) que serão a base do seu trabalho.
*   **Guia Técnico:** Comece amplo e vá afunilando até chegar no seu nicho. Use citações para embasar a importância do tema. O objetivo é mostrar que você entende o cenário onde seu produto se insere.
*   **Pontos-Chave do Exemplo:** O autor conectou três áreas (apps, IHC, museus) para criar um contexto único e relevante para o projeto "Museo".

### 1.2 Formulação do Problema
*   **O que fazer:** Defina claramente qual é a "dor" que seu projeto resolve. Seja específico.
*   **Guia Técnico:** Use dados e estatísticas para dimensionar o problema (ex: "15% da população mundial possui alguma deficiência"). Cite fontes confiáveis (OMS, institutos de pesquisa). Isso demonstra que o problema não é uma suposição sua, mas um fato constatado.
*   **Pontos-Chave do Exemplo:** A seção foi direto ao ponto: museus são visuais e, portanto, excludentes para deficientes visuais. Simples e poderoso.

### 1.3 Solução Proposta
*   **O que fazer:** Apresente sua solução em alto nível. Descreva o que é o produto, para quem ele se destina e como ele funciona.
*   **Guia Técnico:** Introduza o conceito do seu produto (ex: `white-label`, plataforma, sistema). Apresente o cliente/cenário de teste (ex: Museu MOVI). Detalhe as principais funcionalidades e a tecnologia central (ex: Beacons). Use **personas** para humanizar seu público-alvo e demonstrar que você pensou na experiência do usuário (UX).
*   **Pontos-Chave do Exemplo:** O uso do **Business Model Canvas** (Figura 1) é um diferencial enorme. É uma ferramenta visual e profissional que resume todo o modelo de negócio em uma única página. Faça um!

### 1.4 Delimitação do Escopo
*   **O que fazer:** Deixe 100% claro o que você entregou e o que ficou para o futuro.
*   **Guia Técnico:** Crie tabelas de versionamento (ex: "Versionamento do aplicativo para visitantes"). Liste as funcionalidades e classifique-as (ex: MVP, v1.1, v1.2). Isso gerencia as expectativas do avaliador e mostra profissionalismo no planejamento.
*   **Pontos-Key do Exemplo:** As tabelas 1 e 2 são um dos pontos mais fortes do documento. Elas mostram exatamente o que foi feito, o que era o mínimo esperado (MVP) e o que foi além.

### 1.5 Justificativa
*   **O que fazer:** Responda à pergunta: "Por que este projeto é importante?".
*   **Guia Técnico:** Use argumentos fortes. Cite planos nacionais, leis, pesquisas de mercado (ex: "pesquisa da Oi mostrou que 56% dos entrevistados..."). Conecte a sua solução a uma necessidade social ou de mercado maior.

### 1.6 Levantamento de Soluções Existentes
*   **O que fazer:** Mostre que você pesquisou o mercado e sabe quem são seus "concorrentes".
*   **Guia Técnico:** Descreva brevemente 3-4 soluções similares. Em seguida, crie **tabelas comparativas**. Uma para funcionalidades ("features") e outra para custos. Isso organiza a análise e posiciona sua solução, destacando seus diferenciais.
*   **Pontos-Chave do Exemplo:** As tabelas 3 e 4 são excelentes. Elas permitem uma análise rápida e visual dos concorrentes, mostrando onde o "Museo" se destaca (múltiplos tours, gratuito para o visitante, etc.).

### 1.7 Objetivos (Geral e Específicos)
*   **O que fazer:** Defina formalmente o que você se propôs a fazer.
*   **Guia Técnico:**
    *   **Objetivo Geral:** Uma única frase que resume a missão do projeto.
    *   **Objetivos Específicos:** Uma lista de 4-5 metas concretas, mensuráveis e que, somadas, levam ao objetivo geral (ex: "Implementar dispositivos...", "Desenvolver o aplicativo...", "Realizar testes...").

---

## Capítulo 2: Especificação do Produto

**Propósito:** Detalhar as decisões de engenharia e a arquitetura do seu sistema. É o capítulo mais técnico, onde você mostra seu conhecimento em tecnologia e design de software.

### 2.1 Tecnologias
*   **O que fazer:** Justifique a escolha de cada tecnologia principal do seu projeto.
*   **Guia Técnico:** Crie uma subseção para cada parte da sua stack (Front-end, Back-end, Banco de Dados, etc.). Para cada uma, apresente as alternativas (ex: Flutter vs. React Native) e explique por que você escolheu a sua opção com base em critérios técnicos (desempenho, ecossistema, compatibilidade, etc.). Isso mostra que suas decisões foram deliberadas, não aleatórias.

### 2.2 Documentação dos Aplicativos
*   **O que fazer:** Apresente a especificação formal dos seus sistemas.
*   **Guia Técnico:** Divida por sistema (ex: Aplicativo Guia, Aplicativo Admin). Para cada um, inclua:
    1.  **Requisitos Funcionais (Tabela):** O que o sistema *faz*.
    2.  **Requisitos Não Funcionais (Tabela):** As restrições e qualidades do sistema (ex: deve rodar em Android/iOS, deve ser offline).
    3.  **Regras de Negócio (Tabela):** As condições para as funcionalidades (ex: "Para favoritar uma obra, o usuário deve estar autenticado").
    4.  **Diagrama de Casos de Uso:** Um diagrama UML que mostra os atores e suas interações com o sistema. É um padrão de mercado para documentação.
    5.  **Design de Telas:** Inclua imagens do protótipo e, se possível, um link para a ferramenta de design (Figma, Adobe XD). Isso torna o produto muito mais concreto para o leitor.

### 2.3 Back-end da Aplicação
*   **O que fazer:** Documente sua API.
*   **Guia Técnico:** Explique a arquitetura da sua API (ex: REST). O padrão-ouro é fornecer um link para uma documentação interativa gerada por ferramentas como **Swagger** ou Postman.
*   **Pontos-Chave do Exemplo:** Fornecer um link para o SwaggerHub é uma prática de nível profissional e impressiona qualquer avaliador.

---

## Capítulo 3: Desenvolvimento

**Propósito:** Descrever o processo de construção do software. Aqui você mostra o "código por trás das cortinas", explicando os detalhes de implementação mais importantes.

### 3.1 Back-end
*   **O que fazer:** Detalhe a implementação do seu servidor.
*   **Guia Técnico:** Mencione as versões das ferramentas (Node.js, SQLite). Explique as bibliotecas e frameworks chave (ex: Hono). Fale sobre aspectos de desempenho. Explique a arquitetura (ex: uso de `middlewares`). Isso mostra profundidade técnica.

### 3.2 Front-end
*   **O que fazer:** Detalhe a implementação dos seus aplicativos clientes.
*   **Guia Técnico:** Explique a estrutura de pastas do projeto. Descreva os algoritmos e lógicas mais complexas. Explique o gerenciamento de estado (ex: `provider`).
*   **Pontos-Chave do Exemplo:** Incluir **screenshots do aplicativo final** é fundamental. Mostra o resultado prático do desenvolvimento.

---

## Capítulo 4: Resultados (Testes)

**Propósito:** Provar que seu sistema funciona e avaliar sua qualidade através de testes estruturados.

### 4.1 Metodologia de Testes
*   **O que fazer:** Descreva como você planejou e executou os testes.
*   **Guia Técnico:** Separe os testes por tipo:
    *   **Teste de Comunicação/Técnico:** Verificou a funcionalidade principal (ex: detecção dos beacons).
    *   **Teste de Usabilidade:** Avaliou a facilidade de uso. Explique quem foram os testadores (ex: "familiares alinhados com as personas") e qual roteiro eles seguiram.
    *   **Teste de Acessibilidade:** Verificou se os recursos de acessibilidade funcionam. Explique a ferramenta usada (ex: "leitor de tela nativo do Android").

### 4.2 Resultados e Observações
*   **O que fazer:** Apresente os resultados de forma honesta, incluindo os problemas encontrados.
*   **Guia Técnico:** Para cada tipo de teste, descreva o que foi observado. Seja transparente sobre as falhas (ex: "demora no carregamento", "falta de descrição em imagens"). Em uma seção de "Observações", analise a **causa raiz** dos problemas (ex: "servidores gratuitos") e proponha soluções. Isso mostra maturidade e capacidade de análise crítica.

### 4.3 Testes em Ambiente Real
*   **O que fazer:** Se possível, teste sua solução no ambiente para o qual ela foi projetada.
*   **Pontos-Chave do Exemplo:** A seção **"Testes no MOVI"** é o ponto alto deste capítulo. Levar o projeto para o museu e testá-lo no local dá uma credibilidade imensa ao trabalho. Descreva o processo: a negociação com os responsáveis, a configuração dos beacons no local e a execução do percurso. O feedback positivo dos responsáveis pelo museu é uma validação externa muito poderosa.

---

## Capítulo 5: Análise Crítica

**Propósito:** Concluir o trabalho, refletindo sobre os resultados e olhando para o futuro.

### 5.1 Análise Crítica
*   **O que fazer:** Conecte os resultados com os objetivos definidos no Capítulo 1.
*   **Guia Técnico:** Volte aos seus Objetivos (Geral e Específicos) e, para cada um, afirme que ele foi alcançado, usando os resultados dos testes como evidência. Isso fecha o ciclo do documento de forma lógica e satisfatória.

### 5.2 Trabalhos Futuros
*   **O que fazer:** Liste as melhorias e os próximos passos para o projeto.
*   **Guia Técnico:** Crie uma lista numerada de melhorias concretas. Baseie essa lista diretamente nas "Observações" do capítulo de testes e nas funcionalidades que ficaram fora do escopo (Capítulo 1). Isso mostra que você tem uma visão clara de como evoluir o produto.
*   **Pontos-Chave do Exemplo:** A lista de trabalhos futuros é específica e acionável (ex: "Serviço de upload de imagem", "Reorganização do app administrador"), o que demonstra uma análise aprofundada e um roteiro claro para o futuro.