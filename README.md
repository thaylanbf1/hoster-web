# Hoster Web

Painel para criar e publicar sites estáticos no **GitHub Pages**. Roda 100% no navegador: não existe backend. O app é um export estático do Next.js e conversa direto com a API REST do GitHub.

## Como funciona

| Parte | Onde fica |
|---|---|
| Login | Token pessoal do GitHub colado pelo usuário ([app/login/page.tsx](app/login/page.tsx)). O OAuth não funciona sem servidor: a troca do código exige `client_secret` e o endpoint de token não aceita chamadas do navegador. |
| Sessão | `sessionStorage` por padrão, `localStorage` com "Lembrar de mim" ([lib/auth/token-store.ts](lib/auth/token-store.ts)). |
| API do GitHub | [lib/github/client.ts](lib/github/client.ts) (fetch, ETag, rate limit, paginação) e [lib/github/api.ts](lib/github/api.ts) (endpoints). |
| Estado e cache | TanStack Query em [lib/queries.ts](lib/queries.ts), incluindo o polling do build do Pages. |
| Templates | Arquivos em [public/templates/](public/templates/), listados no `manifest.json` de cada pasta e enviados num único commit pela Git Data API. |
| Rotas | Sem rotas dinâmicas no export: o repositório vai na query string (`/user/site/?name=meu-site`). |

### Permissões do token

Use um fine-grained token com **Repository access: All repositories** e estas permissões:

- Administration: leitura e escrita (criar repositórios)
- Contents: leitura e escrita (enviar os arquivos do template)
- Pages: leitura e escrita
- Metadata: somente leitura

Também funciona um token clássico com o escopo `repo`.

### Adicionar um template

1. Crie `public/templates/<id>/` com os arquivos do site.
2. Liste os arquivos em `public/templates/<id>/manifest.json`: `{ "files": ["index.html", "style.css"] }`.
3. Registre o template em [lib/templates/index.ts](lib/templates/index.ts).

Marcadores substituídos ao criar o site: `{{SITE_NAME}}`, `{{DESCRIPTION}}`, `{{LOGIN}}`. Só arquivos de texto são suportados.

## Desenvolvimento

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # gera o site estático em out/
```

## Deploy

O workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) publica a cada push na `main`.

1. No repositório, abra **Settings → Pages → Source** e escolha **GitHub Actions**.
2. Faça push na `main`.

O `basePath` vem de `NEXT_PUBLIC_BASE_PATH`, que o workflow preenche com `/<nome-do-repositório>`. Se o app for publicado em `<usuario>.github.io` ou num domínio próprio, deixe essa variável vazia.

## Limites do GitHub a ter em mente

- 5000 requisições por hora por token. O app usa requisições condicionais (ETag) e avisa quando restam menos de 100.
- GitHub Pages em repositório privado exige plano pago.
- Forçar HTTPS num domínio próprio só funciona depois que o GitHub emite o certificado.
- Qualquer coisa guardada no navegador fica exposta a XSS. Por isso o app não carrega scripts de terceiros e define uma CSP que só permite conexões com `api.github.com`.
