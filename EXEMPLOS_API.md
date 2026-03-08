# ProtecPlus - Exemplos de Uso da API

## 🎯 Exemplos de Uso do tRPC

### 1. Autenticação

#### Verificar Usuário Autenticado

```typescript
import { trpc } from "@/lib/trpc";

export function MeuComponente() {
  const { data: user, isLoading } = trpc.auth.me.useQuery();

  if (isLoading) return <div>Carregando...</div>;

  if (!user) {
    return <div>Não autenticado</div>;
  }

  return <div>Bem-vindo, {user.name}!</div>;
}
```

#### Fazer Logout

```typescript
import { trpc } from "@/lib/trpc";

export function BotaoLogout() {
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    }
  });

  return (
    <button onClick={() => logout.mutate()}>
      Logout
    </button>
  );
}
```

### 2. Gerenciar Empresas

#### Listar Empresas

```typescript
import { trpc } from "@/lib/trpc";

export function ListaEmpresas() {
  const { data: empresas, isLoading, refetch } = trpc.empresas.list.useQuery();

  if (isLoading) return <div>Carregando empresas...</div>;

  return (
    <div>
      {empresas?.map(empresa => (
        <div key={empresa.id}>
          <h3>{empresa.nome}</h3>
          <p>CNPJ: {empresa.cnpj}</p>
          <p>Email: {empresa.email}</p>
        </div>
      ))}
    </div>
  );
}
```

#### Criar Empresa

```typescript
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export function FormCriarEmpresa() {
  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [email, setEmail] = useState("");

  const empresasQuery = trpc.empresas.list.useQuery();
  const createEmpresa = trpc.empresas.create.useMutation({
    onSuccess: () => {
      // Refetch para atualizar lista
      empresasQuery.refetch();
      // Limpar formulário
      setNome("");
      setCnpj("");
      setEmail("");
      alert("Empresa criada com sucesso!");
    },
    onError: (error) => {
      alert("Erro ao criar empresa: " + error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createEmpresa.mutate({
      nome,
      cnpj,
      email,
      telefone: "(11) 98765-4321",
      endereco: "Rua das Flores, 123"
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nome da Empresa"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="CNPJ"
        value={cnpj}
        onChange={(e) => setCnpj(e.target.value)}
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button 
        type="submit" 
        disabled={createEmpresa.isPending}
      >
        {createEmpresa.isPending ? "Criando..." : "Criar Empresa"}
      </button>
    </form>
  );
}
```

#### Atualizar Empresa

```typescript
import { trpc } from "@/lib/trpc";

export function EditarEmpresa({ empresaId }: { empresaId: number }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  const empresasQuery = trpc.empresas.list.useQuery();
  const updateEmpresa = trpc.empresas.update.useMutation({
    onSuccess: () => {
      empresasQuery.refetch();
      alert("Empresa atualizada!");
    }
  });

  const handleUpdate = () => {
    updateEmpresa.mutate({
      id: empresaId,
      nome,
      email
    });
  };

  return (
    <div>
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Novo nome"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Novo email"
      />
      <button onClick={handleUpdate}>
        Atualizar
      </button>
    </div>
  );
}
```

#### Deletar Empresa

```typescript
import { trpc } from "@/lib/trpc";

export function DeletarEmpresa({ empresaId }: { empresaId: number }) {
  const empresasQuery = trpc.empresas.list.useQuery();
  const deleteEmpresa = trpc.empresas.delete.useMutation({
    onSuccess: () => {
      empresasQuery.refetch();
      alert("Empresa deletada!");
    }
  });

  const handleDelete = () => {
    if (confirm("Tem certeza que deseja deletar esta empresa?")) {
      deleteEmpresa.mutate({ id: empresaId });
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={deleteEmpresa.isPending}
    >
      {deleteEmpresa.isPending ? "Deletando..." : "Deletar"}
    </button>
  );
}
```

### 3. Gerenciar Serviços

#### Listar Serviços de uma Empresa

```typescript
import { trpc } from "@/lib/trpc";

export function ListaServicos({ empresaId }: { empresaId: number }) {
  const { data: servicos, isLoading } = trpc.servicos.list.useQuery(
    { empresaId },
    { enabled: !!empresaId } // Só faz query se empresaId existe
  );

  if (isLoading) return <div>Carregando serviços...</div>;

  return (
    <div>
      {servicos?.map(servico => (
        <div key={servico.id}>
          <h4>{servico.nome}</h4>
          <p>Status: {servico.status}</p>
          <p>Descrição: {servico.descricao}</p>
        </div>
      ))}
    </div>
  );
}
```

#### Criar Serviço

```typescript
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export function FormCriarServico({ empresaId }: { empresaId: number }) {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [status, setStatus] = useState<"PENDENTE" | "ATIVO" | "CONCLUÍDO">("ATIVO");

  const servicosQuery = trpc.servicos.list.useQuery({ empresaId });
  const createServico = trpc.servicos.create.useMutation({
    onSuccess: () => {
      servicosQuery.refetch();
      setNome("");
      setDescricao("");
      alert("Serviço criado!");
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createServico.mutate({
      nome,
      descricao,
      status,
      empresaId,
      detalhesEspecificos: "Detalhes aqui"
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nome do Serviço"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        required
      />
      <textarea
        placeholder="Descrição"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
      />
      <select 
        value={status} 
        onChange={(e) => setStatus(e.target.value as any)}
      >
        <option value="PENDENTE">Pendente</option>
        <option value="ATIVO">Ativo</option>
        <option value="CONCLUÍDO">Concluído</option>
      </select>
      <button type="submit">Criar Serviço</button>
    </form>
  );
}
```

