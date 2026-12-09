import type { LanguageCode } from '../types';

export interface TranslationDict {
  appName: string;
  nav: {
    chat: string;
    extensions: string;
    settings: string;
  };
  sidebar: {
    newChat: string;
    searchPlaceholder: string;
    pinned: string;
    recent: string;
    emptyHistory: string;
    emptyHistoryHint: string;
    exportAll: string;
    importBackup: string;
    clearAll: string;
    clearConfirm: string;
    deleteChat: string;
    pinChat: string;
    unpinChat: string;
    renameChat: string;
    messagesCount: string;
  };
  header: {
    exportChat: string;
    autoReadOn: string;
    autoReadOff: string;
    themeToggle: string;
    openSidebar: string;
  };
  chat: {
    emptyTitle: string;
    emptySubtitle: string;
    starterPrompts: { title: string; prompt: string }[];
    inputPlaceholder: string;
    listeningPlaceholder: string;
    send: string;
    stop: string;
    listen: string;
    stopListening: string;
    speakMessage: string;
    stopSpeaking: string;
    copy: string;
    copied: string;
    regenerate: string;
    voiceCommandExecuted: string;
    handsFreeLabel: string;
    micUnsupported: string;
    slashHint: string;
    thinking: string;
    latencyUnit: string;
    charsUnit: string;
    errorPrefix: string;
  };
  providers: {
    label: string;
    cloud: string;
    cloudDesc: string;
    ollama: string;
    ollamaDesc: string;
    hermes: string;
    hermesDesc: string;
    external: string;
    externalDesc: string;
    baseUrl: string;
    model: string;
    apiKeyOptional: string;
    apiKeyHint: string;
    detectModels: string;
    testConnection: string;
    connectionOk: string;
    connectionFailed: string;
    useProxy: string;
    useProxyDesc: string;
    temperature: string;
    maxTokens: string;
    hermesMode: string;
    hermesModeOpenAI: string;
    hermesModeOllama: string;
    endpointName: string;
    ollamaCorsTip: string;
  };
  extensions: {
    title: string;
    subtitle: string;
    builtinTab: string;
    customTab: string;
    notesTab: string;
    templatesTab: string;
    enabled: string;
    disabled: string;
    trigger: string;
    createCustom: string;
    nameLabel: string;
    triggerLabel: string;
    descLabel: string;
    modeLabel: string;
    modePrompt: string;
    modeWebhook: string;
    promptPrefixLabel: string;
    webhookUrlLabel: string;
    saveExtension: string;
    delete: string;
    addNote: string;
    noteTitlePlaceholder: string;
    noteContentPlaceholder: string;
    addTemplate: string;
    templateNamePlaceholder: string;
    templateTriggerPlaceholder: string;
    templatePromptPlaceholder: string;
    builtin: {
      calculator: { name: string; desc: string; example: string };
      notes: { name: string; desc: string; example: string };
      web_reader: { name: string; desc: string; example: string };
      formatter: { name: string; desc: string; example: string };
      templates: { name: string; desc: string; example: string };
    };
  };
  settings: {
    title: string;
    subtitle: string;
    tabs: {
      connection: string;
      appearance: string;
      voice: string;
      persona: string;
      data: string;
    };
    appearance: {
      theme: string;
      light: string;
      dark: string;
      system: string;
      accent: string;
      density: string;
      compact: string;
      comfortable: string;
      spacious: string;
      fontScale: string;
      small: string;
      medium: string;
      large: string;
      showTimestamps: string;
      sendOnEnter: string;
    };
    voice: {
      autoRead: string;
      autoReadDesc: string;
      handsFree: string;
      handsFreeDesc: string;
      voiceSelect: string;
      defaultVoice: string;
      rate: string;
      pitch: string;
      testVoice: string;
      testVoiceSample: string;
      commandsTitle: string;
      commandsList: { phrase: string; action: string }[];
    };
    persona: {
      assistantName: string;
      systemPrompt: string;
      replyInUiLanguage: string;
      replyInUiLanguageDesc: string;
      language: string;
    };
    data: {
      storageTitle: string;
      storageDesc: string;
      conversationsCount: string;
      exportJsonAll: string;
      importJson: string;
      importSuccess: string;
      importError: string;
      resetDefaults: string;
    };
  };
  exportModal: {
    title: string;
    subtitle: string;
    markdown: string;
    markdownDesc: string;
    json: string;
    jsonDesc: string;
    text: string;
    textDesc: string;
    html: string;
    htmlDesc: string;
    download: string;
    close: string;
  };
}

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  es: 'Español',
  en: 'English',
  fr: 'Français',
  de: 'Deutsch',
  pt: 'Português',
};

export const SPEECH_LOCALES: Record<LanguageCode, string> = {
  es: 'es-ES',
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-PT',
};

