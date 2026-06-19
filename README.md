# Agendamento

É um sistema criado para dar suporte a agendamento, fornecendo uma plataforma completa para o gerenciamento de atendimentos, produtos e serviços. A plataforma oferece uma interface fácil de usar, permitindo aos profissionais agendar atendimentos e definir o tipo de atendimento que será oferecido: **online**, **à domicílio** ou **no local**.

## Funcionalidades

- **Agendamento de Atendimentos:** Os profissionais podem agendar e gerenciar seus atendimentos diretamente pela plataforma, com suporte a atendimentos online, à domicílio ou em sua própria residência.
- **Gestão de Produtos e Serviços:** O sistema permite que os profissionais criem e gerenciem seus próprios produtos e serviços, facilitando a personalização e o controle de seus negócios.
- **Suporte a Várias Modalidades de Atendimento:** Permite aos profissionais escolher o tipo de atendimento que desejam oferecer, de acordo com suas preferências e necessidades dos pacientes.

## Tecnologias Utilizadas

- **Angular 17:** Framework utilizado para a construção da aplicação frontend. Oferece uma estrutura robusta para desenvolvimento de aplicações web modernas.
- **PrimeNG:** Biblioteca de componentes UI para Angular, utilizada para criar interfaces de usuário ricas e interativas.
- **PrimeFlex:** Biblioteca de utilitários CSS que facilita a criação de layouts responsivos e flexíveis.

## Pré-requisitos

Antes de começar, certifique-se de ter as seguintes ferramentas instaladas:

- **Node.js**: Para rodar a aplicação localmente.
- **Angular CLI**: Ferramenta de linha de comando do Angular.

Você pode verificar se possui o Node.js e Angular CLI instalados com os comandos:

```bash
node -v
ng version
```

## Instalação

Siga os passos abaixo para rodar o projeto localmente:

1. Clone o repositório:

   ```bash
   git clone
   ```

2. Navegue até o diretório do projeto:

   ```bash
   cd
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Inicie o servidor de desenvolvimento:

   ```bash
   ng serve
   ```

5. Acesse a aplicação no navegador:
   ```
   http://localhost:4200
   ```

## Estrutura do Projeto

Abaixo está uma visão geral da estrutura do projeto:

```
fastfisio/
├── src/
│   ├── app/
│   │   ├── core/              # Essencial para o funcionamento do sistema
│   │   │   ├── models/        # Modelos de dados usados na aplicação (interfaces e classes de tipagem)
│   │   │   ├── components/    # Componentes reutilizáveis e universais da aplicação, como cabeçalhos e rodapés
│   │   │   ├── guards/        # Guard de rotas, responsável por proteger rotas que exigem autenticação ou autorização
│   │   │   ├── interceptors/  # Interceptadores de requisições HTTP, como para anexar tokens de autenticação
│   │   │   └── theme.scss     # Arquivo de tema que customiza o visual da interface de usuário
│   │   ├── features/          # Componentes principais da aplicação, específicos para cada funcionalidade (ex.: agendamento, produtos, etc.)
│   │   ├── shared/            # Tudo que é compartilhado e reutilizado em toda a aplicação (módulos comuns)
│   │   │   ├── components/    # Componentes que são usados em múltiplas partes da aplicação (ex.: botões personalizados, alertas, etc.)
│   │   │   ├── services/      # Serviços compartilhados que fornecem funcionalidades como comunicação com APIs, manipulação de dados e lógica de negócios
│   │   │   ├── enums/         # Enumerações globais utilizadas em várias partes da aplicação para padronizar valores constantes
│   │   │   └── validators/    # Validadores reutilizáveis para formulários e dados (ex.: validador de CPF, e-mail, etc.)
│   │   └── ...                # Outros diretórios e arquivos essenciais
├── angular.json               # Arquivo de configuração do Angular CLI, define como a aplicação é construída e servida
├── package.json               # Define as dependências do projeto e scripts disponíveis para rodar, construir e testar a aplicação
└── README.md                  # Documentação do projeto
```
