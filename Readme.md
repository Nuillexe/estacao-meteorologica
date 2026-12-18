<p align="center">
  <img src="assets/images/logo-meteo.png" alt="Logo Meteo" width="220">
</p>

<h1 align="center">Sistema de Monitoramento Meteorológico</h1>

<p align="center">
  Estação Meteorológica — IFBA
</p>

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![jQuery](https://img.shields.io/badge/jQuery-0769AD?style=for-the-badge&logo=jquery&logoColor=white)
![Google Maps](https://img.shields.io/badge/Google%20Maps-4285F4?style=for-the-badge&logo=googlemaps&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)

Aplicação Web desenvolvida para o controle, a visualização e o monitoramento de uma estação meteorológica autônoma, utilizando dados simulados por um servidor HTTP implementado em Java.

O projeto foi desenvolvido como atividade acadêmica da disciplina **Programação para a Web I**, abrangendo as Unidades I, II e III do curso de Bacharelado em Sistemas de Informação do **Instituto Federal da Bahia (IFBA) — Campus Vitória da Conquista**.

- **Professor:** Bruno Silvério Costa

---

## 📑 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Demonstração](#-demonstração)
- [Tecnologias e Pré-requisitos](#-tecnologias-e-pré-requisitos)
- [Arquitetura do Sistema](#-arquitetura-do-sistema)
- [Mapeamento dos Sensores](#-mapeamento-dos-sensores)
- [Equipe e Contribuições](#-equipe-e-contribuições)
- [Estrutura de Diretórios](#-estrutura-de-diretórios)
- [Instalação e Execução](#-instalação-e-execução)

---

## 🎯 Visão Geral

O Meteo é uma aplicação Web destinada ao monitoramento de variáveis meteorológicas por meio de uma interface interativa, integrada a um servidor Java responsável pela simulação e disponibilização dos dados da estação.

A aplicação permite visualizar indicadores meteorológicos, acompanhar séries históricas, personalizar a disposição dos componentes do dashboard e configurar parâmetros de funcionamento dos sensores simulados.

O sistema é organizado em três interfaces principais: autenticação, dashboard e configuração.

## ✨ Funcionalidades

- **Autenticação:** login de usuários e gerenciamento de sessões por meio de tokens.
- **Monitoramento meteorológico:** visualização dos indicadores de temperatura, umidade, radiação solar, precipitação, vento e outras grandezas.
- **Dashboard interativo:** apresentação dos dados por meio de gauges, blocos informativos e gráficos.
- **Séries históricas:** armazenamento local e visualização da evolução dos dados meteorológicos.
- **Personalização do dashboard:** ativação, ocultação e reordenação dos componentes da interface.
- **Gerenciamento dos sensores:** ativação, desativação e configuração das frequências de amostragem.
- **Geolocalização:** exibição da localização monitorada por meio do Google Maps.

## 📸 Demonstração

### Tela de Login
Interface responsável pela autenticação dos usuários e pelo gerenciamento do acesso ao sistema.

![Tela de Login](docs/screenshots/login.jpeg)

### Dashboard
Painel principal de monitoramento, com indicadores meteorológicos, gráficos e informações da estação.

![Dashboard](docs/screenshots/dashboard.jpeg)

### Configurações
Interface destinada à personalização do dashboard e ao gerenciamento dos parâmetros dos sensores.

![Tela de Configurações](docs/screenshots/configuracao.jpeg)

---

## 🧰 Tecnologias e Pré-requisitos

### Tecnologias utilizadas

| Categoria | Tecnologias |
|---|---|
| Backend / Simulador | Java (JDK 17+) |
| Estrutura e interface | HTML5, CSS3 e Bootstrap 5 |
| Linguagens | TypeScript e JavaScript |
| Requisições HTTP | jQuery 3.7.1 |
| Persistência local | LocalStorage e SessionStorage |
| Geolocalização | Google Maps Embed |
| Versionamento | Git e GitHub |

### Pré-requisitos

Para executar o projeto localmente, é necessário possuir:

- **Java JDK 17 ou superior:** compilação e execução do servidor Java.
- **Node.js e npm:** gerenciamento das dependências do projeto.
- **TypeScript (tsc):** compilação dos arquivos TypeScript.
- **Navegador Web:** execução da interface da aplicação.
- **Servidor HTTP local:** disponibilização dos arquivos da aplicação, como a extensão Live Server do VS Code.

### Observações técnicas

- **Comunicação:** o servidor Java disponibiliza respostas em texto plano, sem utilização de XML ou JSON.
- **Requisições:** a comunicação HTTP é realizada por meio de requisições AJAX com jQuery.
- **Persistência:** o `sessionStorage` é utilizado para armazenar o token da sessão, enquanto o `localStorage` mantém as preferências dos widgets e as séries históricas.
- **Geolocalização:** o mapa utiliza o Google Maps Embed, centralizado nas coordenadas do IFBA — Campus Vitória da Conquista.
- **Navegação:** as telas internas possuem uma barra lateral simplificada, com acesso ao Dashboard, à Configuração e à opção de encerramento da sessão.

---

## 🏗️ Arquitetura do Sistema

A aplicação é composta por três interfaces principais, integradas ao servidor Java por meio de requisições HTTP.

### 1. Login (`login.html`)

Responsável pela autenticação do usuário.

- Envia as credenciais ao endpoint `/aut`.
- Recebe e armazena o token de sessão no `sessionStorage`.
- Redireciona o usuário ao dashboard após a autenticação.

### 2. Dashboard (`index.html`)

Interface principal de monitoramento meteorológico.

- Apresenta os indicadores da estação por meio de gauges e blocos informativos.
- Disponibiliza gráficos para visualização das séries históricas.
- Exibe o mapa com a localização monitorada.
- Organiza os componentes conforme as preferências de visibilidade e ordenação armazenadas no `localStorage`.
- Disponibiliza navegação para a tela de configuração e encerramento da sessão.

### 3. Configuração (`configuracao.html`)

Interface destinada à personalização do dashboard e ao gerenciamento dos sensores.

- Permite ativar e ocultar componentes do dashboard.
- Possibilita reordenar os widgets por meio dos controles de posição.
- Armazena as preferências de layout na chave `meteo_dashboard_widgets` do `localStorage`.
- Envia comandos ao servidor Java por meio do endpoint `/set`, permitindo configurar os sensores e suas frequências de amostragem.

### Comunicação entre os componentes

O frontend utiliza módulos TypeScript para organizar a comunicação com o servidor, o tratamento dos dados dos sensores, a autenticação e a renderização das interfaces.

O servidor Java disponibiliza os seguintes endpoints:

| Endpoint | Finalidade |
|---|---|
| `/aut` | Autenticação de usuários |
| `/get` | Consulta dos dados dos sensores |
| `/set` | Configuração dos sensores |
| `/exit` | Encerramento da sessão |

---

## 🔌 Mapeamento dos Sensores

O servidor Java disponibiliza valores simulados para oito portas analógicas (`a1`–`a8`) e duas portas digitais (`d1`–`d2`).

O módulo `ts/sensors.ts` realiza o mapeamento dessas portas para as respectivas grandezas meteorológicas, permitindo que os dados sejam utilizados pelos componentes visuais do dashboard.

| Porta | Grandeza meteorológica | Unidade | Componente |
|---|---|---|---|
| `a1` | Temperatura ambiente | °C | Gauge e gráficos |
| `a2` | Umidade relativa do ar | % | Gauge |
| `a3` | Radiação solar | W/m² | Bloco informativo |
| `a4` | Temperatura da relva | °C | Bloco informativo |
| `a5` | Umidade do solo | % | Gauge |
| `a6` | Chuva acumulada | mm | Gráfico sobreposto |
| `a7` | Velocidade do vento | km/h | Indicador numérico |
| `a8` | Direção do vento | ° | Rosa dos ventos / bússola |
| `d1` | Pressão barométrica | hPa | Bloco informativo |
| `d2` | Índice UV | UV | Bloco informativo |

---

## 👥 Equipe e Contribuições

O projeto foi desenvolvido colaborativamente por uma equipe de seis integrantes, com responsabilidades distribuídas entre os módulos da aplicação.

| Integrante | Responsabilidade |
|---|---|
| **Emanuel Fonseca Nogueira** — [@Nuillexe](https://github.com/Nuillexe) | Coordenação, integração, GitHub e servidor Java |
| **Diego Queiroz** — [@DiegoQueiroz01](https://github.com/DiegoQueiroz01) | Interface de login e autenticação |
| **Luis Felipe** — [@lflpslv-tech](https://github.com/lflpslv-tech) | Comunicação HTTP, API e mapeamento dos sensores |
| **André** — [@andreedat](https://github.com/andreedat) | Gráficos e séries históricas |
| **Alessa Reis** — [@Alessanaderr](https://github.com/Alessanaderr) | Dashboard e renderização dinâmica |
| **Ana Clara Marinho Viana** — [@anaclaramarinhoviana77-alt](https://github.com/anaclaramarinhoviana77-alt) | Configuração de layout, Google Maps e estilos globais |

### Divisão de responsabilidades e arquivos

Para organizar o desenvolvimento colaborativo e reduzir conflitos durante a integração dos módulos, os arquivos foram distribuídos entre os integrantes.

#### 👑 Membro 1 — Coordenação, integração e servidor Java

**Arquivos:** `server/EstacaoMeteorologicaServer.java`, `package.json`, `tsconfig.json` e `README.md`.

**Atividades:**
- Administrar o repositório GitHub, incluindo gerenciamento de branches e revisão de Pull Requests.
- Coordenar a integração dos módulos desenvolvidos pela equipe.
- Configurar e executar o servidor Java.
- Garantir a disponibilidade dos endpoints HTTP (`/aut`, `/get`, `/set` e `/exit`) e das portas dos sensores.

#### 🔐 Membro 2 — Login e autenticação

**Arquivos:** `login.html`, `css/login.css`, `ts/auth.ts` e `js/dist/auth.js`.

**Atividades:**
- Desenvolver a interface responsiva de login utilizando Bootstrap.
- Implementar a comunicação com o endpoint `/aut`.
- Armazenar o token de autenticação no `sessionStorage`.
- Implementar o controle de acesso às interfaces internas.
- Integrar o encerramento da sessão ao endpoint `/exit`.

#### 📡 Membro 3 — Comunicação HTTP e tipagem dos sensores

**Arquivos:** `ts/api.ts`, `ts/sensors.ts`, `js/dist/api.js` e `js/dist/sensors.js`.

**Atividades:**
- Centralizar as requisições AJAX em `api.ts`, utilizando respostas em texto plano.
- Anexar o token às requisições e tratar os códigos de erro do protocolo (`-1` a `-7`).
- Implementar o mapeamento das portas analógicas e digitais.
- Converter as respostas do servidor em objetos tipados com identificação, nome, valor e unidade de medida.

**Documentação complementar:** [Orientações específicas](docs/AjustesFinais.md).

#### 📊 Membro 4 — Gráficos e séries históricas

**Arquivos:** `ts/charts.ts` e `js/dist/charts.js`.

**Atividades:**
- Desenvolver os gauges e gráficos de barra para os indicadores meteorológicos.
- Implementar o histograma simples para séries temporais individuais.
- Implementar o histograma sobreposto para comparação entre chuva e temperatura.

#### 🧩 Membro 5 — Dashboard e renderização dinâmica

**Arquivos:** `index.html`, `ts/main.ts`, `css/dashbord.css` e `css/components.css`.

**Atividades:**
- Estruturar a interface principal do dashboard.
- Desenvolver o menu lateral de navegação.
- Implementar a renderização dinâmica dos componentes.
- Integrar as preferências armazenadas no `localStorage`, respeitando a visibilidade e a ordem dos widgets.

**Documentação complementar:** [Orientações específicas](docs/AjustesFinais.md).

#### ⚙️ Membro 6 — Configurações, Google Maps e estilos globais

**Arquivos:** `configuracao.html`, `css/configuracao.css`, `ts/settings.ts`, `ts/map.ts`, `css/style.css` e `assets/`.

**Atividades:**
- Desenvolver a interface de configuração do dashboard.
- Implementar a ativação, ocultação e reordenação dos widgets.
- Integrar os comandos `/set` para configuração dos sensores.
- Implementar a integração com o Google Maps.
- Desenvolver os estilos globais e organizar os recursos visuais da aplicação.

---

## 📂 Estrutura de Diretórios

```text
estacao-meteorologica/
├── index.html
├── login.html
├── configuracao.html
├── css/
│   ├── style.css
│   ├── login.css
│   ├── dashbord.css
│   ├── configuracao.css
│   └── components.css
├── ts/
│   ├── main.ts
│   ├── api.ts
│   ├── auth.ts
│   ├── sensors.ts
│   ├── charts.ts
│   ├── map.ts
│   └── settings.ts
├── js/
│   └── dist/
├── assets/
├── docs/
│   ├── AjustesFinais.md
│   └── screenshots/
│       ├── login.jpeg
│       ├── dashboard.jpeg
│       └── configuracao.jpeg
├── server/
│   └── EstacaoMeteorologicaServer.java
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Instalação e Execução

### Pré-requisitos

Certifique-se de possuir o Java JDK 17+, Node.js, npm e TypeScript instalados.

### 1. Iniciar o servidor Java

Na raiz do projeto, execute:

```bash
javac server/EstacaoMeteorologicaServer.java
java -cp server EstacaoMeteorologicaServer
```

O servidor ficará disponível em `http://localhost:8080`.

### 2. Instalar dependências e compilar o TypeScript

Em outro terminal, execute:

```bash
npm install
npx tsc --watch
```

O compilador TypeScript permanecerá monitorando as alterações nos arquivos `.ts` e atualizará os arquivos JavaScript em `js/dist/`, conforme a configuração do projeto.

### 3. Iniciar a interface Web

Abra a pasta do projeto no VS Code e inicie um servidor local utilizando a extensão Live Server.

Acesse a página `login.html` pelo endereço disponibilizado pelo servidor local.

**Importante:** mantenha o servidor Java e o compilador TypeScript em execução enquanto utiliza a aplicação.

---

**Desenvolvido por estudantes do Bacharelado em Sistemas de Informação — IFBA, Campus Vitória da Conquista.**