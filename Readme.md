# Projeto: Estação Meteorológica Web




## Estrutura de diretórios e responsabilidades

```text
estacao-meteorologica/
│
├── index.html
│   # Página principal do sistema.
│   # Contém o dashboard e os componentes de visualização.
│
├── login.html
│   # Página de autenticação do usuário.
│   # Permite acessar o sistema através do servidor.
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
│   │   # Define aparência do formulário de autenticação.
│   │
│   └── components.css
│       # Estilos dos componentes reutilizáveis.
│       # Personaliza cartões, botões e outros elementos.
│
├── js/
│   │
│   ├── main.js
│   │   # Arquivo principal de inicialização do sistema.
│   │   # Coordena o funcionamento dos módulos.
│   │
│   ├── api.js
│   │   # Responsável pela comunicação com o servidor Java.
│   │   # Centraliza as requisições HTTP e o tratamento das respostas.
│   │
│   ├── auth.js
│   │   # Responsável pela autenticação do usuário.
│   │   # Gerencia login, sessão e logout.
│   │
│   ├── sensors.js
│   │   # Responsável pelo gerenciamento dos sensores.
│   │   # Consulta e organiza os dados recebidos da estação.
│   │
│   ├── charts.js
│   │   # Responsável pela criação e atualização dos gráficos.
│   │   # Implementa gauges e séries temporais.
│   │
│   ├── widgets.js
│   │   # Responsável pelo gerenciamento dos blocos do dashboard.
│   │   # Permite adicionar, remover e organizar componentes.
│   │
│   └── settings.js
│       # Responsável pelas configurações do sistema.
│       # Gerencia parâmetros e habilitação dos sensores.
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