import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  empresas: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getEmpresasByUserId(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({
        nome: z.string().min(1),
        cnpj: z.string().min(1),
        email: z.string().email(),
        telefone: z.string().optional(),
        endereco: z.string().optional(),
        imagem: z.string().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.createEmpresa({
          ...input,
          userId: ctx.user.id,
        })
      ),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().optional(),
        cnpj: z.string().optional(),
        email: z.string().optional(),
        telefone: z.string().optional(),
        endereco: z.string().optional(),
        imagem: z.string().optional(),
      }))
      .mutation(({ input }) =>
        db.updateEmpresa(input.id, input)
      ),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deleteEmpresa(input.id)
      ),
  }),

  servicos: router({
    list: protectedProcedure
      .input(z.object({ empresaId: z.number() }))
      .query(({ input }) =>
        db.getServicosByEmpresaId(input.empresaId)
      ),
    create: protectedProcedure
      .input(z.object({
        nome: z.string().min(1),
        descricao: z.string().optional(),
        status: z.enum(["PENDENTE", "ATIVO", "CONCLUÍDO"]).default("ATIVO"),
        detalhesEspecificos: z.string().optional(),
        empresaId: z.number(),
      }))
      .mutation(({ input }) =>
        db.createServico(input)
      ),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nome: z.string().optional(),
        descricao: z.string().optional(),
        status: z.enum(["PENDENTE", "ATIVO", "CONCLUÍDO"]).optional(),
        detalhesEspecificos: z.string().optional(),
      }))
      .mutation(({ input }) =>
        db.updateServico(input.id, input)
      ),
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) =>
        db.deleteServico(input.id)
      ),
  }),
});

export type AppRouter = typeof appRouter;
