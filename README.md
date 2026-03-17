# Goal

The goal of this application is to provide a highly customizable pronunciation improvement tool through interactive learning of symbols from the International Phonetic Alphabet.

# TODO

- Normaliar estado

- Adicionar meta de SMA
- Toltip nas perguntas/opções
- Grafico de acerto / evolução sma
- Mais tipos de exercicios (cada vogal aredondada vs não arredondados, cada altura vs todas as Posteridade, cada Posteridade vs todas as alturas, testar apenas se é arredondada, qual a altura e qual a posteridade)
- Estatisticas por tipo de erro
- Dar prefencia para vogais/tipos menos testadas e mais erradas, ou pares mais confundidos.
- Teste de posição no grafico
- Delay to show error message
- Mapea minha voz para os sons (usar gravação local)
- Permitir escolher por linguas de presença (criar curso com tal configuração)
- Adicionar estatisticas também na execução do quiz.
- permitir rever sessões anteriores
- Tabela do mapa de calor e vetor de confusão para viziualização precisa e numerica.
- Histórico Temporal (Rastro de Aprendizagem)
  Permita que o usuário veja a evolução do gráfico ao longo do tempo.
  Um botão de "Play" que mostra o gráfico mudando de vermelho para verde conforme as sessões de quiz avançam, servindo como um reforço positivo visual.
  -4. Histórico Temporal (Rastro de Aprendizagem)
  Permita que o usuário veja a evolução do gráfico ao longo do tempo.
  Um botão de "Play" que mostra o gráfico mudando de vermelho para verde conforme as sessões de quiz avançam, servindo como um reforço positivo visual.

# IpaQuiz

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.1.4.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

### Playwright (provided)

This repository includes a Playwright configuration and an example test.

Install Playwright browsers once after adding node modules:

```bash
npx playwright install
```

Run the e2e test suite (starts the dev server automatically):

```bash
npm run e2e
```

To run headed (visible) tests:

```bash
npm run e2e:headed
```

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