#### Atualizar Status do Serviço

```typescript
import { trpc } from "@/lib/trpc";

export function AtualizarStatusServico({ 
  servicoId, 
  empresaId 
}: { 
  servicoId: number
  empresaId: number 
}) {
  const servicosQuery = trpc.servicos.list.useQuery({ empresaId });
  const updateServico = trpc.servicos.update.useMutation({
    onSuccess: () => {
      servicosQuery.refetch();
    }
  });

  const handleStatusChange = (novoStatus: string) => {
    updateServico.mutate({
      id: servicoId,
      status: novoStatus as any
    });
  };

  return (
    <div>
      <button onClick={() => handleStatusChange("PENDENTE")}>
        Pendente
      </button>
      <button onClick={() => handleStatusChange("ATIVO")}>
        Ativo
      </button>
      <button onClick={() => handleStatusChange("CONCLUÍDO")}>
        Concluído
      </button>
    </div>
  );
}
```

#### Deletar Serviço

```typescript
import { trpc } from "@/lib/trpc";

export function DeletarServico({ 
  servicoId, 
  empresaId 
}: { 
  servicoId: number
  empresaId: number 
}) {
  const servicosQuery = trpc.servicos.list.useQuery({ empresaId });
  const deleteServico = trpc.servicos.delete.useMutation({
    onSuccess: () => {
      servicosQuery.refetch();
    }
  });

  return (
    <button onClick={() => deleteServico.mutate({ id: servicoId })}>
      Deletar Serviço
    </button>
  );
}
```

### 4. Upload de Imagens

#### Upload de Logo da Empresa

```typescript
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export function UploadLogo({ empresaId }: { empresaId: number }) {
  const [preview, setPreview] = useState<string>("");

  const empresasQuery = trpc.empresas.list.useQuery();
  const updateEmpresa = trpc.empresas.update.useMutation({
    onSuccess: () => {
      empresasQuery.refetch();
      alert("Logo atualizado!");
    }
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("Imagem muito grande. Máximo 5MB.");
      return;
    }

    // Converter para Base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setPreview(base64String);

      // Atualizar empresa com nova imagem
      updateEmpresa.mutate({
        id: empresaId,
        imagem: base64String
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
      />
      {preview && (
        <img 
          src={preview} 
          alt="Preview" 
          style={{ maxWidth: "200px", marginTop: "10px" }}
        />
      )}
    </div>
  );
}
```

### 5. Padrões Avançados

#### Otimistic Updates

```typescript
import { trpc } from "@/lib/trpc";

export function OtimisticUpdate() {
  const utils = trpc.useUtils();
  const empresasQuery = trpc.empresas.list.useQuery();

  const updateEmpresa = trpc.empresas.update.useMutation({
    onMutate: async (newData) => {
      // Cancelar queries em voo
      await utils.empresas.list.cancel();

      // Snapshot dos dados antigos
      const previousData = utils.empresas.list.getData();

      // Atualizar cache otimisticamente
      utils.empresas.list.setData(undefined, (old) => {
        if (!old) return old;
        return old.map(e => 
          e.id === newData.id ? { ...e, ...newData } : e
        );
      });

      return { previousData };
    },
    onError: (err, newData, context) => {
      // Rollback em caso de erro
      if (context?.previousData) {
        utils.empresas.list.setData(undefined, context.previousData);
      }
    },
    onSettled: () => {
      // Refetch para garantir sincronização
      utils.empresas.list.invalidate();
    }
  });

  return (
    <button onClick={() => updateEmpresa.mutate({ 
      id: 1, 
      nome: "Novo Nome" 
    })}>
      Atualizar (Otimistic)
    </button>
  );
}
```

#### Invalidar Cache

```typescript
import { trpc } from "@/lib/trpc";

export function RefreshData() {
  const utils = trpc.useUtils();

  const handleRefresh = async () => {
    // Invalidar todas as queries de empresas
    await utils.empresas.invalidate();
    
    // Ou invalidar query específica
    // await utils.empresas.list.invalidate();
  };

  return (
    <button onClick={handleRefresh}>
      Atualizar Dados
    </button>
  );
}
```

## 📊 Tipos TypeScript

```typescript
// Empresa
interface Empresa {
  id: number;
  nome: string;
  cnpj: string;
  email: string;
  telefone?: string;
  endereco?: string;
  imagem?: string; // Base64
  userId: number;
  dataCadastro: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Serviço
interface Servico {
  id: number;
  nome: string;
  descricao?: string;
  status: "PENDENTE" | "ATIVO" | "CONCLUÍDO";
  detalhesEspecificos?: string;
  empresaId: number;
  dataContratacao: Date;
  createdAt: Date;
  updatedAt: Date;
}

// User
interface User {
  id: number;
  openId: string;
  name?: string;
  email?: string;
  loginMethod?: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}
```

## 🔗 Endpoints REST (Internos)

Embora use tRPC, internamente funciona como REST:

```
POST /api/trpc/empresas.list
POST /api/trpc/empresas.create
POST /api/trpc/empresas.update
POST /api/trpc/empresas.delete

POST /api/trpc/servicos.list
POST /api/trpc/servicos.create
POST /api/trpc/servicos.update
POST /api/trpc/servicos.delete

POST /api/trpc/auth.me
POST /api/trpc/auth.logout
```

---

**Versão**: 1.0.0  
**Última atualização**: Março 2026
