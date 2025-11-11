# Instruções para Completar o Capítulo 2

## Status Atual

O arquivo `2_especificacao_do_produto.tex` foi iniciado com:
- ✅ Introdução do capítulo
- ✅ Seção 2.1 parcialmente escrita (3 primeiras tecnologias)
- ✅ 12 diagramas PlantUML criados e compilados para SVG
- ✅ 27 referências BibTeX adicionadas ao `refs.bib`

## Conteúdo Restante a Adicionar

### Seção 2.1 - Tecnologias (9 subseções restantes)

Adicione após `\subsection{Orquestração de Contêineres Docker}`:

```latex
% 2.1.4 - Banco de Dados (SQLite)
% 2.1.5 - ORM (Prisma)
% 2.1.6 - Framework Frontend (React)
% 2.1.7 - Build Tool (Vite)
% 2.1.8 - Roteamento (TanStack Router)
% 2.1.9 - Estado do Servidor (TanStack Query)
% 2.1.10 - Componentes UI (shadcn/ui)
% 2.1.11 - Visualização (Recharts)
% 2.1.12 - Automação (Playwright)
```

**Template para cada tecnologia:**
- Tabela comparativa (3-4 alternativas)
- 4-5 justificativas técnicas em itemize
- Citar referências do `refs.bib`

### Seção 2.2 - Arquitetura do Sistema (~4 páginas)

```latex
\section{Arquitetura do Sistema}
\label{sec:arquitetura}

\subsection{Visão Geral da Arquitetura}
% Incluir figura do diagrama 01
\begin{figure}[htb]
\centering
\includegraphics[width=0.9\textwidth]{diagrams/01_arquitetura_sistema.svg}
\caption{Arquitetura em camadas do sistema WSPA}
\label{fig:arquitetura-sistema}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição das 5 camadas:
% - Camada de Apresentação
% - Camada de API
% - Camada de Serviços
% - Camada de Execução
% - Camada de Persistência

\subsection{Arquitetura de Deployment}
% Incluir figura do diagrama 02
\begin{figure}[htb]
\centering
\includegraphics[width=0.85\textwidth]{diagrams/02_deployment.svg}
\caption{Diagrama de deployment do WSPA}
\label{fig:deployment}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição dos nós: Máquina do Usuário, Servidor Local, Docker Engine
```

### Seção 2.3 - Backend (~12 páginas)

```latex
\section{Documentação do Backend (API REST)}
\label{sec:backend}

\subsection{Visão Geral do Backend}
% Parágrafo introdutório

\subsection{Requisitos Funcionais do Backend}
% 5 tabelas de RFs (baseadas no relatório que forneci):
% - Tabela: Gerenciamento de Benchmarks (RF-001 a RF-009)
% - Tabela: Gerenciamento de Servidores (RF-010 a RF-017)
% - Tabela: Execução de Testes (RF-018 a RF-030)
% - Tabela: Monitoramento Tempo Real (RF-031 a RF-034)
% - Tabela: Análise de Resultados (RF-035 a RF-043)

\subsection{Requisitos Não Funcionais do Backend}
% Tabela com 15 RNFs categorizados

\subsection{Regras de Negócio}
% Tabela com 20 RNs

\subsection{Casos de Uso do Backend}
% Incluir diagrama 03
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/03_casos_de_uso.svg}
\caption{Diagrama de casos de uso do sistema WSPA}
\label{fig:casos-uso}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição dos 7 casos de uso

\subsection{Modelo de Dados do Backend}
% Incluir diagrama 04
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/04_modelo_dados.svg}
\caption{Diagrama entidade-relacionamento do banco de dados}
\label{fig:modelo-dados}
\fonte{Elaborado pelo autor}
\end{figure}

% 3 tabelas descrevendo entidades:
% - Tabela: Atributos de BenchmarkConfig
% - Tabela: Atributos de ServerConfig
% - Tabela: Atributos de TestRun
% - Tabela: Estrutura de PerformanceMetrics

\subsection{Estrutura da API REST}
% Incluir diagramas 05a, 05b, 05c

\begin{figure}[htb]
\centering
\includegraphics[width=0.85\textwidth]{diagrams/05a_api_benchmarks.svg}
\caption{Endpoints do recurso /benchmarks}
\label{fig:api-benchmarks}
\fonte{Elaborado pelo autor}
\end{figure}

\begin{figure}[htb]
\centering
\includegraphics[width=0.85\textwidth]{diagrams/05b_api_servers.svg}
\caption{Endpoints do recurso /servers}
\label{fig:api-servers}
\fonte{Elaborado pelo autor}
\end{figure}

\begin{figure}[htb]
\centering
\includegraphics[width=0.85\textwidth]{diagrams/05c_api_testruns.svg}
\caption{Endpoints do recurso /test-runs}
\label{fig:api-testruns}
\fonte{Elaborado pelo autor}
\end{figure}

% 3 tabelas detalhando endpoints de cada recurso

\subsection{Arquitetura de Serviços do Backend}
% Incluir diagrama 06
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/06_componentes_backend.svg}
\caption{Diagrama de componentes internos do backend}
\label{fig:componentes-backend}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição dos 6 serviços principais
```

