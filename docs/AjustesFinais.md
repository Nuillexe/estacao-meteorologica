# 📋 Orientações de Desenvolvimento — Dashboard Meteorológico IFBA

Este documento reúne os requisitos técnicos e as orientações de implementação para os membros responsáveis pela integração da API, leitura dos sensores, gráficos e interface do Dashboard Meteorológico do IFBA.

---

## 1. Membro 3 — API e Sensores

**Arquivos envolvidos:** `api.ts` e `sensors.ts`

### 1.1. Padronização das chaves do endpoint `/set`

O servidor Java já foi validado e exige nomes específicos para as configurações dos sensores. Portanto, **não altere a nomenclatura dessas chaves na função `apiSetConfig`**.

| Tipo de sensor | Chaves de habilitação | Chaves de frequência |
|---|---|---|
| Analógicos (a1–a10) | `aXEnable` | `aXfreq` |
| Digitais (d1–d2) | `dXenable` | `dXfreq` |

**Atenção à capitalização:**
- Sensores analógicos: `Enable` com `E` maiúsculo.
- Sensores digitais: `enable` com `e` minúsculo.

### 1.2. Conversão dos valores dos sensores

O endpoint `/get` retorna valores brutos dos sensores:

- **Sensores analógicos:** valores entre `0` e `4095`.
- **Sensores digitais:** valores `0` ou `1`.

O módulo `sensors.ts` deve realizar a conversão desses valores para suas respectivas unidades finais antes de chamar `registrarLeitura(nome, valor)`.

O módulo `charts.ts` já recebe os valores convertidos e trabalha diretamente com as unidades finais:

- Temperatura: °C;
- Umidade: %;
- Chuva: mm;
- Velocidade do vento: km/h;
- Direção do vento: graus.

**Importante:** não deixe a conversão para o módulo de gráficos. Essa responsabilidade pertence ao `sensors.ts`.

### 1.3. Padronização dos nomes das séries históricas

Os nomes utilizados em `registrarLeitura(nome, valor)` devem ser exatamente os mesmos utilizados posteriormente na recuperação dos dados para os histogramas.

Utilize as seguintes chaves:

| Série histórica | Chave |
|---|---|
| Temperatura | `temperatura` |
| Umidade do ar | `umidade_ar` |
| Umidade do solo | `umidade_solo` |
| Velocidade do vento | `vento_velocidade` |
| Direção do vento | `vento_direcao` |
| Chuva | `chuva` |

**Atenção:** respeite rigorosamente a grafia e os caracteres das chaves para evitar inconsistências entre o armazenamento e a renderização dos gráficos.

---

## 2. Membro 5 — Dashboard, Widgets e Interface

**Arquivos envolvidos:** `index.html`, `widgets.ts` e `main.ts`.

### 2.1. Integração do mapa (`map.ts`)

Para integrar o mapa à página principal:

1. Crie um contêiner dentro do card de localização no `index.html`:

   ```html
   <div id="mapa-ifba"></div>
   ```

2. Importe a função `initializeIfbaMap` de `./map.js`.

3. Execute a inicialização após o carregamento do DOM:

   ```typescript
   initializeIfbaMap("mapa-ifba");
   ```

**Importante:** o jQuery deve estar carregado antes da inicialização do mapa.

### 2.2. Integração dos gráficos (`charts.ts`)

Os gráficos devem ser integrados à estrutura do Dashboard utilizando elementos `<canvas>` dentro de contêineres com largura definida.

Crie os seguintes contêineres:

| ID do contêiner | Finalidade |
|---|---|
| `gauge-temp` | Gauge de temperatura |
| `gauge-umid-ar` | Gauge de umidade do ar |
| `gauge-umid-solo` | Gauge de umidade do solo |
| `bussola` | Visualização da direção do vento |
| `hist-temp` | Histograma de temperatura |
| `hist-chuva-temp` | Gráfico sobreposto de chuva e temperatura |

Na chamada da função `desenharGauge(...)`, utilize as configurações correspondentes:

- `GAUGES.temperatura`
- `GAUGES.umidadeAr`
- `GAUGES.umidadeSolo`
- `GAUGES.ventoVelocidade`

### 2.3. Filtros de período dos gráficos

