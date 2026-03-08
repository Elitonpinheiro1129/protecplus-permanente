# ProtecPlus - Documentação do Backend

## 📋 Visão Geral

O ProtecPlus é um sistema completo de gerenciamento de empresas e serviços de seguros, desenvolvido com:

- **Frontend**: React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + tRPC + Drizzle ORM
- **Banco de Dados**: MySQL
- **Autenticação**: OAuth Manus

## 🏗️ Arquitetura

### Stack Tecnológico

```
Frontend (React)
    ↓
tRPC Client
    ↓
Express.js Server
    ↓
Drizzle ORM
    ↓
MySQL Database
```

## 📊 Modelo de Dados

### Tabela: `users`
- `id` (int, PK, auto-increment)
- `openId` (varchar, unique) - OAuth identifier
- `name` (text)
- `email` (varchar)
- `loginMethod` (varchar)
- `role` (enum: 'user' | 'admin')
- `createdAt` (timestamp)
- `updatedAt` (timestamp)
- `lastSignedIn` (timestamp)

### Tabela: `empresas`
- `id` (int, PK, auto-increment)
- `nome` (varchar, 255) - Nome da empresa
- `cnpj` (varchar, 18, unique) - CNPJ da empresa
- `email` (varchar, 320) - Email da empresa
- `telefone` (varchar, 20) - Telefone
- `endereco` (text) - Endereço completo
- `imagem` (longtext) - Logo/imagem em Base64
- `userId` (int, FK) - Referência ao usuário proprietário
- `dataCadastro` (timestamp) - Data de cadastro
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### Tabela: `servicos`
- `id` (int, PK, auto-increment)
- `nome` (varchar, 255) - Nome do serviço
- `descricao` (text) - Descrição do serviço
- `status` (enum: 'PENDENTE' | 'ATIVO' | 'CONCLUÍDO')
- `detalhesEspecificos` (text) - Detalhes específicos
- `empresaId` (int, FK) - Referência à empresa
- `dataContratacao` (timestamp) - Data de contratação
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

## 🔌 API tRPC

### Procedures de Autenticação

#### `auth.me`
- **Tipo**: Query (Pública)
- **Descrição**: Retorna dados do usuário autenticado
- **Resposta**: User | null

#### `auth.logout`
- **Tipo**: Mutation (Pública)
- **Descrição**: Faz logout do usuário
- **Resposta**: { success: boolean }

### Procedures de Empresas

#### `empresas.list`
- **Tipo**: Query (Protegida)
- **Descrição**: Lista todas as empresas do usuário autenticado
- **Input**: Nenhum
- **Resposta**: Empresa[]

#### `empresas.create`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Cria uma nova empresa
- **Input**:
  ```typescript
  {
    nome: string (obrigatório)
    cnpj: string (obrigatório)
    email: string (obrigatório, válido)
    telefone?: string
    endereco?: string
    imagem?: string (Base64)
  }
  ```
- **Resposta**: Empresa | null

#### `empresas.update`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Atualiza uma empresa existente
- **Input**:
  ```typescript
  {
    id: number (obrigatório)
    nome?: string
    cnpj?: string
    email?: string
    telefone?: string
    endereco?: string
    imagem?: string
  }
  ```
- **Resposta**: Empresa | null

#### `empresas.delete`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Deleta uma empresa
- **Input**: { id: number }
- **Resposta**: boolean

### Procedures de Serviços

#### `servicos.list`
- **Tipo**: Query (Protegida)
- **Descrição**: Lista serviços de uma empresa
- **Input**: { empresaId: number }
- **Resposta**: Servico[]

#### `servicos.create`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Cria um novo serviço
- **Input**:
  ```typescript
  {
    nome: string (obrigatório)
    descricao?: string
    status?: 'PENDENTE' | 'ATIVO' | 'CONCLUÍDO' (padrão: 'ATIVO')
    detalhesEspecificos?: string
    empresaId: number (obrigatório)
  }
  ```
- **Resposta**: Servico | null

#### `servicos.update`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Atualiza um serviço
- **Input**:
  ```typescript
  {
    id: number (obrigatório)
    nome?: string
    descricao?: string
    status?: 'PENDENTE' | 'ATIVO' | 'CONCLUÍDO'
    detalhesEspecificos?: string
  }
  ```
- **Resposta**: Servico | null

#### `servicos.delete`
- **Tipo**: Mutation (Protegida)
- **Descrição**: Deleta um serviço
- **Input**: { id: number }
- **Resposta**: boolean

## 🔐 Autenticação e Autorização

### Flow de Autenticação

1. Usuário clica em "Login"
2. Redirecionado para portal OAuth Manus
3. Após autenticação, retorna para `/api/oauth/callback`
4. Session cookie é criado
5. Usuário é redirecionado para home

### Proteção de Procedures

- **`publicProcedure`**: Acessível sem autenticação
- **`protectedProcedure`**: Requer autenticação (ctx.user disponível)

