🌦️ Sistema de Monitoramento Meteorológico (Meteo)

Aplicação Web desenvolvida para o monitoramento em tempo real, análise histórica e administração de uma estação meteorológica autônoma conectada via protocolo HTTP textual.

Instituição: Instituto Federal de Educação, Ciência e Tecnologia da Bahia (IFBA) – Campus Vitória da Conquista

Curso: Bacharelado em Sistemas de Informação

Disciplina: Programação para a Web I (Unidades I, II e III)

Professor: Bruno Silvério Costa

🛠️ Tecnologias Utilizadas

Frontend: HTML5, CSS3, Bootstrap, jQuery e TypeScript (compilado para JavaScript ES6+).

Visualização e Mapas: Bibliotecas de gráficos/canvas com jQuery para Gauges e Histogramas; API do Google Maps para geolocalização.

Backend (Simulador): Servidor HTTP embutido em Java (EstacaoMeteorologicaServer.java) com respostas em texto plano.

🖥️ Arquitetura da Interface (Baseada no Protótipo Figma)

A interface principal (index.html) está dividida em um Menu Lateral Fixo de navegação rápida e uma Área de Conteúdo Modular, onde os blocos (widgets) podem ser adicionados, removidos e reordenados dinamicamente pelo usuário:

1. Monitoramento (Navegação por Âncoras / Rolagem Suave)

Ao clicar nos itens abaixo, a página rola suavemente até a respectiva seção no painel:

Início / Dashboard: Cards de leitura instantânea com Gauges (Temperatura Ambiente, Umidade Relativa & Solo, Direção/Velocidade do Vento) e blocos de texto (Pressão Barométrica, Radiação & Índice UV). Conta com filtro temporal (Tempo Real, 24 Horas, 7 Dias, Mensal).

Séries Temporais Simples: Histograma com curva de tendência apresentando a distribuição horária de uma variável (ex: Temperatura nas últimas 24h, média, mínima e máxima).

Séries Sobrepostas: Histograma combinado comparando duas grandezas simultaneamente no mesmo período (ex: Chuva Acumulada em mm vs. Temperatura em °C).

Localização & Mapa: Bloco interativo integrado ao Google Maps exibindo as coordenadas GPS, altitude, modo de visualização (Satélite/Topográfico/Vetor) e status de transmissão/bateria.

2. Administração & Dados

Seções/modais dedicados ao gerenciamento técnico da estação via comandos HTTP (/get e /set):

Gestão de Sensores: Visualização de status, ativação/desativação (aXenable, dXenable), definição de tipos (aXtype, dXtype) e ajuste de frequência de amostragem (aXfreq, dXfreq) dos sensores analógicos (a1–a10) e digitais (d1–d2).

Configuração Geral: Ajustes de rede LoRa (addr), sincronização de relógio UTC/NTP (ntpenable, ntpserver, ntptime) e encerramento de sessão (/exit).

👥 Divisão de Papéis e Arquivos da Equipe (6 Membros)

Para evitar conflitos no Git e garantir que todos os requisitos da avaliação sejam entregues, cada integrante é responsável por um módulo específico:

👑 Membro 1 (Você): Coordenação, GitHub e Servidor Java

Arquivos: server/EstacaoMeteorologicaServer.java, package.json, tsconfig.json e gerenciamento do repositório.

Responsabilidades:

Coordenar o cronograma de entregas e revisar os Pull Requests no GitHub.

Configurar e manter o servidor Java, garantindo o retorno correto das rotas HTTP (/aut, /get, /set, /exit) e dos dados simulados de temperatura, umidade, radiação, chuva e pressão.

Auxiliar na integração final entre os módulos TypeScript.

🔐 Membro 2: Autenticação e Controle de Sessão

Arquivos: login.html, css/login.css, ts/auth.ts (compilado em js/dist/auth.js).

Responsabilidades:

Construir a tela de login utilizando Bootstrap e estilizar em login.css.

Implementar o comando aut?usuario=...&senha=... via AJAX.

Salvar o TOKEN retornado no sessionStorage/localStorage, proteger a rota do index.html contra acessos não autenticados e implementar a função de logout (/exit?token=...).

📡 Membro 3: Comunicação HTTP (API) e Tipagem de Sensores

Arquivos: ts/api.ts, ts/sensors.ts (compilados em js/dist/api.js e js/dist/sensors.js).

Responsabilidades:

Centralizar todas as chamadas jQuery AJAX em api.ts, anexando o token de sessão e tratando os códigos de erro textuais do protocolo (-1 a -7).

Criar as interfaces e Enums em sensors.ts para mapear as portas a1..a10 e d1..d2, convertendo os códigos numéricos do servidor em rótulos legíveis e unidades de medida (°C, %, hPa, W/m², mm).

📊 Membro 4: Visualização de Dados e Gráficos

Arquivos: ts/charts.ts (compilado em js/dist/charts.js).

Responsabilidades:

Desenvolver os indicadores visuais do dashboard:

Gauges / Bússola: Temperatura, Umidade (Ar/Solo) e Direção/Velocidade do Vento.

Histograma Simples: Gráfico de barras + linha de tendência para séries temporais individuais.

Histograma Sobreposto: Gráfico de eixo duplo comparando Chuva (mm) e Temperatura (°C).

Implementar a atualização dinâmica dos gráficos conforme os filtros de período (Tempo Real, 24h, 7 Dias, Mensal).

🧩 Membro 5: Layout Principal, Menu e Widgets Customizáveis

Arquivos: index.html, ts/widgets.ts, ts/main.ts, css/dashboard.css, css/components.css.

Responsabilidades:

Estruturar o layout completo do index.html fiel ao protótipo do Figma (barra superior com seletor de estação/perfil, menu lateral fixo com rolagem suave para as seções e grid de cards).