Os filtros de período devem permitir a atualização dos dados históricos exibidos.

Os períodos disponíveis são:

| Opção na interface | Parâmetro |
|---|---|
| Tempo Real | `tempo-real` |
| 24 Horas | `24h` |
| 7 Dias | `7d` |
| Mensal | `mensal` |

Ao selecionar um período, basta chamar novamente as funções:

- `desenharHistograma(...)`;
- `desenharSobreposto(...)`.

Passe o parâmetro correspondente ao período selecionado para atualizar a visualização.

**Histórico simulado:**

Como ainda pode não existir um volume suficiente de leituras reais para demonstrar os gráficos históricos, utilize `gerarHistoricoSimulado(...)` para gerar dados de demonstração.

Isso permitirá testar a apresentação dos gráficos antes do acúmulo de horas de leitura dos sensores.

### 2.4. Persistência da ordem e visibilidade dos widgets

A organização dos blocos do Dashboard deve ser persistida utilizando o `localStorage`.

Utilize a chave:

```javascript
meteo_dashboard_widgets
```

A estrutura armazenada deve seguir o formato:

```json
[
  {
    "id": "temperatura",
    "visible": true,
    "order": 0
  },
  {
    "id": "umidade",
    "visible": true,
    "order": 1
  }
]
```

A leitura e a manipulação dessa estrutura devem respeitar os IDs definidos em `settings.ts`:

- `temperatura`
- `umidade`
- `pressao`
- `vento`
- `histograma`
- `sobreposto`
- `mapa`

O Dashboard deve recuperar as preferências salvas para manter a ordem e a visibilidade dos blocos entre diferentes acessos à página no mesmo navegador.

### 2.5. Proteção de rota, Logout e Menu

A estrutura de navegação e autenticação deve seguir o fluxo já validado no projeto.

**Menu lateral:**

Mantenha exclusivamente os seguintes links:

- Dashboard (`index.html`);
- Configuração (`configuracao.html`).

**Proteção de rota:**

O `index.html` deve utilizar a mesma marcação de página protegida já implementada no fluxo de autenticação.

Garanta:

- Presença do atributo `data-protected-page`;
- Carregamento do script `js/dist/auth.js`;
- Presença do botão de logout com o atributo `data-logout`;
- Identificação do botão pelo ID `btn-logout`.

Não implemente um fluxo de autenticação alternativo. Reutilize o mecanismo já validado no projeto.

---

## 3. Checklist de implementação

### Membro 3 — API e Sensores

- [ ] Preservar a nomenclatura das chaves do endpoint `/set`.
- [ ] Realizar a conversão dos valores brutos recebidos pelo `/get`.
- [ ] Enviar valores convertidos para `registrarLeitura(...)`.
- [ ] Padronizar os nomes das séries históricas.
- [ ] Garantir compatibilidade entre as chaves de armazenamento e os gráficos.

### Membro 5 — Dashboard e Widgets

- [ ] Criar o contêiner `mapa-ifba` no card de localização.
- [ ] Importar e inicializar `initializeIfbaMap(...)`.
- [ ] Garantir que o jQuery seja carregado antes do mapa.
- [ ] Criar os contêineres dos gráficos com largura definida.
- [ ] Integrar os gauges utilizando as configurações de `GAUGES`.
- [ ] Implementar os filtros de período dos gráficos.
- [ ] Utilizar `gerarHistoricoSimulado(...)` para demonstração.
- [ ] Implementar a persistência dos widgets no `localStorage`.
- [ ] Respeitar os IDs definidos em `settings.ts`.
- [ ] Manter somente Dashboard e Configuração no menu lateral.
- [ ] Garantir a proteção de rota no `index.html`.
- [ ] Garantir o funcionamento do botão de logout.

---

## 4. Considerações finais

A integração entre os módulos deve respeitar a divisão de responsabilidades:

- **API e Sensores:** comunicação com o servidor, leitura e conversão dos valores e registro das séries históricas.
- **Dashboard e Widgets:** apresentação dos dados, integração dos componentes visuais, filtros, organização dos widgets e navegação.

A padronização das chaves, dos nomes das séries históricas e das estruturas de integração é fundamental para garantir a comunicação correta entre os módulos desenvolvidos pelos diferentes membros da equipe.