### Isolamento de Dados

- Empresas são isoladas por `userId`
- Serviços são isolados por `empresaId`
- Usuários só podem acessar seus próprios dados

## 📁 Estrutura de Arquivos

```
server/
├── db.ts                    # Funções de query do banco
├── routers.ts              # Definição das procedures tRPC
├── storage.ts              # Helpers para S3
├── _core/
│   ├── index.ts            # Entry point do servidor
│   ├── context.ts          # Contexto tRPC (user, req, res)
│   ├── trpc.ts             # Configuração tRPC
│   ├── oauth.ts            # Fluxo OAuth
│   ├── cookies.ts          # Gerenciamento de cookies
│   └── ...

drizzle/
├── schema.ts               # Definição das tabelas
├── migrations/             # Histórico de migrações
└── meta/                   # Metadados Drizzle

client/
├── src/
│   ├── pages/
│   │   └── Home.tsx        # Interface principal CRUD
│   ├── lib/
│   │   └── trpc.ts         # Cliente tRPC
│   ├── _core/
│   │   └── hooks/
│   │       └── useAuth.ts  # Hook de autenticação
│   └── ...
```

## 🚀 Como Executar

### Desenvolvimento

```bash
# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
# Editar .env com DATABASE_URL e outras variáveis

# Aplicar migrações do banco
pnpm db:push

# Iniciar servidor de desenvolvimento
pnpm dev
```

O servidor estará disponível em `http://localhost:3000`

### Build para Produção

```bash
# Compilar frontend e backend
pnpm build

# Iniciar servidor de produção
pnpm start
```

## 🧪 Testes

```bash
# Executar testes
pnpm test

# Executar testes em modo watch
pnpm test:watch
```

## 📝 Variáveis de Ambiente

```env
# Banco de Dados
DATABASE_URL=mysql://user:password@localhost:3306/protecplus

# OAuth
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
OAUTH_SERVER_URL=https://api.manus.im
VITE_APP_ID=seu_app_id

# JWT
JWT_SECRET=seu_secret_aleatorio

# Manus APIs
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=seu_api_key
```

## 🔄 Fluxo de Dados

### Criar Empresa

```
Frontend (Home.tsx)
  ↓
trpc.empresas.create.useMutation()
  ↓
Express.js
  ↓
protectedProcedure (valida autenticação)
  ↓
Zod (valida input)
  ↓
db.createEmpresa()
  ↓
Drizzle ORM
  ↓
MySQL INSERT
  ↓
Retorna Empresa criada
```

### Listar Empresas

```
Frontend (Home.tsx)
  ↓
trpc.empresas.list.useQuery()
  ↓
Express.js
  ↓
protectedProcedure (valida autenticação)
  ↓
db.getEmpresasByUserId(ctx.user.id)
  ↓
Drizzle ORM
  ↓
MySQL SELECT WHERE userId = ?
  ↓
Retorna Empresa[]
```

## 🛡️ Segurança

1. **Autenticação**: OAuth Manus obrigatória para procedures protegidas
2. **Isolamento de Dados**: Usuários só acessam seus próprios dados
3. **Validação**: Zod valida todos os inputs
4. **HTTPS**: Cookies com flags `secure`, `httpOnly`, `sameSite`
5. **CORS**: Configurado para aceitar requisições do frontend

## 📊 Exemplo de Uso (Frontend)

```typescript
import { trpc } from "@/lib/trpc";

export function MinhaComponente() {
  // Query para listar empresas
  const { data: empresas, isLoading } = trpc.empresas.list.useQuery();

  // Mutation para criar empresa
  const createEmpresa = trpc.empresas.create.useMutation({
    onSuccess: () => {
      // Refetch após sucesso
      empresasQuery.refetch();
    }
  });

  const handleCreate = () => {
    createEmpresa.mutate({
      nome: "Nova Empresa",
      cnpj: "12.345.678/0001-90",
      email: "contato@empresa.com"
    });
  };

  if (isLoading) return <div>Carregando...</div>;

  return (
    <div>
      {empresas?.map(e => <div key={e.id}>{e.nome}</div>)}
      <button onClick={handleCreate}>Criar</button>
    </div>
  );
}
```

## 🐛 Troubleshooting

### Erro: "Database not available"
- Verificar se DATABASE_URL está configurada
- Verificar conexão com MySQL
- Verificar credenciais do banco

### Erro: "Unauthorized"
- Verificar se usuário está autenticado
- Verificar se JWT_SECRET está correto
- Verificar cookie de sessão

### Erro: "Validation failed"
- Verificar input contra schema Zod
- Verificar tipos de dados
- Verificar campos obrigatórios

## 📚 Recursos Adicionais

- [tRPC Documentation](https://trpc.io)
- [Drizzle ORM](https://orm.drizzle.team)
- [Express.js](https://expressjs.com)
- [React Documentation](https://react.dev)

---

**Versão**: 1.0.0  
**Última atualização**: Março 2026
