# Catálogo de Produtos com Controle de Estoque

Aplicação web em React + Vite para desafio técnico.

## Funcionalidades

- Login simples
- Dashboard com métricas
- CRUD de categorias
- CRUD de produtos
- Produtos vinculados a categorias
- Movimentações de estoque: entrada e saída
- Atualização automática do estoque
- Regra de negócio: não permite saída maior que o estoque disponível
- Alerta visual para estoque baixo
- Dados salvos no navegador via localStorage

## Login padrão

E-mail: admin@estoque.com  
Senha: 123456

## Rodar no IntelliJ

```bash
npm install
npm run dev
```

## Deploy no Vercel

Framework Preset: Vite  
Build Command: npm run build  
Output Directory: dist
