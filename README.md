# GitUniverse

Uma visualização 3D interativa do universo GitHub, onde repositórios são planetas orbitando sistemas solares baseados em usuários. Explore planetas, filtre por linguagem, e expanda o universo com dados reais do GitHub.

<div align="center">
<img width="1200" height="475" alt="GitUniverse Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

## Funcionalidades

- **Visualização 3D**: Planetas orbitando sistemas solares em tempo real
- **Filtro por Linguagem**: Destaque planetas de uma linguagem específica
- **Busca de Usuários**: Adicione novos sistemas solares pesquisando usuários do GitHub
- **Expansão do Universo**: Adicione planetas automaticamente de usuários famosos
- **Modo Nave**: Pilote uma nave em gravidade zero
- **Suporte a Token GitHub**: Aumente limites de API para expansões mais rápidas

## Rodar Localmente

**Pré-requisitos:** Node.js 18+

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Rode o app:
   ```bash
   npm run dev
   ```

3. Abra http://localhost:3001 no navegador

## Deploy no Render.com

Para deployar no Render.com:

- **Root Directory**: Deixe vazio (raiz do repositório)
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm run dev`
- **Instance Type**: Starter (ou superior para mais recursos)

O app será acessível via URL do Render após o deploy.

## Estrutura do Projeto

- `src/`: Código fonte React/TypeScript
- `server.ts`: Servidor Express com API GitHub
- `planets.json`: Banco de dados local de planetas
- `vite.config.ts`: Configuração Vite
- `tailwind.config.js`: Configuração TailwindCSS

## API GitHub

Para limites maiores (5000 req/hora vs 60), adicione um token pessoal do GitHub no campo do app. Crie em: https://github.com/settings/tokens (escopo `public_repo`).

## Tecnologias

- React 19 + TypeScript
- Three.js + React Three Fiber
- Vite
- Express.js
- TailwindCSS
- Axios