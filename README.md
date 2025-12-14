# Media Manager Bot

Bot Discord pour gérer ta médiathèque Radarr/Sonarr directement depuis Discord.

## 🎯 Fonctionnalités

- Liste tous les films téléchargés avec qualité et taille
- Liste toutes les séries téléchargées avec nombre d'épisodes
- Supprime des films/séries directement depuis Discord
- Interface avec Slash Commands Discord

## 📋 Prérequis

- Node.js 18+ ou Docker
- Un serveur Discord
- Radarr et Sonarr configurés

## 🚀 Installation

### 1. Cloner le projet

```bash
git clone https://github.com/TON_USERNAME/media-manager-bot.git
cd media-manager-bot
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration

Copie `.env.example` vers `.env` et remplis tes credentials :

```bash
cp .env.example .env
nano .env
```

### 4. Créer le bot Discord

1. Va sur https://discord.com/developers/applications
2. Crée une nouvelle application
3. Onglet **Bot** → Active les intents : `SERVER MEMBERS INTENT` et `MESSAGE CONTENT INTENT`
4. Copie le token dans `.env`
5. Invite le bot sur ton serveur avec les permissions `applications.commands`

### 5. Lancer le bot

```bash
node index.js
```

## 🐳 Docker (optionnel)

```bash
docker build -t media-manager-bot .
docker run -d --env-file .env --name media-manager-bot media-manager-bot
```

## 📝 Commandes disponibles

- `/movies` - Liste tous les films téléchargés
- `/series` - Liste toutes les séries téléchargées
- `/delete <id>` - Supprime un film et ses fichiers
- `/deleteseries <id>` - Supprime une série et ses fichiers
- `/help` - Affiche l'aide

## 🔧 Technologies utilisées

- [Discord.js](https://discord.js.org/) v14
- [Axios](https://axios-http.com/) - Appels API
- [Radarr API](https://radarr.video/docs/api/)
- [Sonarr API](https://sonarr.tv/docs/api/)

## 👤 Auteur

Milan


