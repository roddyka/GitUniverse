# GitUniverse

Uma visualização 3D interativa do universo GitHub, onde repositórios são planetas orbitando sistemas solares baseados em usuários. Explore planetas, filtre por linguagem, e expanda o universo com dados reais do GitHub.

Baseado em [The Git City](https://www.thegitcity.com/) como exemplo.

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

---

# GitUniverse (English)

An interactive 3D visualization of the GitHub universe, where repositories are planets orbiting solar systems based on users. Explore planets, filter by language, and expand the universe with real GitHub data.

Based on [The Git City](https://www.thegitcity.com/) as an example.

## Features

- **3D Visualization**: Planets orbiting solar systems in real-time
- **Language Filter**: Highlight planets of a specific language
- **User Search**: Add new solar systems by searching GitHub users
- **Universe Expansion**: Automatically add planets from famous users
- **Spaceship Mode**: Pilot a ship in zero gravity
- **GitHub Token Support**: Increase API limits for faster expansions

## Run Locally

**Prerequisites:** Node.js 18+

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   npm run dev
   ```

3. Open http://localhost:3001 in your browser

## Deploy on Render.com

To deploy on Render.com:

- **Root Directory**: Leave empty (repository root)
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm run dev`
- **Instance Type**: Starter (or higher for more resources)

The app will be accessible via Render URL after deployment.

## Project Structure

- `src/`: React/TypeScript source code
- `server.ts`: Express server with GitHub API
- `planets.json`: Local planets database
- `vite.config.ts`: Vite configuration
- `tailwind.config.js`: TailwindCSS configuration

## GitHub API

For higher limits (5000 req/hour vs 60), add a personal GitHub token in the app field. Create at: https://github.com/settings/tokens (scope `public_repo`).

## Technologies

- React 19 + TypeScript
- Three.js + React Three Fiber
- Vite
- Express.js
- TailwindCSS
- Axios

---

# GitUniverse (Español)

Una visualización 3D interactiva del universo GitHub, donde los repositorios son planetas orbitando sistemas solares basados en usuarios. Explora planetas, filtra por lenguaje y expande el universo con datos reales de GitHub.

Basado en [The Git City](https://www.thegitcity.com/) como ejemplo.

## Características

- **Visualización 3D**: Planetas orbitando sistemas solares en tiempo real
- **Filtro por Lenguaje**: Resalta planetas de un lenguaje específico
- **Búsqueda de Usuarios**: Agrega nuevos sistemas solares buscando usuarios de GitHub
- **Expansión del Universo**: Agrega planetas automáticamente de usuarios famosos
- **Modo Nave**: Pilotea una nave en gravedad cero
- **Soporte de Token GitHub**: Aumenta límites de API para expansiones más rápidas

## Ejecutar Localmente

**Prerrequisitos:** Node.js 18+

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Ejecuta la app:
   ```bash
   npm run dev
   ```

3. Abre http://localhost:3001 en tu navegador

## Desplegar en Render.com

Para desplegar en Render.com:

- **Directorio Raíz**: Déjalo vacío (raíz del repositorio)
- **Comando de Construcción**: `npm install && npm run build`
- **Comando de Inicio**: `npm run dev`
- **Tipo de Instancia**: Starter (o superior para más recursos)

La app estará accesible vía URL de Render después del despliegue.

## Estructura del Proyecto

- `src/`: Código fuente React/TypeScript
- `server.ts`: Servidor Express con API GitHub
- `planets.json`: Base de datos local de planetas
- `vite.config.ts`: Configuración Vite
- `tailwind.config.js`: Configuración TailwindCSS

## API GitHub

Para límites más altos (5000 req/hora vs 60), agrega un token personal de GitHub en el campo de la app. Crea en: https://github.com/settings/tokens (alcance `public_repo`).

## Tecnologías

- React 19 + TypeScript
- Three.js + React Three Fiber
- Vite
- Express.js
- TailwindCSS
- Axios