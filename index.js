require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, REST, Routes } = require('discord.js');
const axios = require('axios');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const APPLICATION_ID = '1449774744864821300';

// Enregistrement automatique des Slash Commands
async function registerCommands() {
  const commands = [
    {
      name: 'movies',
      description: 'Liste tous les films téléchargés'
    },
    {
      name: 'series',
      description: 'Liste toutes les séries téléchargées'
    },
    {
      name: 'delete',
      description: 'Supprime un film',
      options: [{
        name: 'id',
        description: 'ID du film à supprimer',
        type: 4, // INTEGER
        required: true
      }]
    },
    {
      name: 'deleteseries',
      description: 'Supprime une série',
      options: [{
        name: 'id',
        description: 'ID de la série à supprimer',
        type: 4, // INTEGER
        required: true
      }]
    },
    {
      name: 'help',
      description: 'Affiche l\'aide'
    }
  ];

  const rest = new REST().setToken(process.env.DISCORD_TOKEN);

  try {
    console.log('📝 Enregistrement des Slash Commands...');
    await rest.put(
      Routes.applicationCommands(APPLICATION_ID),
      { body: commands }
    );
    console.log('✅ Slash Commands enregistrées !');
  } catch (error) {
    console.error('❌ Erreur lors de l\'enregistrement:', error);
  }
}

// Récupérer les films depuis Radarr
async function getMovies() {
  try {
    const response = await axios.get(`${process.env.RADARR_URL}/api/v3/movie`, {
      headers: { 'X-Api-Key': process.env.RADARR_API }
    });
    return response.data.filter(m => m.hasFile);
  } catch (error) {
    console.error('Erreur Radarr:', error.message);
    return [];
  }
}

// Récupérer les séries depuis Sonarr
async function getSeries() {
  try {
    const response = await axios.get(`${process.env.SONARR_URL}/api/v3/series`, {
      headers: { 'X-Api-Key': process.env.SONARR_API }
    });
    return response.data.filter(s => s.statistics?.episodeFileCount > 0);
  } catch (error) {
    console.error('Erreur Sonarr:', error.message);
    return [];
  }
}

// Supprimer un film
async function deleteMovie(movieId) {
  try {
    await axios.delete(`${process.env.RADARR_URL}/api/v3/movie/${movieId}?deleteFiles=true`, {
      headers: { 'X-Api-Key': process.env.RADARR_API }
    });
    return true;
  } catch (error) {
    console.error('Erreur suppression film:', error.message);
    return false;
  }
}

// Supprimer une série
async function deleteSeries(seriesId) {
  try {
    await axios.delete(`${process.env.SONARR_URL}/api/v3/series/${seriesId}?deleteFiles=true`, {
      headers: { 'X-Api-Key': process.env.SONARR_API }
    });
    return true;
  } catch (error) {
    console.error('Erreur suppression série:', error.message);
    return false;
  }
}

// Gérer les Slash Commands
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  // /movies
  if (interaction.commandName === 'movies') {
    await interaction.deferReply();
    const movies = await getMovies();
    
    if (movies.length === 0) {
      return interaction.editReply('❌ Aucun film téléchargé trouvé.');
    }

    const embed = new EmbedBuilder()
      .setTitle(`📽️ Films téléchargés (${movies.length})`)
      .setColor(0x0099FF)
      .setTimestamp();

    movies.slice(0, 25).forEach(movie => {
      const size = movie.sizeOnDisk ? `${(movie.sizeOnDisk / 1073741824).toFixed(2)} GB` : 'N/A';
      const quality = movie.movieFile?.quality?.quality?.name || 'Unknown';
      
      embed.addFields({
        name: `${movie.title} (${movie.year})`,
        value: `📊 ${quality} • 💾 ${size} • ID: \`${movie.id}\``,
        inline: false
      });
    });

    embed.setFooter({ text: 'Utilise /delete <id> pour supprimer' });
    interaction.editReply({ embeds: [embed] });
  }

  // /series
  if (interaction.commandName === 'series') {
    await interaction.deferReply();
    const series = await getSeries();
    
    if (series.length === 0) {
      return interaction.editReply('❌ Aucune série téléchargée trouvée.');
    }

    const embed = new EmbedBuilder()
      .setTitle(`📺 Séries téléchargées (${series.length})`)
      .setColor(0xFF5733)
      .setTimestamp();

    series.slice(0, 25).forEach(show => {
      const size = show.statistics?.sizeOnDisk ? `${(show.statistics.sizeOnDisk / 1073741824).toFixed(2)} GB` : 'N/A';
      const episodes = `${show.statistics?.episodeFileCount || 0} épisodes`;
      
      embed.addFields({
        name: show.title,
        value: `📊 ${episodes} • 💾 ${size} • ID: \`${show.id}\``,
        inline: false
      });
    });

    embed.setFooter({ text: 'Utilise /deleteseries <id> pour supprimer' });
    interaction.editReply({ embeds: [embed] });
  }

  // /delete
  if (interaction.commandName === 'delete') {
    const movieId = interaction.options.getInteger('id');
    await interaction.deferReply();
    
    const success = await deleteMovie(movieId);
    
    if (success) {
      interaction.editReply(`✅ Film supprimé avec succès ! (ID: ${movieId})`);
    } else {
      interaction.editReply(`❌ Erreur lors de la suppression (ID: ${movieId})`);
    }
  }

  // /deleteseries
  if (interaction.commandName === 'deleteseries') {
    const seriesId = interaction.options.getInteger('id');
    await interaction.deferReply();
    
    const success = await deleteSeries(seriesId);
    
    if (success) {
      interaction.editReply(`✅ Série supprimée avec succès ! (ID: ${seriesId})`);
    } else {
      interaction.editReply(`❌ Erreur lors de la suppression (ID: ${seriesId})`);
    }
  }

  // /help
  if (interaction.commandName === 'help') {
    const embed = new EmbedBuilder()
      .setTitle('🤖 Media Manager Bot - Commandes')
      .setColor(0x00FF00)
      .addFields(
        { name: '/movies', value: 'Liste tous les films téléchargés', inline: false },
        { name: '/series', value: 'Liste toutes les séries téléchargées', inline: false },
        { name: '/delete <id>', value: 'Supprime un film et ses fichiers', inline: false },
        { name: '/deleteseries <id>', value: 'Supprime une série et ses fichiers', inline: false }
      )
      .setFooter({ text: 'Media Manager Bot v1.0' });

    interaction.reply({ embeds: [embed] });
  }
});

// Démarrage du bot
client.once('ready', async () => {
  console.log(`✅ Bot connecté : ${client.user.tag}`);
  await registerCommands(); // Enregistre les commandes au démarrage
});

client.login(process.env.DISCORD_TOKEN);