export const TRANSLATIONS: Record<LanguageCode, TranslationDict> = {
  es: {
    appName: 'Vektor',
    nav: {
      chat: 'Conversación',
      extensions: 'Extensiones',
      settings: 'Ajustes',
    },
    sidebar: {
      newChat: 'Nueva conversación',
      searchPlaceholder: 'Buscar en el historial...',
      pinned: 'Fijadas',
      recent: 'Recientes',
      emptyHistory: 'Sin conversaciones guardadas',
      emptyHistoryHint: 'Tus chats se almacenan localmente en este navegador.',
      exportAll: 'Exportar todo',
      importBackup: 'Importar JSON',
      clearAll: 'Borrar historial',
      clearConfirm: '¿Eliminar todo el historial local?',
      deleteChat: 'Eliminar',
      pinChat: 'Fijar',
      unpinChat: 'Desfijar',
      renameChat: 'Renombrar',
      messagesCount: 'mensajes',
    },
    header: {
      exportChat: 'Exportar',
      autoReadOn: 'Lectura automática activada',
      autoReadOff: 'Lectura automática desactivada',
      themeToggle: 'Cambiar tema',
      openSidebar: 'Abrir barra lateral',
    },
    chat: {
      emptyTitle: 'Listo para ayudarte',
      emptySubtitle:
        'Conecta un modelo local en Ollama o Hermes, usa la API externa integrada, o escribe "/" para activar una extensión.',
      starterPrompts: [
        {
          title: 'Resumir una página web',
          prompt: '/fetch https://es.wikipedia.org/wiki/Inteligencia_artificial Resume los puntos clave en español.',
        },
        {
          title: 'Cálculo rápido',
          prompt: '/calc (1450 * 1.21) - 180',
        },
        {
          title: 'Arquitectura técnica',
          prompt: 'Diseña una arquitectura limpia para conectar un asistente local con Ollama y herramientas externas.',
        },
        {
          title: 'Guardar una nota',
          prompt: '/note Revisar endpoints de Hermes antes de desplegar',
        },
      ],
      inputPlaceholder: 'Escribe un mensaje o "/" para comandos y extensiones...',
      listeningPlaceholder: 'Escuchando comando o dictado por voz...',
      send: 'Enviar',
      stop: 'Detener',
      listen: 'Voz',
      stopListening: 'Detener voz',
      speakMessage: 'Leer en voz alta',
      stopSpeaking: 'Detener lectura',
      copy: 'Copiar',
      copied: 'Copiado',
      regenerate: 'Regenerar',
      voiceCommandExecuted: 'Comando de voz ejecutado',
      handsFreeLabel: 'Envío automático por voz',
      micUnsupported: 'El reconocimiento de voz requiere un navegador compatible (Chrome, Edge o Safari).',
      slashHint: 'Extensiones disponibles',
      thinking: 'Generando respuesta...',
      latencyUnit: 'ms',
      charsUnit: 'caracteres',
      errorPrefix: 'Error de conexión',
    },
    providers: {
      label: 'Motor de IA',
      cloud: 'API Externa (Integrada)',
      cloudDesc: 'Conexión directa mediante la API configurada en el servidor, lista sin instalación local.',
      ollama: 'Ollama (Local / Remoto)',
      ollamaDesc: 'Conecta con tu instancia local de Ollama (por defecto http://localhost:11434) o servidor remoto.',
      hermes: 'Hermes (Nous Research)',
      hermesDesc: 'Conecta con modelos Hermes mediante servidor compatible con OpenAI (vLLM, LM Studio, Nous API) u Ollama.',
      external: 'API Externa Personalizada',
      externalDesc: 'Cualquier endpoint compatible con el formato OpenAI (/v1/chat/completions) como OpenRouter, Groq o LM Studio.',
      baseUrl: 'URL base del endpoint',
      model: 'Nombre del modelo',
      apiKeyOptional: 'Token Bearer externo (opcional)',
      apiKeyHint: 'Solo necesario si tu servidor Ollama, Hermes o API externa requiere autenticación.',
      detectModels: 'Detectar modelos',
      testConnection: 'Probar conexión',
      connectionOk: 'Conexión verificada correctamente',
      connectionFailed: 'No se pudo conectar con el endpoint',
      useProxy: 'Enrutar mediante proxy del servidor',
      useProxyDesc: 'Útil para URLs públicas HTTPS con restricciones CORS. Desactivar para localhost.',
      temperature: 'Temperatura',
      maxTokens: 'Límite de tokens',
      hermesMode: 'Protocolo de Hermes',
      hermesModeOpenAI: 'API compatible OpenAI (/v1/chat/completions)',
      hermesModeOllama: 'Servidor Ollama local (/api/chat)',
      endpointName: 'Nombre del proveedor',
      ollamaCorsTip: 'Para usar Ollama local desde el navegador, asegúrate de iniciar Ollama con OLLAMA_ORIGINS="*" si ves errores CORS.',
    },
    extensions: {
      title: 'Sistema de Extensiones',
      subtitle: 'Activa herramientas integradas, consulta notas locales o crea extensiones personalizadas con comandos "/" o webhooks.',
      builtinTab: 'Integradas',
      customTab: 'Personalizadas',
      notesTab: 'Notas locales',
      templatesTab: 'Plantillas',
      enabled: 'Activa',
      disabled: 'Inactiva',
      trigger: 'Comando',
      createCustom: 'Nueva extensión personalizada',
      nameLabel: 'Nombre',
      triggerLabel: 'Comando disparador (ej. /traducir)',
      descLabel: 'Descripción',
      modeLabel: 'Tipo de ejecución',
      modePrompt: 'Plantilla de prompt para el asistente',
      modeWebhook: 'Webhook HTTP externo (POST)',
      promptPrefixLabel: 'Instrucción que precede al texto del usuario',
      webhookUrlLabel: 'URL del Webhook HTTPS',
      saveExtension: 'Guardar extensión',
      delete: 'Eliminar',
      addNote: 'Guardar nota',
      noteTitlePlaceholder: 'Título breve...',
      noteContentPlaceholder: 'Contenido de la nota...',
      addTemplate: 'Crear plantilla',
      templateNamePlaceholder: 'Nombre (ej. Revisión de código)',
      templateTriggerPlaceholder: '/review',
      templatePromptPlaceholder: 'Analiza el siguiente fragmento buscando errores y mejoras:\n{{input}}',
      builtin: {
        calculator: {
          name: 'Calculadora científica',
          desc: 'Evalúa expresiones matemáticas localmente al instante sin enviar cálculos simples al modelo.',
          example: '/calc sqrt(144) + 25 * 4',
        },
        notes: {
          name: 'Notas rápidas locales',
          desc: 'Guarda notas persistentes desde el chat o inyéctalas en el contexto usando @notas.',
          example: '/note Recordar reunión de arquitectura el jueves',
        },
        web_reader: {
          name: 'Lector web (URL)',
          desc: 'Extrae el texto legible de una URL pública para que el asistente lo resuma o analice.',
          example: '/fetch https://ejemplo.com/articulo',
        },
        formatter: {
          name: 'Formateador JSON',
          desc: 'Valida y formatea bloques JSON directamente en la conversación.',
          example: '/format {"estado":"ok","items":[1,2,3]}',
        },
        templates: {
          name: 'Plantillas de prompts',
          desc: 'Ejecuta tus propios comandos abreviados configurados en la pestaña Plantillas.',
          example: '/review mi función de autenticación',
        },
      },
    },
    settings: {
      title: 'Configuración y Personalización',
      subtitle: 'Adapta los proveedores de IA, la apariencia visual, el comportamiento de voz y tus datos locales.',
      tabs: {
        connection: 'Conexiones IA',
        appearance: 'Apariencia',
        voice: 'Voz y Lectura',
        persona: 'Asistente e Idioma',
        data: 'Historial y Datos',
      },
      appearance: {
        theme: 'Modo de color',
        light: 'Claro',
        dark: 'Oscuro',
        system: 'Sistema',
        accent: 'Color de acento',
        density: 'Densidad del chat',
        compact: 'Compacta',
        comfortable: 'Cómoda',
        spacious: 'Amplia',
        fontScale: 'Tamaño de tipografía',
        small: 'Pequeño',
        medium: 'Normal',
        large: 'Grande',
        showTimestamps: 'Mostrar hora y latencia en mensajes',
        sendOnEnter: 'Enviar mensaje al pulsar Enter',
      },
      voice: {
        autoRead: 'Leer respuestas automáticamente',
        autoReadDesc: 'Reproduce por voz cada respuesta completa del asistente.',
        handsFree: 'Modo manos libres (auto-envío)',
        handsFreeDesc: 'Envía automáticamente el dictado por voz al detectar una pausa.',
        voiceSelect: 'Voz de lectura (TTS)',
        defaultVoice: 'Voz predeterminada del sistema',
        rate: 'Velocidad de lectura',
        pitch: 'Tono de voz',
        testVoice: 'Probar voz',
        testVoiceSample: 'Hola, soy tu asistente virtual Vektor. La lectura por voz funciona correctamente.',
        commandsTitle: 'Comandos de voz disponibles',
        commandsList: [
          { phrase: 'Nuevo chat / Nueva conversación', action: 'Crea un chat nuevo limpio' },
          { phrase: 'Leer último mensaje', action: 'Lee en voz alta la última respuesta' },
          { phrase: 'Detener lectura', action: 'Silencia la reproducción de voz actual' },
          { phrase: 'Exportar chat', action: 'Abre el panel de exportación' },
          { phrase: 'Modo oscuro / Modo claro', action: 'Cambia el tema visual de la interfaz' },
          { phrase: 'Abrir extensiones', action: 'Navega al gestor de extensiones' },
        ],
      },
      persona: {
        assistantName: 'Nombre del asistente',
        systemPrompt: 'Instrucción del sistema (Personalidad)',
        replyInUiLanguage: 'Responder siempre en el idioma de la interfaz',
        replyInUiLanguageDesc: 'Añade una directriz automática para que el modelo responda en el idioma activo.',
        language: 'Idioma de la interfaz y reconocimiento de voz',
      },
      data: {
        storageTitle: 'Almacenamiento local del navegador',
        storageDesc: 'Todas las conversaciones, notas y preferencias se guardan exclusivamente en localStorage.',
        conversationsCount: 'Conversaciones almacenadas',
        exportJsonAll: 'Descargar copia completa (JSON)',
        importJson: 'Restaurar copia (JSON)',
        importSuccess: 'Historial importado correctamente.',
        importError: 'El archivo seleccionado no tiene un formato de copia válido.',
        resetDefaults: 'Restablecer configuración',
      },
    },
    exportModal: {
      title: 'Exportar conversación',
      subtitle: 'Descarga el historial completo de este chat en el formato que necesites.',
      markdown: 'Markdown (.md)',
      markdownDesc: 'Ideal para documentación, Obsidian o Notion con bloques de código intactos.',
      json: 'Datos estructurados (.json)',
      jsonDesc: 'Incluye marcas de tiempo, modelo utilizado e identificadores.',
      text: 'Texto plano (.txt)',
      textDesc: 'Transcripción limpia compatible con cualquier editor.',
      html: 'Documento web (.html)',
      htmlDesc: 'Versión formateada lista para abrir o imprimir en PDF.',
      download: 'Descargar',
      close: 'Cerrar',
    },
  },
  en: {
    appName: 'Vektor',
    nav: {
      chat: 'Conversation',
      extensions: 'Extensions',
      settings: 'Settings',
    },
    sidebar: {
      newChat: 'New conversation',
      searchPlaceholder: 'Search history...',
      pinned: 'Pinned',
      recent: 'Recent',
      emptyHistory: 'No saved conversations',
      emptyHistoryHint: 'Your chats are stored locally in this browser.',
      exportAll: 'Export all',
      importBackup: 'Import JSON',
      clearAll: 'Clear history',
      clearConfirm: 'Delete all local chat history?',
      deleteChat: 'Delete',
      pinChat: 'Pin',
      unpinChat: 'Unpin',
      renameChat: 'Rename',
      messagesCount: 'messages',
    },
    header: {
      exportChat: 'Export',
      autoReadOn: 'Auto-read enabled',
      autoReadOff: 'Auto-read disabled',
      themeToggle: 'Toggle theme',
      openSidebar: 'Open sidebar',
    },
    chat: {
      emptyTitle: 'Ready to assist',
      emptySubtitle:
        'Connect a local Ollama or Hermes model, use the built-in external API, or type "/" to trigger an extension.',
      starterPrompts: [
        {
          title: 'Summarize a web page',
          prompt: '/fetch https://en.wikipedia.org/wiki/Artificial_intelligence Summarize the key points.',
        },
        {
          title: 'Quick calculation',
          prompt: '/calc (1450 * 1.21) - 180',
        },
        {
          title: 'System architecture',
          prompt: 'Design a clean architecture for connecting a local assistant with Ollama and external tools.',
        },
        {
          title: 'Save a quick note',
          prompt: '/note Review Hermes endpoints before deployment',
        },
      ],
      inputPlaceholder: 'Write a message or "/" for commands and extensions...',
      listeningPlaceholder: 'Listening for voice command or dictation...',
      send: 'Send',
      stop: 'Stop',
      listen: 'Voice',
      stopListening: 'Stop voice',
      speakMessage: 'Read aloud',
      stopSpeaking: 'Stop reading',
      copy: 'Copy',
      copied: 'Copied',
      regenerate: 'Regenerate',
      voiceCommandExecuted: 'Voice command executed',
      handsFreeLabel: 'Auto-send voice input',
      micUnsupported: 'Voice recognition requires a supported browser (Chrome, Edge, or Safari).',
      slashHint: 'Available extensions',
      thinking: 'Generating response...',
      latencyUnit: 'ms',
      charsUnit: 'chars',
      errorPrefix: 'Connection error',
    },
    providers: {
      label: 'AI Engine',
      cloud: 'External API (Built-in)',
      cloudDesc: 'Direct server-managed API connection, ready out of the box with no local setup.',
      ollama: 'Ollama (Local / Remote)',
      ollamaDesc: 'Connect to your local Ollama instance (default http://localhost:11434) or a remote server.',
      hermes: 'Hermes (Nous Research)',
      hermesDesc: 'Connect to Hermes models via an OpenAI-compatible server (vLLM, LM Studio, Nous API) or Ollama.',
      external: 'Custom External API',
      externalDesc: 'Any OpenAI-compatible /v1/chat/completions endpoint such as OpenRouter, Groq, or LM Studio.',
      baseUrl: 'Endpoint base URL',
      model: 'Model name',
      apiKeyOptional: 'External Bearer Token (optional)',
      apiKeyHint: 'Only needed if your Ollama, Hermes, or external API endpoint requires authentication.',
      detectModels: 'Detect models',
      testConnection: 'Test connection',
      connectionOk: 'Connection verified successfully',
      connectionFailed: 'Could not reach endpoint',
      useProxy: 'Route via server proxy',
      useProxyDesc: 'Useful for public HTTPS URLs with CORS restrictions. Disable for localhost.',
      temperature: 'Temperature',
      maxTokens: 'Max tokens',
      hermesMode: 'Hermes protocol',
      hermesModeOpenAI: 'OpenAI-compatible API (/v1/chat/completions)',
      hermesModeOllama: 'Local Ollama server (/api/chat)',
      endpointName: 'Provider label',
      ollamaCorsTip: 'To reach local Ollama directly from the browser, start Ollama with OLLAMA_ORIGINS="*" if CORS blocks requests.',
    },
    extensions: {
      title: 'Extension System',
      subtitle: 'Enable built-in tools, manage local notes, or create custom "/" slash commands and webhooks.',
      builtinTab: 'Built-in',
      customTab: 'Custom',
      notesTab: 'Local Notes',
      templatesTab: 'Templates',
      enabled: 'Enabled',
      disabled: 'Disabled',
      trigger: 'Command',
      createCustom: 'New custom extension',
      nameLabel: 'Name',
      triggerLabel: 'Trigger command (e.g. /translate)',
      descLabel: 'Description',
      modeLabel: 'Execution mode',
      modePrompt: 'Assistant prompt template',
      modeWebhook: 'External HTTP Webhook (POST)',
      promptPrefixLabel: 'Instruction prepended to user input',
      webhookUrlLabel: 'HTTPS Webhook URL',
      saveExtension: 'Save extension',
      delete: 'Delete',
      addNote: 'Save note',
      noteTitlePlaceholder: 'Short title...',
      noteContentPlaceholder: 'Note content...',
      addTemplate: 'Create template',
      templateNamePlaceholder: 'Name (e.g. Code Review)',
      templateTriggerPlaceholder: '/review',
      templatePromptPlaceholder: 'Analyze the following snippet for bugs and improvements:\n{{input}}',
      builtin: {
        calculator: {
          name: 'Scientific Calculator',
          desc: 'Evaluates math expressions locally in-browser without waiting on a model call.',
          example: '/calc sqrt(144) + 25 * 4',
        },
        notes: {
          name: 'Local Quick Notes',
          desc: 'Save persistent notes from chat or inject saved notes into context using @notes.',
          example: '/note Remember architecture review on Thursday',
        },
        web_reader: {
          name: 'Web Reader (URL)',
          desc: 'Fetches readable text from a public URL so the assistant can summarize or analyze it.',
          example: '/fetch https://example.com/article',
        },
        formatter: {
          name: 'JSON Formatter',
          desc: 'Validates and pretty-prints JSON payloads directly inside the chat.',
          example: '/format {"status":"ok","items":[1,2,3]}',
        },
        templates: {
          name: 'Prompt Templates',
          desc: 'Run reusable slash commands configured in the Templates tab.',
          example: '/review my authentication helper',
        },
      },
    },
    settings: {
      title: 'Settings & Customization',
      subtitle: 'Configure AI connections, visual appearance, voice behavior, and local storage.',
      tabs: {
        connection: 'AI Connections',
        appearance: 'Appearance',
        voice: 'Voice & Speech',
        persona: 'Assistant & Language',
        data: 'History & Data',
      },
      appearance: {
        theme: 'Color mode',
        light: 'Light',
        dark: 'Dark',
        system: 'System',
        accent: 'Accent color',
        density: 'Chat density',
        compact: 'Compact',
        comfortable: 'Comfortable',
        spacious: 'Spacious',
        fontScale: 'Typography size',
        small: 'Small',
        medium: 'Medium',
        large: 'Large',
        showTimestamps: 'Show timestamps and latency on messages',
        sendOnEnter: 'Send message on Enter key',
      },
      voice: {
        autoRead: 'Auto-read assistant responses',
        autoReadDesc: 'Automatically speaks each completed response aloud.',
        handsFree: 'Hands-free auto-send',
        handsFreeDesc: 'Automatically sends dictated voice input when you pause.',
        voiceSelect: 'Speech synthesis voice (TTS)',
        defaultVoice: 'System default voice',
        rate: 'Speaking rate',
        pitch: 'Voice pitch',
        testVoice: 'Test voice',
        testVoiceSample: 'Hello, I am Vektor, your virtual assistant. Speech synthesis is working properly.',
        commandsTitle: 'Supported voice commands',
        commandsList: [
          { phrase: 'New chat / New conversation', action: 'Starts a fresh conversation' },
          { phrase: 'Read last message', action: 'Reads the latest assistant reply aloud' },
          { phrase: 'Stop reading', action: 'Stops current speech playback' },
          { phrase: 'Export chat', action: 'Opens the chat export dialog' },
          { phrase: 'Dark mode / Light mode', action: 'Switches the interface color theme' },
          { phrase: 'Open extensions', action: 'Navigates to the extensions manager' },
        ],
      },
      persona: {
        assistantName: 'Assistant name',
        systemPrompt: 'System instruction (Persona)',
        replyInUiLanguage: 'Always reply in UI language',
        replyInUiLanguageDesc: 'Instructs the connected model to respond in the currently selected interface language.',
        language: 'Interface & voice recognition language',
      },
      data: {
        storageTitle: 'Browser Local Storage',
        storageDesc: 'All conversations, notes, and preferences are stored strictly in localStorage.',
        conversationsCount: 'Stored conversations',
        exportJsonAll: 'Download full backup (JSON)',
        importJson: 'Restore backup (JSON)',
        importSuccess: 'History imported successfully.',
        importError: 'Selected file is not a valid backup format.',
        resetDefaults: 'Reset default settings',
      },
    },
    exportModal: {
      title: 'Export conversation',
      subtitle: 'Download the full transcript of this chat in your preferred format.',
      markdown: 'Markdown (.md)',
      markdownDesc: 'Ideal for docs, Obsidian, or Notion with code blocks preserved.',
      json: 'Structured JSON (.json)',
      jsonDesc: 'Includes timestamps, model metadata, and message IDs.',
      text: 'Plain Text (.txt)',
      textDesc: 'Clean readable transcript compatible with any editor.',
      html: 'Web Document (.html)',
      htmlDesc: 'Formatted standalone page ready to open or print to PDF.',
      download: 'Download',
      close: 'Close',
    },
  },
  fr: {
    appName: 'Vektor',
    nav: {
      chat: 'Conversation',
      extensions: 'Extensions',
      settings: 'Paramètres',
    },
    sidebar: {
      newChat: 'Nouvelle conversation',
      searchPlaceholder: 'Rechercher dans l’historique...',
      pinned: 'Épinglées',
      recent: 'Récentes',
      emptyHistory: 'Aucune conversation enregistrée',
      emptyHistoryHint: 'Vos discussions sont stockées localement dans ce navigateur.',
      exportAll: 'Tout exporter',
      importBackup: 'Importer JSON',
      clearAll: 'Effacer l’historique',
      clearConfirm: 'Supprimer tout l’historique local ?',
      deleteChat: 'Supprimer',
      pinChat: 'Épingler',
      unpinChat: 'Désépingler',
      renameChat: 'Renommer',
      messagesCount: 'messages',
    },
    header: {
      exportChat: 'Exporter',
      autoReadOn: 'Lecture auto activée',
      autoReadOff: 'Lecture auto désactivée',
      themeToggle: 'Changer de thème',
      openSidebar: 'Ouvrir le panneau',
    },
    chat: {
      emptyTitle: 'Prêt à vous aider',
      emptySubtitle:
        'Connectez un modèle local Ollama ou Hermes, utilisez l’API externe intégrée, ou tapez "/" pour lancer une extension.',
      starterPrompts: [
        {
          title: 'Résumer une page web',
          prompt: '/fetch https://fr.wikipedia.org/wiki/Intelligence_artificielle Résume les points clés.',
        },
        {
          title: 'Calcul rapide',
          prompt: '/calc (1450 * 1.21) - 180',
        },
        {
          title: 'Architecture technique',
          prompt: 'Conçois une architecture claire pour connecter un assistant local avec Ollama et des outils externes.',
        },
        {
          title: 'Enregistrer une note',
          prompt: '/note Vérifier les points de terminaison Hermes avant le déploiement',
        },
      ],
      inputPlaceholder: 'Écrivez un message ou "/" pour les extensions...',
      listeningPlaceholder: 'Écoute vocale en cours...',
      send: 'Envoyer',
      stop: 'Arrêter',
      listen: 'Voix',
      stopListening: 'Arrêter la voix',
      speakMessage: 'Lire à haute voix',
      stopSpeaking: 'Arrêter la lecture',
      copy: 'Copier',
      copied: 'Copié',
      regenerate: 'Régénérer',
      voiceCommandExecuted: 'Commande vocale exécutée',
      handsFreeLabel: 'Envoi vocal automatique',
      micUnsupported: 'La reconnaissance vocale nécessite un navigateur compatible (Chrome, Edge ou Safari).',
      slashHint: 'Extensions disponibles',
      thinking: 'Génération en cours...',
      latencyUnit: 'ms',
      charsUnit: 'caractères',
      errorPrefix: 'Erreur de connexion',
    },
    providers: {
      label: 'Moteur IA',
      cloud: 'API Externe (Intégrée)',
      cloudDesc: 'Connexion directe via l’API configurée côté serveur, prête immédiatement.',
      ollama: 'Ollama (Local / Distant)',
      ollamaDesc: 'Connectez votre instance Ollama locale (http://localhost:11434) ou distante.',
      hermes: 'Hermes (Nous Research)',
      hermesDesc: 'Connectez les modèles Hermes via une API compatible OpenAI ou Ollama.',
      external: 'API Externe Personnalisée',
      externalDesc: 'Tout point de terminaison compatible OpenAI (/v1/chat/completions).',
      baseUrl: 'URL de base',
      model: 'Nom du modèle',
      apiKeyOptional: 'Jeton Bearer externe (optionnel)',
      apiKeyHint: 'Uniquement requis si votre serveur externe exige une authentification.',
      detectModels: 'Détecter les modèles',
      testConnection: 'Tester la connexion',
      connectionOk: 'Connexion vérifiée avec succès',
      connectionFailed: 'Impossible de joindre le serveur',
      useProxy: 'Passer par le proxy serveur',
      useProxyDesc: 'Utile pour les URL HTTPS publiques avec restrictions CORS.',
      temperature: 'Température',
      maxTokens: 'Jetons max',
      hermesMode: 'Protocole Hermes',
      hermesModeOpenAI: 'API compatible OpenAI (/v1/chat/completions)',
      hermesModeOllama: 'Serveur Ollama local (/api/chat)',
      endpointName: 'Nom du fournisseur',
      ollamaCorsTip: 'Pour Ollama local depuis le navigateur, lancez Ollama avec OLLAMA_ORIGINS="*" si CORS bloque.',
    },
    extensions: {
      title: 'Système d’Extensions',
      subtitle: 'Activez des outils intégrés, gérez vos notes locales ou créez vos propres commandes "/".',
      builtinTab: 'Intégrées',
      customTab: 'Personnalisées',
      notesTab: 'Notes locales',
      templatesTab: 'Modèles',
      enabled: 'Activée',
      disabled: 'Désactivée',
      trigger: 'Commande',
      createCustom: 'Nouvelle extension personnalisée',
      nameLabel: 'Nom',
      triggerLabel: 'Commande déclencheur (ex. /traduire)',
      descLabel: 'Description',
      modeLabel: 'Mode d’exécution',
      modePrompt: 'Modèle de prompt',
      modeWebhook: 'Webhook HTTP externe (POST)',
      promptPrefixLabel: 'Instruction précédant le texte',
      webhookUrlLabel: 'URL du Webhook HTTPS',
      saveExtension: 'Enregistrer',
      delete: 'Supprimer',
      addNote: 'Enregistrer la note',
      noteTitlePlaceholder: 'Titre court...',
      noteContentPlaceholder: 'Contenu de la note...',
      addTemplate: 'Créer un modèle',
      templateNamePlaceholder: 'Nom (ex. Revue de code)',
      templateTriggerPlaceholder: '/review',
      templatePromptPlaceholder: 'Analyse ce code pour trouver des améliorations :\n{{input}}',
      builtin: {
        calculator: {
          name: 'Calculatrice scientifique',
          desc: 'Évalue les expressions mathématiques localement sans appel modèle.',
          example: '/calc sqrt(144) + 25 * 4',
        },
        notes: {
          name: 'Notes rapides locales',
          desc: 'Enregistrez des notes persistantes ou injectez-les via @notes.',
          example: '/note Revoir la documentation jeudi',
        },
        web_reader: {
          name: 'Lecteur Web (URL)',
          desc: 'Extrait le texte lisible d’une URL publique pour l’analyser.',
          example: '/fetch https://exemple.com/article',
        },
        formatter: {
          name: 'Formateur JSON',
          desc: 'Valide et met en forme des objets JSON dans le chat.',
          example: '/format {"ok":true,"items":[1,2]}',
        },
        templates: {
          name: 'Modèles de prompts',
          desc: 'Exécutez vos raccourcis configurés dans l’onglet Modèles.',
          example: '/review ma fonction',
        },
      },
    },
    settings: {
      title: 'Paramètres et Personnalisation',
      subtitle: 'Configurez vos moteurs IA, l’apparence, la synthèse vocale et vos données locales.',
      tabs: {
        connection: 'Connexions IA',
        appearance: 'Apparence',
        voice: 'Voix et Lecture',
        persona: 'Assistant et Langue',
        data: 'Historique et Données',
      },
      appearance: {
        theme: 'Mode couleur',
        light: 'Clair',
        dark: 'Sombre',
        system: 'Système',
        accent: 'Couleur d’accent',
        density: 'Densité du chat',
        compact: 'Compacte',
        comfortable: 'Confortable',
        spacious: 'Spacieuse',
        fontScale: 'Taille du texte',
        small: 'Petit',
        medium: 'Moyen',
        large: 'Grand',
        showTimestamps: 'Afficher l’heure et la latence',
        sendOnEnter: 'Envoyer avec la touche Entrée',
      },
      voice: {
        autoRead: 'Lecture vocale automatique',
        autoReadDesc: 'Lit automatiquement chaque réponse complète à haute voix.',
        handsFree: 'Envoi mains libres',
        handsFreeDesc: 'Envoie automatiquement la dictée après une pause.',
        voiceSelect: 'Voix de synthèse (TTS)',
        defaultVoice: 'Voix par défaut du système',
        rate: 'Vitesse de lecture',
        pitch: 'Hauteur de voix',
        testVoice: 'Tester la voix',
        testVoiceSample: 'Bonjour, je suis Vektor, votre assistant virtuel.',
        commandsTitle: 'Commandes vocales prises en charge',
        commandsList: [
          { phrase: 'Nouveau chat / Nouvelle conversation', action: 'Crée une nouvelle conversation' },
          { phrase: 'Lire le dernier message', action: 'Lit la dernière réponse' },
          { phrase: 'Arrêter la lecture', action: 'Coupe la synthèse vocale' },
          { phrase: 'Exporter le chat', action: 'Ouvre l’exportation' },
          { phrase: 'Mode sombre / Mode clair', action: 'Change le thème visuel' },
          { phrase: 'Ouvrir extensions', action: 'Ouvre le panneau des extensions' },
        ],
      },
      persona: {
        assistantName: 'Nom de l’assistant',
        systemPrompt: 'Instruction système',
        replyInUiLanguage: 'Toujours répondre dans la langue de l’interface',
        replyInUiLanguageDesc: 'Demande au modèle de répondre dans la langue active.',
        language: 'Langue de l’interface et de la voix',
      },
      data: {
        storageTitle: 'Stockage local du navigateur',
        storageDesc: 'Vos discussions et préférences restent uniquement dans localStorage.',
        conversationsCount: 'Conversations enregistrées',
        exportJsonAll: 'Télécharger sauvegarde (JSON)',
        importJson: 'Restaurer sauvegarde (JSON)',
        importSuccess: 'Historique importé avec succès.',
        importError: 'Format de fichier invalide.',
        resetDefaults: 'Réinitialiser les paramètres',
      },
    },
    exportModal: {
      title: 'Exporter la conversation',
      subtitle: 'Téléchargez cette discussion dans le format de votre choix.',
      markdown: 'Markdown (.md)',
      markdownDesc: 'Idéal pour la documentation avec blocs de code.',
      json: 'JSON structuré (.json)',
      jsonDesc: 'Inclut les horodatages et métadonnées du modèle.',
      text: 'Texte brut (.txt)',
      textDesc: 'Transcription simple compatible partout.',
      html: 'Document Web (.html)',
      htmlDesc: 'Page prête à imprimer en PDF.',
      download: 'Télécharger',
      close: 'Fermer',
    },
  },
  de: {
    appName: 'Vektor',
    nav: {
      chat: 'Unterhaltung',
      extensions: 'Erweiterungen',
      settings: 'Einstellungen',
    },
    sidebar: {
      newChat: 'Neues Gespräch',
      searchPlaceholder: 'Verlauf durchsuchen...',
      pinned: 'Angeheftet',
      recent: 'Zuletzt',
      emptyHistory: 'Keine gespeicherten Gespräche',
      emptyHistoryHint: 'Ihre Chats werden lokal in diesem Browser gespeichert.',
      exportAll: 'Alle exportieren',
      importBackup: 'JSON importieren',
      clearAll: 'Verlauf löschen',
      clearConfirm: 'Gesamten lokalen Verlauf löschen?',
      deleteChat: 'Löschen',
      pinChat: 'Anheften',
      unpinChat: 'Lösen',
      renameChat: 'Umbenennen',
      messagesCount: 'Nachrichten',
    },
    header: {
      exportChat: 'Exportieren',
      autoReadOn: 'Vorlesen aktiviert',
      autoReadOff: 'Vorlesen deaktiviert',
      themeToggle: 'Design wechseln',
      openSidebar: 'Seitenleiste öffnen',
    },
    chat: {
      emptyTitle: 'Bereit zur Unterstützung',
      emptySubtitle:
        'Verbinden Sie ein lokales Ollama- oder Hermes-Modell, nutzen Sie die integrierte API oder geben Sie "/" ein.',
      starterPrompts: [
        {
          title: 'Webseite zusammenfassen',
          prompt: '/fetch https://de.wikipedia.org/wiki/K%C3%BCnstliche_Intelligenz Fasse die wichtigsten Punkte zusammen.',
        },
        {
          title: 'Schnelle Berechnung',
          prompt: '/calc (1450 * 1.21) - 180',
        },
        {
          title: 'Systemarchitektur',
          prompt: 'Entwirf eine klare Architektur für die Verbindung eines lokalen Assistenten mit Ollama.',
        },
        {
          title: 'Notiz speichern',
          prompt: '/note Hermes-Endpunkte vor dem Deployment prüfen',
        },
      ],
      inputPlaceholder: 'Nachricht schreiben oder "/" für Erweiterungen...',
      listeningPlaceholder: 'Höre auf Sprachbefehl oder Diktat...',
      send: 'Senden',
      stop: 'Stopp',
      listen: 'Sprache',
      stopListening: 'Stopp',
      speakMessage: 'Vorlesen',
      stopSpeaking: 'Vorlesen stoppen',
      copy: 'Kopieren',
      copied: 'Kopiert',
      regenerate: 'Neu generieren',
      voiceCommandExecuted: 'Sprachbefehl ausgeführt',
      handsFreeLabel: 'Automatisch senden',
      micUnsupported: 'Spracherkennung erfordert Chrome, Edge oder Safari.',
      slashHint: 'Verfügbare Erweiterungen',
      thinking: 'Antwort wird erstellt...',
      latencyUnit: 'ms',
      charsUnit: 'Zeichen',
      errorPrefix: 'Verbindungsfehler',
    },
    providers: {
      label: 'KI-Engine',
      cloud: 'Externe API (Integriert)',
      cloudDesc: 'Direkte Server-API-Verbindung, sofort einsatzbereit.',
      ollama: 'Ollama (Lokal / Remote)',
      ollamaDesc: 'Verbindung zu Ihrer lokalen Ollama-Instanz (http://localhost:11434).',
      hermes: 'Hermes (Nous Research)',
      hermesDesc: 'Verbindung zu Hermes-Modellen über OpenAI-kompatible API oder Ollama.',
      external: 'Benutzerdefinierte API',
      externalDesc: 'Jeder OpenAI-kompatible /v1/chat/completions Endpunkt.',
      baseUrl: 'Basis-URL',
      model: 'Modellname',
      apiKeyOptional: 'Externes Bearer-Token (optional)',
      apiKeyHint: 'Nur erforderlich, wenn Ihr externer Endpunkt Authentifizierung verlangt.',
      detectModels: 'Modelle erkennen',
      testConnection: 'Verbindung testen',
      connectionOk: 'Verbindung erfolgreich überprüft',
      connectionFailed: 'Endpunkt nicht erreichbar',
      useProxy: 'Über Server-Proxy leiten',
      useProxyDesc: 'Hilfreich bei öffentlichen HTTPS-URLs mit CORS.',
      temperature: 'Temperatur',
      maxTokens: 'Max. Tokens',
      hermesMode: 'Hermes-Protokoll',
      hermesModeOpenAI: 'OpenAI-kompatible API (/v1/chat/completions)',
      hermesModeOllama: 'Lokaler Ollama-Server (/api/chat)',
      endpointName: 'Anbietername',
      ollamaCorsTip: 'Für lokales Ollama im Browser starten Sie Ollama mit OLLAMA_ORIGINS="*".',
    },
    extensions: {
      title: 'Erweiterungssystem',
      subtitle: 'Aktivieren Sie integrierte Werkzeuge oder erstellen Sie eigene "/"-Befehle und Webhooks.',
      builtinTab: 'Integriert',
      customTab: 'Benutzerdefiniert',
      notesTab: 'Lokale Notizen',
      templatesTab: 'Vorlagen',
      enabled: 'Aktiv',
      disabled: 'Inaktiv',
      trigger: 'Befehl',
      createCustom: 'Neue Erweiterung',
      nameLabel: 'Name',
      triggerLabel: 'Auslösebefehl (z. B. /translate)',
      descLabel: 'Beschreibung',
      modeLabel: 'Ausführungsmodus',
      modePrompt: 'Prompt-Vorlage',
      modeWebhook: 'Externer HTTP-Webhook (POST)',
      promptPrefixLabel: 'Anweisung vor der Benutzereingabe',
      webhookUrlLabel: 'HTTPS-Webhook-URL',
      saveExtension: 'Speichern',
      delete: 'Löschen',
      addNote: 'Notiz speichern',
      noteTitlePlaceholder: 'Kurztitel...',
      noteContentPlaceholder: 'Notizinhalt...',
      addTemplate: 'Vorlage erstellen',
      templateNamePlaceholder: 'Name (z. B. Code-Review)',
      templateTriggerPlaceholder: '/review',
      templatePromptPlaceholder: 'Prüfe folgenden Code auf Fehler:\n{{input}}',
      builtin: {
        calculator: {
          name: 'Wissenschaftlicher Rechner',
          desc: 'Berechnet mathematische Ausdrücke sofort lokal im Browser.',
          example: '/calc sqrt(144) + 25 * 4',
        },
        notes: {
          name: 'Lokale Notizen',
          desc: 'Notizen speichern oder mit @notes in den Chat einfügen.',
          example: '/note Architektur-Meeting am Donnerstag',
        },
        web_reader: {
          name: 'Web-Reader (URL)',
          desc: 'Lädt lesbaren Text einer öffentlichen URL zur Zusammenfassung.',
          example: '/fetch https://example.com',
        },
        formatter: {
          name: 'JSON-Formatierer',
          desc: 'Validiert und formatiert JSON-Daten direkt im Chat.',
          example: '/format {"status":"ok"}',
        },
        templates: {
          name: 'Prompt-Vorlagen',
          desc: 'Eigene Slash-Befehle aus dem Tab Vorlagen ausführen.',
          example: '/review meine Funktion',
        },
      },
    },
    settings: {
      title: 'Einstellungen & Anpassung',
      subtitle: 'KI-Verbindungen, Darstellung, Sprachsteuerung und lokale Daten verwalten.',
      tabs: {
        connection: 'KI-Verbindungen',
        appearance: 'Darstellung',
        voice: 'Sprache & Vorlesen',
        persona: 'Assistent & Sprache',
        data: 'Verlauf & Daten',
      },
      appearance: {
        theme: 'Farbmodus',
        light: 'Hell',
        dark: 'Dunkel',
        system: 'System',
        accent: 'Akzentfarbe',
        density: 'Chat-Dichte',
        compact: 'Kompakt',
        comfortable: 'Komfortabel',
        spacious: 'Großzügig',
        fontScale: 'Schriftgröße',
        small: 'Klein',
        medium: 'Mittel',
        large: 'Groß',
        showTimestamps: 'Zeitstempel und Latenz anzeigen',
        sendOnEnter: 'Mit Eingabetaste senden',
      },
      voice: {
        autoRead: 'Antworten automatisch vorlesen',
        autoReadDesc: 'Liest jede fertige Antwort automatisch vor.',
        handsFree: 'Freisprech-Automatik',
        handsFreeDesc: 'Sendet Spracheingaben nach einer Pause automatisch.',
        voiceSelect: 'Vorlesestimme (TTS)',
        defaultVoice: 'Systemstandard',
        rate: 'Sprechtempo',
        pitch: 'Tonhöhe',
        testVoice: 'Stimme testen',
        testVoiceSample: 'Hallo, ich bin Vektor, Ihr virtueller Assistent.',
        commandsTitle: 'Unterstützte Sprachbefehle',
        commandsList: [
          { phrase: 'Neuer Chat / Neues Gespräch', action: 'Startet ein neues Gespräch' },
          { phrase: 'Letzte Nachricht vorlesen', action: 'Liest die letzte Antwort vor' },
          { phrase: 'Vorlesen stoppen', action: 'Beendet die Sprachausgabe' },
          { phrase: 'Chat exportieren', action: 'Öffnet den Exportdialog' },
          { phrase: 'Dunkelmodus / Hellmodus', action: 'Wechselt das Farbschema' },
          { phrase: 'Erweiterungen öffnen', action: 'Öffnet die Erweiterungen' },
        ],
      },
      persona: {
        assistantName: 'Name des Assistenten',
        systemPrompt: 'Systemanweisung',
        replyInUiLanguage: 'Immer in der UI-Sprache antworten',
        replyInUiLanguageDesc: 'Weist das Modell an, in der gewählten Sprache zu antworten.',
        language: 'Sprache der Oberfläche & Spracherkennung',
      },
      data: {
        storageTitle: 'Lokaler Browserspeicher',
        storageDesc: 'Alle Chats und Einstellungen bleiben ausschließlich in localStorage.',
        conversationsCount: 'Gespeicherte Gespräche',
        exportJsonAll: 'Vollständiges Backup (JSON)',
        importJson: 'Backup wiederherstellen (JSON)',
        importSuccess: 'Verlauf erfolgreich importiert.',
        importError: 'Ungültiges Backup-Dateiformat.',
        resetDefaults: 'Standardeinstellungen wiederherstellen',
      },
    },
    exportModal: {
      title: 'Gespräch exportieren',
      subtitle: 'Laden Sie den Chat-Verlauf im gewünschten Format herunter.',
      markdown: 'Markdown (.md)',
      markdownDesc: 'Ideal für Notizen und Dokumentation.',
      json: 'Strukturiertes JSON (.json)',
      jsonDesc: 'Enthält Zeitstempel und Modell-Metadaten.',
      text: 'Klartext (.txt)',
      textDesc: 'Lesbares Transkript für jeden Editor.',
      html: 'Webdokument (.html)',
      htmlDesc: 'Formatierte Seite zum Drucken als PDF.',
      download: 'Herunterladen',
      close: 'Schließen',
    },
  },
  pt: {
    appName: 'Vektor',
    nav: {
      chat: 'Conversa',
      extensions: 'Extensões',
      settings: 'Configurações',
    },
    sidebar: {
      newChat: 'Nova conversa',
      searchPlaceholder: 'Pesquisar histórico...',
      pinned: 'Fixadas',
      recent: 'Recentes',
      emptyHistory: 'Nenhuma conversa salva',
      emptyHistoryHint: 'Seus chats são armazenados localmente neste navegador.',
      exportAll: 'Exportar tudo',
      importBackup: 'Importar JSON',
      clearAll: 'Limpar histórico',
      clearConfirm: 'Apagar todo o histórico local?',
      deleteChat: 'Excluir',
      pinChat: 'Fixar',
      unpinChat: 'Desafixar',
      renameChat: 'Renomear',
      messagesCount: 'mensagens',
    },
    header: {
      exportChat: 'Exportar',
      autoReadOn: 'Leitura automática ativada',
      autoReadOff: 'Leitura automática desativada',
      themeToggle: 'Alternar tema',
      openSidebar: 'Abrir barra lateral',
    },
    chat: {
      emptyTitle: 'Pronto para ajudar',
      emptySubtitle:
        'Conecte um modelo local Ollama ou Hermes, use a API externa integrada ou digite "/" para ativar uma extensão.',
      starterPrompts: [
        {
          title: 'Resumir uma página web',
          prompt: '/fetch https://pt.wikipedia.org/wiki/Intelig%C3%AAncia_artificial Resuma os pontos principais.',
        },
        {
          title: 'Cálculo rápido',
          prompt: '/calc (1450 * 1.21) - 180',
        },
        {
          title: 'Arquitetura técnica',
          prompt: 'Projete uma arquitetura limpa para conectar um assistente local com Ollama e ferramentas externas.',
        },
        {
          title: 'Salvar uma nota',
          prompt: '/note Revisar endpoints do Hermes antes do deploy',
        },
      ],
      inputPlaceholder: 'Escreva uma mensagem ou "/" para extensões...',
      listeningPlaceholder: 'Ouvindo comando de voz ou ditado...',
      send: 'Enviar',
      stop: 'Parar',
      listen: 'Voz',
      stopListening: 'Parar voz',
      speakMessage: 'Ler em voz alta',
      stopSpeaking: 'Parar leitura',
      copy: 'Copiar',
      copied: 'Copiado',
      regenerate: 'Regenerar',
      voiceCommandExecuted: 'Comando de voz executado',
      handsFreeLabel: 'Envio automático por voz',
      micUnsupported: 'O reconhecimento de voz requer Chrome, Edge ou Safari.',
      slashHint: 'Extensões disponíveis',
      thinking: 'Gerando resposta...',
      latencyUnit: 'ms',
      charsUnit: 'caracteres',
      errorPrefix: 'Erro de conexão',
    },
    providers: {
      label: 'Motor de IA',
      cloud: 'API Externa (Integrada)',
      cloudDesc: 'Conexão direta configurada no servidor, pronta para usar.',
      ollama: 'Ollama (Local / Remoto)',
      ollamaDesc: 'Conecte à sua instância local do Ollama (http://localhost:11434) ou servidor remoto.',
      hermes: 'Hermes (Nous Research)',
      hermesDesc: 'Conecte modelos Hermes via API compatível com OpenAI ou Ollama.',
      external: 'API Externa Personalizada',
      externalDesc: 'Qualquer endpoint compatível com OpenAI (/v1/chat/completions).',
      baseUrl: 'URL base do endpoint',
      model: 'Nome do modelo',
      apiKeyOptional: 'Token Bearer externo (opcional)',
      apiKeyHint: 'Necessário apenas se o seu servidor externo exigir autenticação.',
      detectModels: 'Detectar modelos',
      testConnection: 'Testar conexão',
      connectionOk: 'Conexão verificada com sucesso',
      connectionFailed: 'Não foi possível conectar',
      useProxy: 'Usar proxy do servidor',
      useProxyDesc: 'Útil para URLs HTTPS públicas com restrições CORS.',
      temperature: 'Temperatura',
      maxTokens: 'Máx. tokens',
      hermesMode: 'Protocolo Hermes',
      hermesModeOpenAI: 'API compatível OpenAI (/v1/chat/completions)',
      hermesModeOllama: 'Servidor Ollama local (/api/chat)',
      endpointName: 'Nome do provedor',
      ollamaCorsTip: 'Para usar Ollama local no navegador, inicie com OLLAMA_ORIGINS="*" se houver bloqueio CORS.',
    },
    extensions: {
      title: 'Sistema de Extensões',
      subtitle: 'Ative ferramentas integradas, gerencie notas locais ou crie comandos "/" e webhooks personalizados.',
      builtinTab: 'Integradas',
      customTab: 'Personalizadas',
      notesTab: 'Notas locais',
      templatesTab: 'Modelos',
      enabled: 'Ativa',
      disabled: 'Inativa',
      trigger: 'Comando',
      createCustom: 'Nova extensão personalizada',
      nameLabel: 'Nome',
      triggerLabel: 'Comando gatilho (ex. /traduzir)',
      descLabel: 'Descrição',
      modeLabel: 'Tipo de execução',
      modePrompt: 'Modelo de prompt',
      modeWebhook: 'Webhook HTTP externo (POST)',
      promptPrefixLabel: 'Instrução antes do texto do usuário',
      webhookUrlLabel: 'URL do Webhook HTTPS',
      saveExtension: 'Salvar extensão',
      delete: 'Excluir',
      addNote: 'Salvar nota',
      noteTitlePlaceholder: 'Título curto...',
      noteContentPlaceholder: 'Conteúdo da nota...',
      addTemplate: 'Criar modelo',
      templateNamePlaceholder: 'Nome (ex. Revisão de código)',
      templateTriggerPlaceholder: '/review',
      templatePromptPlaceholder: 'Analise este código buscando erros e melhorias:\n{{input}}',
      builtin: {
        calculator: {
          name: 'Calculadora científica',
          desc: 'Avalia expressões matemáticas localmente sem enviar ao modelo.',
          example: '/calc sqrt(144) + 25 * 4',
        },
        notes: {
          name: 'Notas rápidas locais',
          desc: 'Salve notas persistentes ou injete no chat usando @notes.',
          example: '/note Lembrar revisão na quinta-feira',
        },
        web_reader: {
          name: 'Leitor Web (URL)',
          desc: 'Extrai texto legível de uma URL pública para resumo ou análise.',
          example: '/fetch https://exemplo.com',
        },
        formatter: {
          name: 'Formatador JSON',
          desc: 'Valida e formata objetos JSON diretamente na conversa.',
          example: '/format {"status":"ok"}',
        },
        templates: {
          name: 'Modelos de prompt',
          desc: 'Execute atalhos configurados na aba Modelos.',
          example: '/review minha função',
        },
      },
    },
    settings: {
      title: 'Configurações e Personalização',
      subtitle: 'Configure provedores de IA, aparência, voz e dados armazenados localmente.',
      tabs: {
        connection: 'Conexões IA',
        appearance: 'Aparência',
        voice: 'Voz e Leitura',
        persona: 'Assistente e Idioma',
        data: 'Histórico e Dados',
      },
      appearance: {
        theme: 'Modo de cor',
        light: 'Claro',
        dark: 'Escuro',
        system: 'Sistema',
        accent: 'Cor de destaque',
        density: 'Densidade do chat',
        compact: 'Compacta',
        comfortable: 'Confortável',
        spacious: 'Ampla',
        fontScale: 'Tamanho da fonte',
        small: 'Pequeno',
        medium: 'Médio',
        large: 'Grande',
        showTimestamps: 'Mostrar hora e latência nas mensagens',
        sendOnEnter: 'Enviar mensagem com Enter',
      },
      voice: {
        autoRead: 'Ler respostas automaticamente',
        autoReadDesc: 'Reproduz cada resposta completa em voz alta.',
        handsFree: 'Modo viva-voz (envio automático)',
        handsFreeDesc: 'Envia o ditado automaticamente após uma pausa.',
        voiceSelect: 'Voz de leitura (TTS)',
        defaultVoice: 'Voz padrão do sistema',
        rate: 'Velocidade de leitura',
        pitch: 'Tom de voz',
        testVoice: 'Testar voz',
        testVoiceSample: 'Olá, sou Vektor, seu assistente virtual.',
        commandsTitle: 'Comandos de voz disponíveis',
        commandsList: [
          { phrase: 'Novo chat / Nova conversa', action: 'Inicia uma nova conversa' },
          { phrase: 'Ler última mensagem', action: 'Lê a última resposta' },
          { phrase: 'Parar leitura', action: 'Interrompe a voz' },
          { phrase: 'Exportar chat', action: 'Abre a exportação' },
          { phrase: 'Modo escuro / Modo claro', action: 'Alterna o tema visual' },
          { phrase: 'Abrir extensões', action: 'Abre o gerenciador de extensões' },
        ],
      },
      persona: {
        assistantName: 'Nome do assistente',
        systemPrompt: 'Instrução do sistema',
        replyInUiLanguage: 'Sempre responder no idioma da interface',
        replyInUiLanguageDesc: 'Orienta o modelo a responder no idioma selecionado.',
        language: 'Idioma da interface e reconhecimento de voz',
      },
      data: {
        storageTitle: 'Armazenamento local do navegador',
        storageDesc: 'Todas as conversas e preferências ficam apenas no localStorage.',
        conversationsCount: 'Conversas salvas',
        exportJsonAll: 'Baixar backup completo (JSON)',
        importJson: 'Restaurar backup (JSON)',
        importSuccess: 'Histórico importado com sucesso.',
        importError: 'Formato de arquivo inválido.',
        resetDefaults: 'Restaurar padrões',
      },
    },
    exportModal: {
      title: 'Exportar conversa',
      subtitle: 'Baixe a transcrição completa deste chat no formato desejado.',
      markdown: 'Markdown (.md)',
      markdownDesc: 'Ideal para documentação e notas.',
      json: 'JSON estruturado (.json)',
      jsonDesc: 'Inclui horários e metadados do modelo.',
      text: 'Texto simples (.txt)',
      textDesc: 'Transcrição limpa para qualquer editor.',
      html: 'Documento Web (.html)',
      htmlDesc: 'Página pronta para impressão em PDF.',
      download: 'Baixar',
      close: 'Fechar',
    },
  },
};

