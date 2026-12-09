# Vektor Assistant

Asistente virtual moderno, personalizable y responsivo construido con React, TypeScript, Tailwind CSS y Express. Permite conversar en tiempo real con modelos locales (**Ollama** y **Hermes**), APIs externas compatibles con OpenAI o la API integrada en servidor, e incluye comandos de voz, lectura en voz alta, almacenamiento local, exportación de conversaciones, soporte multiidioma y un sistema de extensiones.

---

## Características principales

- **Múltiples proveedores de IA (con streaming SSE):**
  - **API Externa integrada (Cloud):** Conectada desde el backend mediante `@google/genai` (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`).
  - **Ollama:** Conexión directa a instancias locales (`http://localhost:11434`) o remotas con detección automática de modelos.
  - **Hermes:** Compatible tanto con servidores en modo OpenAI (`/v1/chat/completions`, por defecto `http://localhost:8000/v1`) como en modo Ollama.
  - **API Externa compatible con OpenAI:** Configurable con URL base, modelo, clave API opcional y proxy de servidor para evitar problemas de CORS en endpoints públicos HTTPS.
- **Voz bidireccional (Dictado y Lectura):**
  - Reconocimiento de voz mediante Web Speech API con modo manos libres opcional (envío automático al detectar silencio).
  - Lectura en voz alta (Text-to-Speech) por mensaje o automática al recibir respuesta, con control de voz, velocidad y tono.
  - Comandos de voz integrados en 5 idiomas.
- **Sistema de Extensiones y Comandos `/`:**
  - **Calculadora (`/calc`, `/math`):** Evaluador matemático seguro sin `eval`. Soporta operadores básicos, potencias (`^`), `sqrt`, `abs`, `sin`, `cos`, `tan`, `log`, `ln`, `round`, `floor`, `ceil`, `pi` y `e`.
  - **Notas Locales (`/note`, `/notes`, `/nota` y menciones `@notes` / `@notas`):** Guarda notas rápidas localmente e inyéctalas como contexto en tus mensajes.
  - **Formateador JSON (`/format`, `/json`):** Formatea e indenta payloads JSON directamente en el chat.
  - **Lector Web (`/fetch`, `/web`):** Extrae texto legible desde una URL pública (protegido contra SSRF en servidor) y lo envía al modelo con tu instrucción.
  - **Plantillas de Prompts:** Incluye `/review` (revisión de código) y `/summary` (resumen ejecutivo), además de soporte para crear nuevas plantillas con `{{input}}`.
  - **Extensiones Personalizadas:** Crea comandos propios en modo **Prompt** (prefijo de instrucciones) o **Webhook** (petición `POST` desde el servidor a una URL pública).
- **Historial local y exportación:**
  - Persistencia automática en `localStorage` para conversaciones, notas, plantillas, extensiones y configuración.
  - Búsqueda de chats, fijado (pin), renombrado, edición y regeneración de respuestas.
  - Exportación individual de conversaciones en **Markdown (`.md`)**, **JSON (`.json`)**, **Texto plano (`.txt`)** y **HTML imprimible (`.html`)**.
  - Copia de seguridad completa e importación en formato JSON.
- **Interfaz personalizable, multiidioma y responsiva:**
  - Idiomas disponibles: **Español (`es`)**, **English (`en`)**, **Français (`fr`)**, **Deutsch (`de`)** y **Português (`pt`)**.
  - Temas **Claro**, **Oscuro** o **Sistema**, con 6 colores de acento (`Cobalt`, `Teal`, `Amber`, `Rose`, `Iris`, `Graphite`), densidad de mensajes (`compact`, `comfortable`, `spacious`) y escala tipográfica (`sm`, `md`, `lg`).
  - Diseño adaptable para escritorio, tablet y móvil (`100dvh`, cajón lateral deslizable, controles táctiles y desplazamiento seguro en tablas y bloques de código).

---

## Comandos de voz soportados

Puedes activar el micrófono y pronunciar cualquiera de estos comandos (disponibles en español, inglés, francés, alemán y portugués):

| Acción | Ejemplo en español | Ejemplo en inglés |
| --- | --- | --- |
| Crear nueva conversación | `nuevo chat` / `nueva conversación` | `new chat` / `new conversation` |
| Leer el último mensaje | `leer último mensaje` / `leer última respuesta` | `read last message` |
| Detener lectura en curso | `detener lectura` / `parar lectura` | `stop reading` |
| Abrir modal de exportación | `exportar chat` / `exportar conversación` | `export chat` |
| Activar modo oscuro | `modo oscuro` | `dark mode` |
| Activar modo claro | `modo claro` | `light mode` |
| Ir a Extensiones | `abrir extensiones` | `open extensions` |

---

## Requisitos e instalación

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` tomando como referencia `.env.example`:
   ```env
   GEMINI_API_KEY="TU_API_KEY_DE_GEMINI"
   APP_URL="http://localhost:3000"
   PORT=3000
   ```
   > **Nota:** `GEMINI_API_KEY` solo es necesaria si utilizas el proveedor integrado en servidor. Puedes usar Ollama, Hermes o cualquier otra API compatible sin configurarla.

3. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```
   El servidor Express + Vite arrancará en `http://localhost:3000`.

4. **Compilar y ejecutar en producción:**
   ```bash
   npm run build
   npm start
   ```

5. **Verificar tipos (TypeScript):**
   ```bash
   npm run lint
   ```

---

## Conexión con Ollama o Hermes local

Cuando ejecutas Ollama o Hermes en tu propia máquina (`http://localhost:11434` o `http://localhost:8000/v1`), la aplicación realiza la petición directamente desde el navegador para poder alcanzar tu red local.

Si el navegador bloquea la petición por CORS al usar Ollama local, inicia Ollama permitiendo orígenes externos:

```bash
OLLAMA_ORIGINS="*" ollama serve
```

Para APIs remotas públicas (HTTPS) con restricciones CORS en el navegador, activa la opción **"Usar proxy del servidor"** en la configuración del proveedor. Por seguridad, el proxy del servidor bloquea direcciones privadas, loopback (`localhost`, `127.0.0.1`) y rangos internos.

---

## Endpoints del servidor (`server.ts`)

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica el estado del servidor y si `GEMINI_API_KEY` está configurada. |
| `POST` | `/api/chat/gemini` | Genera respuestas en streaming SSE usando `@google/genai`. |
| `POST` | `/api/proxy/chat` | Reenvía peticiones de chat hacia APIs públicas externas evitando CORS. |
| `POST` | `/api/extensions/fetch-url` | Obtiene y limpia texto legible de una URL pública para `/fetch`. |
| `POST` | `/api/extensions/webhook` | Ejecuta webhooks externos configurados en extensiones personalizadas. |

---

## Estructura del proyecto

```text
├── .env.example
├── index.html
├── metadata.json
├── package.json
├── server.ts                  # Servidor Express, proxy CORS seguro, webhooks, Lector Web y Gemini API
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                # Layout principal, estado global, voz, streaming y flujo de chat
    ├── index.css              # Tailwind CSS v4, temas claro/oscuro, acentos y tipografía de lectura
    ├── main.tsx               # Punto de entrada React
    ├── types.ts               # Definiciones TypeScript compartidas
    ├── components/
    │   ├── ExportModal.tsx    # Modal de exportación (.md, .json, .txt, .html)
    │   ├── ExtensionsView.tsx # Gestor de extensiones integradas, notas, plantillas y personalizadas
    │   ├── MarkdownContent.tsx# Renderizado Markdown con resaltado, tablas, listas y copia de código
    │   ├── SettingsView.tsx   # Configuración de proveedores, voz, apariencia e idioma
    │   └── Sidebar.tsx        # Historial local, búsqueda, fijado, respaldo e importación
    ├── i18n/
    │   └── translations.ts    # Diccionarios multiidioma (es, en, fr, de, pt) y comandos de voz
    └── services/
        ├── aiClient.ts        # Cliente unificado de streaming y detección de modelos
        ├── extensions.ts      # Motor de comandos /, parser matemático, notas, fetch y webhooks
        └── storage.ts         # Persistencia en localStorage, exportación y copias de seguridad
```
