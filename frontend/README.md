# Letrada — front-end React

Página jogável do Letrada em React + Vite. O back-end Spring Boot fica no Render e o banco PostgreSQL em um serviço externo gratuito, como o Neon.

## Rodar local

Pré-requisitos: Node.js e a API rodando em `http://localhost:8080`.

```bash
cd frontend
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

Sem `VITE_API_URL`, o front usa `http://localhost:8080`.

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Em **Root Directory**, selecione `frontend`.
3. Framework: **Vite**. Build: `npm run build`. Output: `dist`.
4. Crie a variável de ambiente:

```text
VITE_API_URL=https://URL-DA-API-NO-RENDER
```

Sem barra no final. Depois do deploy, copie a URL da Vercel e configure no Render:

```text
FRONTEND_ORIGIN=https://URL-DO-FRONT-NA-VERCEL
```

Se precisar de mais de uma origem, separe por vírgula.

> A primeira chamada pode demorar porque o Render gratuito dorme sem uso. A página mostra “Acordando o servidor” nesse caso.
