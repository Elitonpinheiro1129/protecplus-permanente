# ProtecPlus - Guia de Instalação

## 📋 Pré-requisitos

- Node.js 18+ (recomendado 22.x)
- pnpm 10.x
- MySQL 8.0+
- Git

## 🚀 Instalação Rápida

### 1. Clonar o Repositório

```bash
git clone <seu-repositorio>
cd protecplus-permanente
```

### 2. Instalar Dependências

```bash
pnpm install
```

### 3. Configurar Variáveis de Ambiente

Criar arquivo `.env` na raiz do projeto:

```env
# Banco de Dados MySQL
DATABASE_URL=mysql://root:senha@localhost:3306/protecplus

# OAuth Manus
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OAUTH_SERVER_URL=https://api.manus.im
VITE_APP_ID=seu_app_id_aqui

# JWT Secret
JWT_SECRET=seu_secret_aleatorio_muito_seguro

# Manus APIs
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=sua_api_key_aqui

# Informações do Owner
OWNER_NAME=Seu Nome
OWNER_OPEN_ID=seu_open_id

# Analytics (opcional)
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=seu_website_id

# App Info
VITE_APP_TITLE=ProtecPlus
VITE_APP_LOGO=https://seu-logo-url.com/logo.png
```

### 4. Criar Banco de Dados

```bash
mysql -u root -p
```

```sql
CREATE DATABASE protecplus;
USE protecplus;
```

### 5. Aplicar Migrações

```bash
pnpm db:push
```

Este comando:
- Gera as migrações com `drizzle-kit generate`
- Aplica as migrações com `drizzle-kit migrate`
- Cria as tabelas no banco de dados

### 6. Iniciar Servidor de Desenvolvimento

```bash
pnpm dev
```

O servidor estará disponível em: `http://localhost:3000`

## 🔧 Configuração Detalhada

### MySQL Setup

#### Opção 1: Usando Docker

```bash
docker run --name protecplus-mysql \
  -e MYSQL_ROOT_PASSWORD=senha \
  -e MYSQL_DATABASE=protecplus \
  -p 3306:3306 \
  -d mysql:8.0
```

#### Opção 2: Instalação Local

**Ubuntu/Debian:**
```bash
sudo apt-get install mysql-server
sudo mysql_secure_installation
```

**macOS (com Homebrew):**
```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

**Windows:**
- Download: https://dev.mysql.com/downloads/mysql/
- Seguir o instalador

### OAuth Manus Setup

1. Acessar [Manus Dashboard](https://manus.im)
2. Criar nova aplicação
3. Configurar URLs de callback:
   - Development: `http://localhost:3000/api/oauth/callback`
   - Production: `https://seu-dominio.com/api/oauth/callback`
4. Copiar `VITE_APP_ID` e salvar em `.env`

## 📦 Estrutura do Projeto

```
protecplus-permanente/
├── client/                 # Frontend React
│   ├── public/            # Assets estáticos
│   ├── src/
│   │   ├── pages/         # Páginas (Home, etc)
│   │   ├── components/    # Componentes reutilizáveis
│   │   ├── lib/           # Utilidades (trpc.ts)
│   │   ├── _core/         # Core (hooks, contexts)
│   │   ├── App.tsx        # Componente raiz
│   │   ├── main.tsx       # Entry point
│   │   └── index.css      # Estilos globais
│   └── index.html
│
├── server/                # Backend Express
│   ├── db.ts             # Queries do banco
│   ├── routers.ts        # Procedures tRPC
│   ├── storage.ts        # S3 helpers
│   └── _core/            # Core (auth, context, etc)
│
├── drizzle/              # ORM Drizzle
│   ├── schema.ts         # Definição das tabelas
│   ├── migrations/       # Histórico de migrações
│   └── meta/             # Metadados
│
├── shared/               # Código compartilhado
│   ├── const.ts          # Constantes
│   └── types.ts          # Tipos TypeScript
│
├── .env                  # Variáveis de ambiente
├── package.json          # Dependências
├── tsconfig.json         # Config TypeScript
├── vite.config.ts        # Config Vite
└── drizzle.config.ts     # Config Drizzle
```

## 🧪 Executar Testes

```bash
# Executar todos os testes uma vez
pnpm test

# Executar testes em modo watch
pnpm test:watch

# Executar com cobertura
pnpm test:coverage
```

## 🏗️ Build para Produção

```bash
# Compilar frontend e backend
pnpm build

# Verificar tipos TypeScript
pnpm check

# Formatar código
pnpm format
```

## 🚢 Deploy

### Manus Hosting (Recomendado)

1. Fazer push para repositório Git
2. Conectar repositório ao Manus
3. Configurar variáveis de ambiente
4. Deploy automático

### Vercel

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Railway

```bash
# Instalar Railway CLI
npm i -g @railway/cli

# Login
railway login

# Deploy
railway up
```

### Render

1. Conectar repositório GitHub
2. Criar novo Web Service
3. Configurar build command: `pnpm build`
4. Configurar start command: `pnpm start`
5. Adicionar variáveis de ambiente

## 🔍 Verificação de Saúde

### Verificar Banco de Dados

```bash
mysql -u root -p -e "USE protecplus; SHOW TABLES;"
```

Deve listar:
- `users`
- `empresas`
- `servicos`

### Verificar Servidor

```bash
curl http://localhost:3000/api/trpc/auth.me
```

Deve retornar JSON (pode ser erro 401 se não autenticado)

### Verificar Frontend

Abrir `http://localhost:3000` no navegador

## 🐛 Troubleshooting

### Erro: "Cannot find module"

```bash
# Limpar cache e reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Erro: "ECONNREFUSED" (Banco de dados)

```bash
# Verificar se MySQL está rodando
mysql -u root -p -e "SELECT 1;"

# Se não estiver, iniciar:
# macOS: brew services start mysql
# Linux: sudo systemctl start mysql
# Windows: net start MySQL80
```

### Erro: "Port 3000 already in use"

```bash
# Encontrar processo usando porta 3000
lsof -i :3000

# Matar processo
kill -9 <PID>

# Ou usar porta diferente
PORT=3001 pnpm dev
```

### Erro: "OAuth callback URL mismatch"

- Verificar URL configurada no Manus Dashboard
- Deve ser exatamente: `http://localhost:3000/api/oauth/callback`
- Sem trailing slash

### Erro: "Validation failed"

- Verificar tipos de dados no formulário
- Verificar campos obrigatórios
- Verificar formato de email/CNPJ

## 📚 Próximos Passos

1. **Customizar Branding**
   - Editar `VITE_APP_TITLE` e `VITE_APP_LOGO`
   - Modificar cores em `client/src/index.css`

2. **Adicionar Novos Campos**
   - Editar `drizzle/schema.ts`
   - Executar `pnpm db:push`
   - Atualizar procedures em `server/routers.ts`
   - Atualizar UI em `client/src/pages/Home.tsx`

3. **Implementar Novos Recursos**
   - Adicionar procedures em `server/routers.ts`
   - Criar queries em `server/db.ts`
   - Criar componentes em `client/src/pages/`
   - Escrever testes em `server/*.test.ts`

4. **Configurar CI/CD**
   - GitHub Actions para testes automáticos
   - Deploy automático em push para main

## 📞 Suporte

Para problemas ou dúvidas:
1. Verificar logs: `pnpm dev` mostra erros em tempo real
2. Consultar documentação: `/DOCUMENTACAO_BACKEND.md`
3. Verificar tipos TypeScript: `pnpm check`

---

**Versão**: 1.0.0  
**Última atualização**: Março 2026
