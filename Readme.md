# Projeto: Estação Meteorológica Web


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

## Organização do projeto
O projeto está dividido em módulos responsáveis pela interface,
comunicação com o servidor, autenticação, gerenciamento de
sensores, gráficos e configurações.

## Como executar
Instruções para instalação das dependências, compilação
do TypeScript e inicialização do servidor.