Implementar o sistema de blocos customizáveis em widgets.ts, permitindo ao usuário adicionar, remover (botão X) e arrastar/reordenar (ícone de grade ⋮⋮) qualquer card do painel em qualquer ordem.

Coordenar a inicialização geral dos scripts no main.ts.

⚙️ Membro 6: Administração, Mapa (Google Maps) e Estilos Globais

Arquivos: ts/settings.ts, css/style.css, assets/ e atualização final do README.md.

Responsabilidades:

Implementar as telas/modais da seção Administração & Dados (Gestão de Sensores e Configuração Geral), enviando os comandos set para o servidor.

Integrar a API do Google Maps no bloco Geolocalização da Estação Meteorológica (exibindo coordenadas, marcador e alternância de visualização).

Definir a paleta de cores, tipografia e variáveis visuais globais em css/style.css.

🚀 Como Executar o Projeto

1. Iniciar o Servidor Java

Na pasta server/, compile e execute o simulador da estação:

javac server/EstacaoMeteorologicaServer.java
java -cp server EstacaoMeteorologicaServer


O servidor estará disponível em http://localhost:8080.

2. Compilar o TypeScript

Sempre que alterar qualquer arquivo dentro da pasta ts/, execute o compilador na raiz do projeto para atualizar a pasta js/dist/:

npm install
npx tsc


(Ou utilize npx tsc --watch durante o desenvolvimento para compilar automaticamente ao salvar).

3. Abrir a Aplicação

Abra o arquivo login.html utilizando uma extensão de servidor local (como o Live Server do VS Code) para evitar bloqueios de CORS nas requisições AJAX.

📋 Regras de Colaboração (Git & Boas Práticas)

Nunca faça push direto na main: Crie uma branch para sua tarefa (ex: feature/graficos, feature/login, feature/widgets).

Compile antes de commitar: Garanta que os arquivos em js/dist/ estejam sincronizados com suas alterações em ts/.

Domínio dos Arquivos: Respeite a divisão de arquivos acima para evitar conflitos de merge. Caso precise alterar um arquivo de outro colega, avise no grupo antes.

## Estrutura de diretórios e responsabilidades

```
estacao-meteorologica/
│
├── index.html
│   # Página principal do sistema.
│   # Contém o dashboard e os componentes de visualização.
│   # Utiliza HTML, Bootstrap e jQuery.
│
├── login.html
│   # Página de autenticação do usuário.
│   # Permite acessar o sistema através do servidor.
│   # Utiliza HTML, Bootstrap e jQuery.
│
├── css/
│   │
│   ├── style.css
│   │   # Estilos globais do projeto.
│   │   # Define cores, fontes e padrões visuais.
│   │
│   ├── dashboard.css
│   │   # Estilização específica do dashboard.
│   │   # Organiza cartões, gráficos e áreas do painel.
│   │
│   ├── login.css
│   │   # Estilização da tela de login.
│   │   # Define a aparência do formulário de autenticação.
│   │
│   └── components.css
│       # Estilos dos componentes reutilizáveis.
│       # Personaliza cartões, botões e outros elementos.
│
├── ts/
│   │
│   ├── main.ts
│   │   # Arquivo principal de inicialização do sistema.
│   │   # Coordena e integra o funcionamento dos módulos.
│   │
│   ├── api.ts
│   │   # Responsável pela comunicação com o servidor Java.
│   │   # Centraliza requisições HTTP utilizando jQuery (AJAX).
│   │   # Organiza e trata as respostas recebidas.
│   │
│   ├── auth.ts
│   │   # Responsável pela autenticação do usuário.
│   │   # Gerencia login, sessão, token e logout.
│   │
│   ├── sensors.ts
│   │   # Responsável pelo gerenciamento dos sensores.
│   │   # Consulta, identifica e organiza os dados recebidos.
│   │
│   ├── charts.ts
│   │   # Responsável pela criação e atualização dos gráficos.
│   │   # Implementa gauges e séries temporais.
│   │
│   ├── widgets.ts
│   │   # Responsável pelo gerenciamento dos blocos do dashboard.
│   │   # Permite adicionar, remover e organizar componentes.
│   │
│   └── settings.ts
│       # Responsável pelas configurações do sistema.
│       # Gerencia parâmetros e habilitação dos sensores.
│
├── js/
│   └── dist/
│       │
│       ├── main.js
│       ├── api.js
│       ├── auth.js
│       ├── sensors.js
│       ├── charts.js
│       ├── widgets.js
│       └── settings.js
│           # Arquivos JavaScript gerados automaticamente
│           # pela compilação dos arquivos TypeScript.
│           # São executados pelo navegador.
│
├── assets/
│   │
│   ├── images/
│   │   # Armazena imagens utilizadas no projeto.
│   │
│   └── icons/
│       # Armazena ícones utilizados na interface.
│
├── server/
│   └── EstacaoMeteorologicaServer.java
│       # Servidor Java disponibilizado pelo professor.
│       # Simula o funcionamento da estação meteorológica.
│
├── package.json
│   # Gerencia as dependências e os comandos do projeto.
│   # Registra bibliotecas e ferramentas utilizadas.
│
├── tsconfig.json
│   # Arquivo de configuração do TypeScript.
│   # Define as regras e opções de compilação.
│
└── README.md
    # Documentação geral do projeto.
    # Apresenta objetivo, tecnologias, instalação e funcionamento.
```

# Estação Meteorológica

## Sobre o projeto
Aplicação web desenvolvida para monitoramento e visualização
das informações de uma estação meteorológica.

## Tecnologias utilizadas
- HTML
- CSS
- Bootstrap
- JavaScript
- TypeScript
- jQuery