export type VoiceAction =
  | 'new_chat'
  | 'read_last'
  | 'stop_reading'
  | 'export_chat'
  | 'dark_mode'
  | 'light_mode'
  | 'open_extensions'
  | null;

export function matchVoiceCommand(rawText: string): VoiceAction {
  const normalized = rawText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  if (
    /^(nuevo chat|nueva conversacion|new chat|new conversation|nouveau chat|nouvelle conversation|neuer chat|neues gesprach|novo chat|nova conversa)$/.test(
      normalized
    )
  ) {
    return 'new_chat';
  }
  if (
    /^(leer ultimo mensaje|leer ultima respuesta|read last message|lire le dernier message|letzte nachricht vorlesen|ler ultima mensagem)$/.test(
      normalized
    )
  ) {
    return 'read_last';
  }
  if (
    /^(detener lectura|parar lectura|callate|stop reading|arreter la lecture|vorlesen stoppen|parar leitura)$/.test(
      normalized
    )
  ) {
    return 'stop_reading';
  }
  if (
    /^(exportar chat|exportar conversacion|export chat|exporter le chat|chat exportieren)$/.test(
      normalized
    )
  ) {
    return 'export_chat';
  }
  if (/^(modo oscuro|dark mode|mode sombre|dunkelmodus|modo escuro)$/.test(normalized)) {
    return 'dark_mode';
  }
  if (/^(modo claro|light mode|mode clair|hellmodus|modo claro)$/.test(normalized)) {
    return 'light_mode';
  }
  if (
    /^(abrir extensiones|open extensions|ouvrir extensions|erweiterungen offnen|abrir extensoes)$/.test(
      normalized
    )
  ) {
    return 'open_extensions';
  }
  return null;
}
