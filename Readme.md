# 🌦️ Sistema de Monitoramento Meteorológico (Meteo)

Este repositório contém o código-fonte e a documentação da aplicação Web desenvolvida para o controle, visualização e monitoramento em tempo real de uma **Estação Meteorológica Autônoma**, disciplina de **Programação para a Web I** (Unidades I, II e III) do curso de Bacharelado em Sistemas de Informação do **IFBA — Campus Vitória da Conquista**.

* **Professor:** Bruno Silvério Costa
* **Localização Monitorada:** IFBA — Campus Vitória da Conquista (`-14.8530° S, -40.8408° O`)

---

## 📑 Índice

- [Pré-requisitos e Tecnologias](#-pré-requisitos-e-tecnologias)
- [Arquitetura das 3 Telas do Sistema](#-arquitetura-das-3-telas-do-sistema)
- [Mapeamento dos Sensores](#-mapeamento-dos-sensores-protocolo-java--typescript)
- [Equipe de Desenvolvimento](#-equipe-de-desenvolvimento)
- [Divisão de Papéis e Arquivos da Equipe](#-divisão-de-papéis-e-arquivos-da-equipe-6-membros)
  - [Membro 1 — Coordenador](#-membro-1-coordenador-github-integração-e-servidor-java)
  - [Membro 2 — Login e Autenticação](#-membro-2-tela-de-login-e-autenticação)
  - [Membro 3 — API e Sensores](#-membro-3-comunicação-http-api-e-tipagem-dos-sensores)
  - [Membro 4 — Gráficos](#-membro-4-gráficos-e-séries-históricas)
  - [Membro 5 — Dashboard](#-membro-5-tela-de-dashboard-menu-lateral-base-e-renderização-dinâmica)
  - [Membro 6 — Configuração e Google Maps](#️-membro-6-tela-de-configuração-de-layout-google-maps-e-estilos-globais)
- [Estrutura de Diretórios](#-estrutura-de-diretórios)
- [Como Executar o Projeto](#-como-executar-o-projeto)
  - [1. Subir o Servidor Java](#1-subir-o-servidor-java)
  - [2. Compilar o TypeScript](#2-compilar-o-typescript)
  - [3. Iniciar a Interface Web](#3-iniciar-a-interface-web)

## 📌 Pré-requisitos e Tecnologias

Para executar e desenvolver o projeto localmente, certifique-se de ter instalado:

* **JDK Java 17+** (para compilar e rodar o servidor simulador da estação).
* **Node.js & TypeScript (`tsc`)** (para compilar os módulos `.ts` para `js/dist/`).
* **Navegador Web + Servidor Local** (ex: extensão *Live Server* do VS Code para evitar bloqueios de CORS nas requisições AJAX).

> ⚠️ **Observações Técnicas Importantes (Diretrizes da Disciplina):**
> * **Comunicação Textual:** O servidor Java (`EstacaoMeteorologicaServer.java`) responde estritamente em **texto plano** (sem XML).
> * **Stack Permitida:** Apenas **HTML5, CSS3, Bootstrap, jQuery e TypeScript/JavaScript** são utilizados no frontend.
> * **Geolocalização:** O bloco de mapa utiliza a **API do Google Maps** centralizada nas coordenadas oficiais do **IFBA — Campus Vitória da Conquista**.
> * **Menu Lateral Simplificado:** A barra lateral de navegação (sidebar) presente nas telas internas deve conter **exclusivamente dois botões de navegação**: um para **Dashboard** (`index.html`) e outro para **Configuração** (`configuracao.html`), além da opção de encerrar sessão (*Logout*).

---

## 🎯 Arquitetura das 3 Telas do Sistema

A aplicação é dividida em três interfaces principais, integradas via sessão (`sessionStorage`) e preferências de layout (`localStorage`):

1. **Tela de Login (`login.html`):**
   * Autenticação de usuário junto ao servidor Java (`/aut?usuario=...&senha=...`).
   * Armazenamento do `TOKEN` de sessão e redirecionamento seguro para o Dashboard.
2. **Tela de Dashboard (`index.html`):**
   * Possui o **menu lateral simplificado** (botões *Dashboard* e *Configuração*).
   * Exibição de todos os dados meteorológicos através de **Gauges**, **Blocos de Texto**, **Histograma Simples**, **Histograma Sobreposto (Chuva $\times$ Temperatura)** e **Mapa (Google Maps - IFBA)**.
   * Renderização dinâmica respeitando a ordem e a visibilidade definidas na tela de configuração.
3. **Tela de Configuração (`configuracao.html`):**
   * Mantém o mesmo **menu lateral simplificado** para retorno rápido ao *Dashboard*.
   * **Personalização do Layout:** Permite ao usuário escolher quais blocos (widgets) aparecerão no Dashboard e reordenar sua posição (subir/descer ou definir ordem numérica), salvando a estrutura no `localStorage`.
   * **Administração da Estação:** Envio de comandos `/set` ao servidor para ativar/desativar sensores e ajustar frequências de amostragem.

---

## 🔌 Mapeamento dos Sensores (Protocolo Java $\rightarrow$ TypeScript)

Como o servidor Java retorna valores simulados para as portas analógicas (`a1`–`a10`) e digitais (`d1`–`d2`), o módulo `ts/sensors.ts` estabelece a seguinte relação fixa para alimentar os componentes visuais exigidos na avaliação:

| ID no Servidor | Grandeza Meteorológica | Unidade | Componente no Dashboard |
| :--- | :--- | :---: | :--- |
| **`a1`** | Temperatura Ambiente | `°C` | Gauge + Histograma Simples + Histograma Sobreposto |
| **`a2`** | Umidade Relativa do Ar | `%` | Gauge (Ar Atmosférico) |
| **`a3`** | Radiação Solar (Solarização) | `W/m²` | Bloco de Texto |
| **`a4`** | Temperatura de Relva | `°C` | Bloco de Texto |
| **`a5`** | Umidade do Solo | `%` | Gauge (Umidade do Solo) |
| **`a6`** | Pluviômetro (Chuva Acumulada) | `mm` | Histograma Sobreposto (Chuva $\times$ Temperatura) |
| **`a7`** | Velocidade do Vento | `km/h` | Bloco Numérico / Indicador de Vento |
| **`a8`** | Direção do Vento | `°` | Gráfico de Rosa dos Ventos / Bússola |
| **`d1`** | Pressão Barométrica | `hPa` | Bloco de Texto |
| **`d2`** | Índice UV | `UV` | Bloco de Texto |

---

## 👥 Equipe de Desenvolvimento

- **Membro 1 — Emanuel:** Coordenação, integração, GitHub e servidor Java.
- **Membro 2 — Diego:** Desenvolvimento da tela de login e autenticação.
- **Membro 3 — Luis Felipe:** Comunicação HTTP, API e mapeamento dos sensores.
- **Membro 4 — André:** Desenvolvimento dos gráficos e séries históricas.
- **Membro 5 — Alessa Reis:** Desenvolvimento do dashboard e renderização dinâmica.
- **Membro 6 — Ana Clara Marinho Viana:** Configuração de layout, Google Maps e estilos globais.

## 👥 Divisão de Papéis e Arquivos da Equipe (6 Membros)

Cada integrante possui domínio exclusivo sobre seus respectivos arquivos para evitar conflitos no GitHub:

### 👑 Membro 1 (Coordenador): GitHub, Integração e Servidor Java
* **Arquivos:** `server/EstacaoMeteorologicaServer.java`, `package.json`, `tsconfig.json`, `README.md`.
* **Atividades:**
  * Administrar o repositório no GitHub (gerenciamento de branches, revisão de *Pull Requests* e organização das entregas).
  * Configurar e executar o servidor Java, garantindo o funcionamento das rotas HTTP (`/aut`, `/get`, `/set`, `/exit`) e a disponibilidade das portas `a1..a8` e `d1..d2`.

### 🔐 Membro 2: Tela de Login e Autenticação
* **Arquivos:** `login.html`, `css/login.css`, `ts/auth.ts` (`js/dist/auth.js`).
* **Atividades:**
  * Construir a interface de login responsiva com Bootstrap.
  * Implementar o envio do comando `/aut`, salvar o `TOKEN` retornado no `sessionStorage`, bloquear acesso direto ao `index.html` e `configuracao.html` sem login ativo e conectar a ação de logout (`/exit`) ao botão da barra lateral/topo.

### 📡 Membro 3: Comunicação HTTP (API) e Tipagem dos Sensores
* **Arquivos:** `ts/api.ts`, `ts/sensors.ts` (`js/dist/api.js`, `js/dist/sensors.js`).
* **Atividades:**
  * Centralizar as requisições jQuery AJAX (`dataType: 'text'`) em `api.ts`, anexando o token e tratando os códigos de erro do protocolo (`-1` a `-7`).
  * Implementar a tabela de mapeamento dos sensores (`a1..a8`, `d1..d2`) em `sensors.ts`, convertendo as respostas `vXXXX` em objetos tipados com nome, valor e unidade de medida.
* [**Orientaçoes especificas: **](docs/AjustesFinais.md)

### 📊 Membro 4: Gráficos e Séries Históricas
* **Arquivos:** `ts/charts.ts` (`js/dist/charts.js`).
* **Atividades:**
  * Implementar os **Gauges / Gráficos de Barra** para dados instantâneos (Temperatura, Umidade, Vento).
  * Implementar o **Histograma Simples** para séries temporais individuais.
  * Implementar o **Histograma Sobreposto** comparando **Chuva (`mm`) e Temperatura (`°C`)** no mesmo gráfico.

### 🧩 Membro 5: Tela de Dashboard, Menu Lateral Base e Renderização Dinâmica
* **Arquivos:** `index.html`, `ts/widgets.ts`, `ts/main.ts`, `css/dashboard.css`, `css/components.css`.
* **Atividades:**
  * Estruturar o HTML e CSS do Dashboard, criando o **componente visual do menu lateral (sidebar)** contendo **apenas os botões para Dashboard e Configuração** (além da área de usuário/logout).
  * Implementar em `widgets.ts` a leitura das configurações salvas no `localStorage` para exibir, ocultar e ordenar os blocos do dashboard conforme definido pelo usuário.
* [**Orientaçoes especificas: **](docs/AjustesFinais.md)

### ⚙️ Membro 6: Tela de Configuração de Layout, Google Maps e Estilos Globais
* **Arquivos:** `configuracao.html`, `css/configuracao.css`, `ts/settings.ts`, `css/style.css`, `assets/`.
* **Atividades:**
  * Desenvolver a **Tela de Configuração (`configuracao.html`)**, replicando a mesma **barra lateral simplificada (Dashboard / Configuração)** criada pelo Membro 5 para manter a navegação consistente entre as duas telas.
  * Construir a interface onde o usuário ativa/desativa e reordena os blocos do dashboard (salvando no `localStorage`) e ajusta parâmetros do servidor (`/set`).
  * Integrar a **API do Google Maps** no bloco de localização apontando para o **IFBA — Campus Vitória da Conquista** e manter a identidade visual global em `css/style.css`.

---

## 📂 Estrutura de Diretórios

```text
estacao-meteorologica/
├── index.html               # Tela Principal: Dashboard de monitoramento
├── login.html               # Tela de Autenticação do usuário
├── configuracao.html        # Tela de Configuração de layout do Dashboard e sensores
├── css/
│   ├── style.css            # Estilos globais (paleta de cores, fontes, sidebar base)
│   ├── login.css            # Estilos exclusivos da tela de login
│   ├── dashboard.css        # Grid e estrutura do painel principal
│   ├── configuracao.css     # Estilos da tela de personalização de widgets
│   └── components.css       # Estilos dos cards, gauges e botões
├── ts/
│   ├── main.ts              # Inicialização geral do sistema
│   ├── api.ts               # Comunicação HTTP via jQuery AJAX (texto plano)
│   ├── auth.ts              # Controle de login, token e sessão
│   ├── sensors.ts           # Mapeamento e tipagem das portas a1..a8 e d1..d2
│   ├── charts.ts            # Gauges, histograma simples e histograma sobreposto
│   ├── widgets.ts           # Leitura do layout salvo e renderização dos blocos no Dashboard
│   └── settings.ts          # Lógica da tela de configuração (reordenação + comandos /set)
├── js/dist/                 # Arquivos JavaScript compilados pelo TypeScript
├── assets/                  # Imagens e ícones do sistema
├── server/
│   └── EstacaoMeteorologicaServer.java
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Como Executar o Projeto

### 1. Subir o Servidor Java
```bash
javac server/EstacaoMeteorologicaServer.java
java -cp server EstacaoMeteorologicaServer
```
*O serviço responderá em `http://localhost:8080`.*

### 2. Compilar o TypeScript
```bash
npm install
npx tsc --watch
```

### 3. Iniciar a Interface Web
Abra o arquivo `login.html` utilizando um servidor local (como o **Live Server** no VS Code).