### Seção 2.4 - Frontend (~10 páginas)

```latex
\section{Documentação do Frontend (Dashboard Web)}
\label{sec:frontend}

\subsection{Visão Geral do Frontend}
% Introdução

\subsection{Requisitos Funcionais do Frontend}
% 7 tabelas de RFs do dashboard (29 RFs total)

\subsection{Arquitetura de Componentes}
% Descrição de 15 componentes + 4 hooks
% Estrutura de rotas (TanStack Router)

\subsection{Estratégia de Polling e Cache}
% Explicar polling a cada 2s
% Estratégias de cache do TanStack Query
% Otimizações implementadas (baseadas no diagrama 08b)
```

### Seção 2.5 - Fluxos de Interação (~6 páginas)

```latex
\section{Fluxos de Interação}
\label{sec:fluxos}

\subsection{Fluxo de Execução de Teste}

\subsubsection{Fase 1: Setup e Preparação}
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/07a_execucao_teste_setup.svg}
\caption{Fluxo de execução - Fase 1: Setup do contêiner}
\label{fig:exec-setup}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição dos 15 passos do setup

\subsubsection{Fase 2: Execução e Cleanup}
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/07b_execucao_teste_run.svg}
\caption{Fluxo de execução - Fase 2: Teste e cleanup}
\label{fig:exec-run}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição da execução, cálculo de métricas e cleanup

\subsection{Fluxo de Monitoramento em Tempo Real}
\begin{figure}[htb]
\centering
\includegraphics[width=0.95\textwidth]{diagrams/08a_polling_basico.svg}
\caption{Monitoramento em tempo real - Ciclo de polling}
\label{fig:polling}
\fonte{Elaborado pelo autor}
\end{figure}

% Descrição do polling a cada 2 segundos

\subsubsection{Otimizações de Polling}
% TEXTO baseado no diagrama 08b (que você simplificou):
% - Batch polling para múltiplos testes
% - Estratégias de cache diferenciadas por status
% - Resilience com auto-retry e backoff exponencial
% - Garbage collection automática
```

### Seção 2.6 - Princípios Constitucionais (~2 páginas)

```latex
\section{Princípios Constitucionais do Projeto}
\label{sec:principios}

O projeto WSPA foi desenvolvido seguindo oito princípios fundamentais documentados na constituição do projeto, que guiam todas as decisões arquiteturais e de implementação:

\begin{enumerate}
    \item \textbf{Containerization-First Architecture (NON-NEGOTIABLE)}:
    % Descrição do princípio I

    \item \textbf{Separation of Concerns}:
    % Descrição do princípio II

    \item \textbf{Documentation-Driven Development}:
    % Descrição do princípio III

    \item \textbf{Test Integrity and Validation (NON-NEGOTIABLE)}:
    % Descrição do princípio IV

    \item \textbf{User Experience Consistency}:
    % Descrição do princípio V

    \item \textbf{Performance and Efficiency}:
    % Descrição do princípio VI

    \item \textbf{Scientific Rigor and Transparency}:
    % Descrição do princípio VII

    \item \textbf{Extensibility and Integration Standards}:
    % Descrição do princípio VIII
\end{enumerate}
```

## Dados para Preencher as Tabelas

Consulte o **relatório detalhado** que forneci anteriormente. Ele contém:
- ✅ Todos os 72 requisitos funcionais completos
- ✅ Todos os 15 requisitos não funcionais
- ✅ Todas as 20 regras de negócio
- ✅ Descrições completas de entidades
- ✅ Descrições de todos os endpoints
- ✅ Descrições de todos os serviços

## Comando para Compilar LaTeX

```bash
cd /Users/luizvergennes/Developer/University/wspa/paper
pdflatex main.tex
bibtex main
pdflatex main.tex
pdflatex main.tex
```

## Checklist Final

- [ ] Completar todas as 12 tecnologias (2.1)
- [ ] Adicionar todas as figuras dos diagramas
- [ ] Criar todas as tabelas de requisitos
- [ ] Revisar ortografia e gramática
- [ ] Verificar todas as referências \cite{}
- [ ] Conferir numeração de figuras e tabelas
- [ ] Validar cross-references \ref{} e \autoref{}
- [ ] Compilar PDF final sem erros

## Estimativa de Páginas

| Seção | Páginas Estimadas |
|-------|-------------------|
| 2.1 Tecnologias | 10-12 |
| 2.2 Arquitetura | 4-5 |
| 2.3 Backend | 12-14 |
| 2.4 Frontend | 8-10 |
| 2.5 Fluxos | 5-6 |
| 2.6 Princípios | 2-3 |
| **Total** | **41-50 páginas** |

## Suporte

Caso precise de ajuda para expandir alguma seção específica, me avise qual seção e posso fornecer o conteúdo detalhado.
