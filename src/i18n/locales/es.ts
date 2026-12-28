import { ELLIPSIS, MIDDLE_DOT } from "@/common/config";
import { DocsSectionId } from "@/common/constants/docs";
import { COMMAND_PROMPT_PREFIX } from "@/common/editorConfig";
import {
  AppMenu,
  AppMode,
  BlockType,
  CopiedContent,
  EmbeddedRunbookStatus,
  NoteFormat,
  NoteStyle,
  OperationArgument,
  OperationValue,
  PaletteCommand,
  PanelId,
  PanelSide,
  RunbookSyncStatus,
  RunbookView,
  SaveOutcome,
  SettingsCategory,
  SortDirection,
  ThemeSetting,
  UnresolvedCause,
  VariableEntryKind,
  VaultError,
  VaultField,
  VaultPrompt,
  VaultStatus,
} from "@/common/enums";
import { KeyBinding, mapTabKeybindings } from "@/common/keybindings";
import { VaultConfig } from "@/common/vaultConfig";
import { codeBulletList } from "../lists";
import { MessageSlot } from "../slots";
import type { Messages } from "../types";

const andMore = (count: number) => `_y ${count} más..._`;

export const es: Messages = {
  common: {
    loading: `Cargando${ELLIPSIS}`,
    cancel: "Cancelar",
    close: "Cerrar",
    back: "Atrás",
    ok: "Aceptar",
    create: "Crear",
    save: "Guardar",
    dragToReorder: "Arrastra para reordenar",
    clearSearch: "Limpiar búsqueda",
    noMatches: "Sin coincidencias.",
    untitledTab: "Sin título",
    untitledRunbook: "Libro sin título",
    showDescription: "Mostrar descripción",
    hideDescription: "Ocultar descripción",
    expandSection: "Expandir sección",
    collapseSection: "Contraer sección",
    withShortcut: (label, shortcut) => `${label} (${shortcut})`,
  },
  header: {
    reloadTitle: "Recargar CommandPad",
    mode: "Modo de la app",
    modes: {
      [AppMode.EDIT]: "Edición",
      [AppMode.READ]: "Lectura",
    },
    switchMode: {
      [AppMode.EDIT]: "Cambiar a modo edición",
      [AppMode.READ]: "Cambiar a modo lectura",
    },
    switchToDark: "Cambiar a modo oscuro",
    switchToLight: "Cambiar a modo claro",
    changeLanguage: "Cambiar idioma",
  },
  menuBar: {
    title: "Menú",
    menus: {
      [AppMenu.FILE]: "Archivo",
      [AppMenu.EDIT]: "Editar",
      [AppMenu.SELECTION]: "Selección",
      [AppMenu.VIEW]: "Ver",
      [AppMenu.HELP]: "Ayuda",
    },
    openRunbook: `Abrir libro${ELLIPSIS}`,
    searchRunbooks: `Buscar en los libros${ELLIPSIS}`,
    openRecent: "Abrir reciente",
    import: `Importar${ELLIPSIS}`,
    pasteRunbook: `Pegar el JSON de un libro${ELLIPSIS}`,
    export: `Exportar${ELLIPSIS}`,
    insertBlock: "Insertar bloque",
    insertVariable: "Insertar variable",
    duplicateSelection: "Duplicar selección",
    deleteSelection: "Eliminar selección",
    selectAll: "Seleccionar todo",
    invertSelection: "Invertir selección",
    clearSelection: "Limpiar selección",
    commandPalette: `Paleta de comandos${ELLIPSIS}`,
    views: {
      [RunbookView.PREVIEW]: "Bloques",
      [RunbookView.VARIABLES]: "Variables",
      [RunbookView.SOURCE]: "Código fuente",
    },
    toggleFolding: "Contraer o expandir todo",
    sidebar: "Barra lateral",
    show: "Mostrar",
    moveLeft: "Mover a la izquierda",
    moveRight: "Mover a la derecha",
    readMode: "Modo lectura",
  },
  panel: {
    names: {
      [PanelId.SIDEBAR]: "barra lateral",
      [PanelId.DOCS_TOC]: "navegación",
    },
    expand: (name) => `Expandir ${name}`,
    collapse: (name) => `Contraer ${name}`,
    moveLeft: (name) => `Mover ${name} a la izquierda`,
    moveRight: (name) => `Mover ${name} a la derecha`,
    doubleClickExpand: "Doble clic para expandir",
    dragResizeCollapse: `Arrastra para redimensionar ${MIDDLE_DOT} doble clic para contraer`,
  },
  contextMenu: {
    copyMarkdown: "Copiar libro como Markdown",
    collapseHeadings: "Contraer todos los títulos",
    expandHeadings: "Expandir todos los títulos",
    collapseSections: "Contraer todas las secciones",
    expandSections: "Expandir todas las secciones",
    minimap: "Minimapa",
    moveMinimapLeft: "Mover minimapa a la izquierda",
    moveMinimapRight: "Mover minimapa a la derecha",
    spellcheck: "Corregir ortografía en las notas",
  },
  runbooks: {
    title: "LIBROS",
    show: "Libros",
    searchPlaceholder: `Buscar libros${ELLIPSIS}`,
    recentlyOpened: "abierto recientemente",
    empty: "No hay libros importados.",
    import: "Importar",
    importTitle: "Importar libro",
    importOptions: "Otras formas de importar",
    importZip: "Importar desde zip",
    pasteTitle: "Pegar JSON de libro",
    actions: "Acciones del libro",
    duplicate: "Duplicar libro",
    deleteRunbook: "Eliminar libro",
    dropToImport: "Suelta libros o un zip para importarlos",
    clearLibraryTitle: "Eliminar todos los libros de la biblioteca",
    stopSyncing: "Dejar de sincronizar",
    rename: "Renombrar",
    resetName: "Restablecer nombre",
    copyPath: "Copiar ruta",
    newFolder: "Nueva carpeta",
    newRunbook: "Nuevo libro",
    new: "Nuevo",
    newFolderItem: "Carpeta",
    newRunbookItem: "Libro",
    folderName: "Nueva carpeta",
    folderActions: "Acciones de la carpeta",
    sortContents: {
      [SortDirection.ASC]: "Ordenar de forma ascendente",
      [SortDirection.DESC]: "Ordenar de forma descendente",
    },
    collapseAll: "Contraer todo",
    expandAll: "Expandir todo",
    downloadZip: "Descargar como zip",
    duplicateFolder: "Duplicar carpeta",
    deleteFolder: "Eliminar carpeta",
    syncStatus: {
      [RunbookSyncStatus.SYNCED]: (provider) => `Guardado en ${provider}`,
      [RunbookSyncStatus.UNSAVED]: (provider, shortcut) =>
        shortcut
          ? `Cambios sin guardar ${MIDDLE_DOT} haz clic o pulsa ${shortcut} para guardar en ${provider}`
          : `Cambios sin guardar ${MIDDLE_DOT} haz clic para guardar en ${provider}`,
      [RunbookSyncStatus.SYNCING]: (provider) =>
        `Guardando en ${provider}${ELLIPSIS}`,
      [RunbookSyncStatus.SIGNED_OUT]: (provider) =>
        `Sesión cerrada en ${provider} ${MIDDLE_DOT} haz clic para iniciar sesión y guardar`,
      [RunbookSyncStatus.ERROR]: (provider) =>
        `No se pudo guardar en ${provider} ${MIDDLE_DOT} haz clic para reintentar`,
    },
    secretStatus: {
      [VaultStatus.UNLOCKED]: `Los secretos están cifrados ${MIDDLE_DOT} haz clic para cambiar la frase de contraseña`,
      [VaultStatus.LOCKED]: `Los secretos están bloqueados ${MIDDLE_DOT} haz clic para desbloquearlos`,
      [VaultStatus.ABSENT]: `Los secretos se guardan sin cifrar ${MIDDLE_DOT} haz clic para poner una frase de contraseña`,
      [VaultStatus.UNSUPPORTED]:
        "Este navegador no puede cifrar secretos, así que se guardan tal cual",
    },
  },
  librarySearch: {
    title: "BUSCAR",
    show: "Buscar en los libros",
    placeholder: `Buscar en los libros${ELLIPSIS}`,
    emptyTitle: "Busca en todos los libros.",
    emptyHint:
      "Escribe arriba para encontrar texto en comandos, notas y variables.",
    matchCase: "Coincidir mayúsculas y minúsculas",
    wholeWord: "Solo palabras completas",
    regex: "Usar expresión regular",
    invalidRegex: "No es una expresión regular válida.",
    summary: (matches, runbooks) =>
      `${matches} ${matches === 1 ? "resultado" : "resultados"} en ${runbooks} ${
        runbooks === 1 ? "libro" : "libros"
      }`,
    noResults: "No se encontraron resultados.",
    truncated: (limit) =>
      `Se muestran los primeros ${limit} resultados. Acota la búsqueda para ver el resto.`,
    matchCount: (count) =>
      count === 1 ? "1 coincidencia" : `${count} coincidencias`,
  },
  operations: {
    values: {
      [OperationValue.TEXT]: "texto",
      [OperationValue.NUMBER]: "número",
      [OperationValue.BOOLEAN]: "booleano",
    },
    arguments: {
      [OperationArgument.START]: "inicio",
      [OperationArgument.STOP]: "fin",
      [OperationArgument.STEP]: "paso",
      [OperationArgument.TIMES]: "veces",
      [OperationArgument.WIDTH]: "ancho",
      [OperationArgument.POSITION]: "posición",
      [OperationArgument.OLD]: "viejo",
      [OperationArgument.NEW]: "nuevo",
      [OperationArgument.FORMAT]: "formato",
      [OperationArgument.EXPRESSION]: "expresión",
      [OperationArgument.DECIMALS]: "decimales",
      [OperationArgument.CONDITION]: "condición",
      [OperationArgument.THEN]: "entonces",
      [OperationArgument.ELSE]: "si_no",
    },
    accepts: (value) => `Acepta: ${value}`,
    acceptsNothing: "Acepta: ningún valor",
    returns: (value) => `Devuelve: ${value}`,
    description: "Descripción",
    example: "Ejemplo",
    showDetails: "Mostrar los detalles",
    hideDetails: "Ocultar los detalles",
    moreAbout: (operation) => `Más información sobre ${operation}`,
    help: {
      slice: {
        description:
          "Toma una parte del valor. Los caracteres se cuentan desde 0.",
        arguments: [
          "Dónde empieza la parte. Si va solo, toma únicamente ese carácter. Un número negativo cuenta desde el final.",
          "Dónde termina la parte, sin incluir ese carácter. Déjalo vacío para llegar hasta el final.",
          "Cuánto avanzar cada vez: 2 toma un carácter de cada dos. Un número negativo va hacia atrás.",
        ],
      },
      len: { description: "Cuenta los caracteres del valor.", arguments: [] },
      count: {
        description: "Cuenta cuántas veces aparece un texto en el valor.",
        arguments: ["El texto que se busca, espacios incluidos."],
      },
      key: {
        description: "Da el nombre de la variable en lugar de su valor.",
        arguments: [],
      },
      hash: {
        description:
          "Da el hash SHA-256 del valor. El mismo valor siempre da el mismo hash.",
        arguments: [],
      },
      date: {
        description: "Da la fecha y la hora actuales en el formato que elijas.",
        arguments: [
          "YYYY año, MM mes, DD día, HH hora, mm minutos, ss segundos. Lo demás queda tal como lo escribes. Si se omite, es YYYY-MM-DD.",
        ],
      },
      calc: {
        description: "Calcula una expresión aritmética.",
        arguments: [
          "Números y referencias unidos con +, -, *, / o %. Los paréntesis van primero.",
        ],
      },
      round: {
        description: "Redondea el número al más cercano.",
        arguments: [
          "Cuántos decimales conservar, ninguno si se omite. Un número negativo redondea a decenas, centenas, etc.",
        ],
      },
      floor: {
        description: "Redondea el número hacia abajo.",
        arguments: [
          "Cuántos decimales conservar, ninguno si se omite. Un número negativo redondea a decenas, centenas, etc.",
        ],
      },
      ceil: {
        description: "Redondea el número hacia arriba.",
        arguments: [
          "Cuántos decimales conservar, ninguno si se omite. Un número negativo redondea a decenas, centenas, etc.",
        ],
      },
      snakecase: {
        description:
          "Escribe las palabras en minúsculas, unidas por guiones bajos.",
        arguments: [],
      },
      kebabcase: {
        description: "Escribe las palabras en minúsculas, unidas por guiones.",
        arguments: [],
      },
      camelcase: {
        description:
          "Une las palabras, cada una después de la primera con mayúscula inicial.",
        arguments: [],
      },
      pascalcase: {
        description: "Une las palabras, cada una con mayúscula inicial.",
        arguments: [],
      },
      capitalize: {
        description:
          "Escribe la primera letra en mayúscula y el resto en minúsculas.",
        arguments: [],
      },
      title: {
        description:
          "Empieza cada palabra con mayúscula y escribe el resto en minúsculas.",
        arguments: [],
      },
      lowercase: {
        description: "Escribe todas las letras en minúsculas.",
        arguments: [],
      },
      uppercase: {
        description: "Escribe todas las letras en mayúsculas.",
        arguments: [],
      },
      swapcase: {
        description:
          "Cambia las mayúsculas por minúsculas, y las minúsculas por mayúsculas.",
        arguments: [],
      },
      strip: {
        description:
          "Quita un texto de ambos extremos del valor, tantas veces como esté.",
        arguments: [
          "El texto que se quita, siempre entero. Si se omite, quita espacios, tabulaciones y saltos de línea.",
        ],
      },
      lstrip: {
        description:
          "Quita un texto del principio del valor, tantas veces como esté.",
        arguments: [
          "El texto que se quita, siempre entero. Si se omite, quita espacios, tabulaciones y saltos de línea.",
        ],
      },
      rstrip: {
        description:
          "Quita un texto del final del valor, tantas veces como esté.",
        arguments: [
          "El texto que se quita, siempre entero. Si se omite, quita espacios, tabulaciones y saltos de línea.",
        ],
      },
      fill: {
        description: "Añade copias de un texto a ambos extremos del valor.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántas copias añadir en cada extremo.",
        ],
      },
      lfill: {
        description: "Añade copias de un texto al principio del valor.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántas copias añadir.",
        ],
      },
      rfill: {
        description: "Añade copias de un texto al final del valor.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántas copias añadir.",
        ],
      },
      just: {
        description:
          "Añade un texto a ambos extremos del valor hasta alcanzar un ancho.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántos caracteres tiene el resultado. Un valor más largo queda como está.",
        ],
      },
      ljust: {
        description:
          "Añade un texto al final del valor hasta alcanzar un ancho.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántos caracteres tiene el resultado. Un valor más largo queda como está.",
        ],
      },
      rjust: {
        description:
          "Añade un texto al principio del valor hasta alcanzar un ancho.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántos caracteres tiene el resultado. Un valor más largo queda como está.",
        ],
      },
      replace: {
        description:
          "Cambia un texto por otro en todos los lugares donde aparece.",
        arguments: [
          "El texto que se busca, espacios incluidos.",
          "El texto que se escribe en su lugar, espacios incluidos.",
        ],
      },
      remove: {
        description: "Quita un texto de todos los lugares donde aparece.",
        arguments: ["El texto que se quita, espacios incluidos."],
      },
      index: {
        description:
          "Da la posición donde aparece por primera vez un texto, contando desde 0, o -1 si no está.",
        arguments: ["El texto que se busca, espacios incluidos."],
      },
      insert: {
        description: "Añade un texto en una posición del valor.",
        arguments: [
          "El texto que se añade, espacios incluidos.",
          "Cuántos caracteres quedan antes. Un número negativo cuenta desde el final.",
        ],
      },
      isupper: {
        description:
          "Verdadero si el valor tiene letras y todas son mayúsculas.",
        arguments: [],
      },
      islower: {
        description:
          "Verdadero si el valor tiene letras y todas son minúsculas.",
        arguments: [],
      },
      istitle: {
        description: "Verdadero si cada palabra empieza con mayúscula.",
        arguments: [],
      },
      isnumeric: {
        description:
          "Verdadero si cada carácter es un número, incluidos los que son como ½.",
        arguments: [],
      },
      isdigit: {
        description: "Verdadero si cada carácter es un dígito.",
        arguments: [],
      },
      isalnum: {
        description: "Verdadero si cada carácter es una letra o un dígito.",
        arguments: [],
      },
      isalpha: {
        description: "Verdadero si cada carácter es una letra.",
        arguments: [],
      },
      isspace: {
        description:
          "Verdadero si cada carácter es un espacio, una tabulación o un salto de línea.",
        arguments: [],
      },
      isascii: {
        description:
          "Verdadero si el valor no tiene acentos, emojis ni letras de otros alfabetos.",
        arguments: [],
      },
      isempty: {
        description: "Verdadero si el valor no tiene texto.",
        arguments: [],
      },
      startswith: {
        description: "Verdadero si el valor empieza por alguno de los textos.",
        arguments: ["Un texto que se busca. Añade todos los que necesites."],
      },
      endswith: {
        description: "Verdadero si el valor termina en alguno de los textos.",
        arguments: ["Un texto que se busca. Añade todos los que necesites."],
      },
      contains: {
        description: "Verdadero si alguno de los textos aparece en el valor.",
        arguments: ["Un texto que se busca. Añade todos los que necesites."],
      },
      AND: {
        description: "Verdadero si todas las respuestas son verdaderas.",
        arguments: [
          "true o false, normalmente de otra operación. Añade todos los que necesites.",
        ],
      },
      OR: {
        description: "Verdadero si al menos una respuesta es verdadera.",
        arguments: [
          "true o false, normalmente de otra operación. Añade todos los que necesites.",
        ],
      },
      XOR: {
        description:
          "Verdadero si es impar el número de respuestas verdaderas, es decir, exactamente una de un par.",
        arguments: [
          "true o false, normalmente de otra operación. Añade todos los que necesites.",
        ],
      },
      NOT: {
        description: "Convierte true en false, y false en true.",
        arguments: ["true o false, normalmente de otra operación."],
      },
      EQUALS: {
        description: "Verdadero si dos textos son iguales.",
        arguments: ["El primer texto.", "El texto con el que se compara."],
      },
      NOTEQUALS: {
        description: "Verdadero si dos textos son distintos.",
        arguments: ["El primer texto.", "El texto con el que se compara."],
      },
      EQUALSIGNORECASE: {
        description:
          "Verdadero si dos textos son iguales, sin distinguir mayúsculas de minúsculas.",
        arguments: ["El primer texto.", "El texto con el que se compara."],
      },
      IF: {
        description: "Da un texto u otro según una condición.",
        arguments: [
          "true o false, normalmente de otra operación.",
          "El texto que se da si la condición es verdadera.",
          "El texto que se da si es falsa, ninguno si se omite.",
        ],
      },
    },
  },
  variables: {
    title: "VARIABLES",
    searchPlaceholder: `Buscar variables${ELLIPSIS}`,
    empty: "No hay variables definidas.",
    emptyTitle: "Aún no hay variables.",
    emptyHint: "Agrega una abajo y referénciala donde quieras.",
    newTitle: "Nueva variable",
    openEditorTitle: "Abrir editor de variables",
    keyPlaceholder: "clave",
    valuePlaceholder: "valor",
    emptyValue: "(vacía)",
    reveal: (count) => (count === 1 ? "Mostrar valor" : "Mostrar valores"),
    mask: (count) => (count === 1 ? "Ocultar valor" : "Ocultar valores"),
    enumLabel: "Enum",
    newEnumTitle: "Nueva variable enum",
    variableInfo:
      "Guarda un valor que escribes una vez y referencias en cualquier parte como {CLAVE}, como un host, una ruta o un token. Enmascárala para ocultar secretos en pantalla.",
    enumInfo:
      "Una variable cuyo valor se elige de una lista fija de opciones, como un entorno o una región. Las referencias ven la opción seleccionada.",
    sectionInfo:
      "Un grupo con nombre y plegable para las variables que tiene debajo, para apartar las que casi no tocas. Solo el editor de variables muestra secciones.",
    optionPlaceholder: "elige una opción",
    noOptions: "Aún no hay opciones",
    searchOptionsPlaceholder: `Buscar opciones${ELLIPSIS}`,
    addOptionPlaceholder: `Agregar opción${ELLIPSIS}`,
    addOption: "Agregar opción",
    optionActions: "Acciones de la opción",
    editOption: "Editar opción",
    duplicateOption: "Duplicar opción",
    copyOption: "Copiar opción",
    moveOptionToTop: "Mover al principio",
    moveOptionToBottom: "Mover al final",
    removeOption: "Eliminar opción",
    sortOptions: {
      [SortDirection.ASC]: "Ordenar opciones de forma ascendente",
      [SortDirection.DESC]: "Ordenar opciones de forma descendente",
    },
    removeOtherOptions: "Eliminar las demás opciones",
    actions: "Acciones de la variable",
    duplicate: (count) =>
      count === 1 ? "Duplicar variable" : "Duplicar variables",
    renameCase: "Cambiar capitalización de la clave",
    clearValues: (count) => (count === 1 ? "Vaciar valor" : "Vaciar valores"),
    inlineReferences: (count) =>
      count === 1
        ? "Insertar su valor en todas las referencias"
        : "Insertar sus valores en todas las referencias",
    remove: (count) =>
      count === 1 ? "Eliminar variable" : "Eliminar variables",
    selected: (count) =>
      count === 1
        ? "1 variable seleccionada"
        : `${count} variables seleccionadas`,
    dragResizeSplit: `Arrastra para redimensionar clave y valor ${MIDDLE_DOT} doble clic para igualarlos`,
    unusedTitle: (key) => `${key} (sin usar)`,
    variableTitle: "Variable",
    enumTitle: "Variable enumerada",
    sectionTitle: "Sección de variables",
    newRowLabel: "NUEVA",
    variableLabel: "Variable",
    sectionLabel: "Sección",
    moveToNewSection: (count) =>
      count === 1
        ? "Mover a una nueva sección"
        : "Mover variables a una nueva sección",
    sectionPlaceholder: "Nombre de la sección",
    sectionActions: "Acciones de la sección",
    selectRow: {
      [VariableEntryKind.VARIABLE]: "Seleccionar variable",
      [VariableEntryKind.SECTION]: "Seleccionar sección",
    },
    deselectRow: {
      [VariableEntryKind.VARIABLE]: "Deseleccionar variable",
      [VariableEntryKind.SECTION]: "Deseleccionar sección",
    },
    duplicateSection: (count) =>
      count === 1 ? "Duplicar sección" : "Duplicar secciones",
    removeSection: (count) =>
      count === 1 ? "Quitar sección" : "Quitar secciones",
    duplicateItems: "Duplicar elementos",
    removeItems: "Eliminar elementos",
    insertAbove: "Insertar arriba",
    insertBelow: "Insertar abajo",
    sectionsSelected: (count) =>
      count === 1
        ? "1 sección seleccionada"
        : `${count} secciones seleccionadas`,
    itemsSelected: (count) =>
      count === 1
        ? "1 elemento seleccionado"
        : `${count} elementos seleccionados`,
    sectionCount: (count) =>
      count === 1 ? "1 variable" : `${count} variables`,
  },
  tabs: {
    newTab: "Nueva pestaña",
    closeTab: "Cerrar pestaña",
    close: "Cerrar",
    closeOthers: "Cerrar las demás",
    closeAll: "Cerrar todas",
    closeUnresolvedTab: "Cerrar pestaña (este libro tiene partes sin resolver)",
    unresolvedSummary: (problems, blocks) =>
      `${MessageSlot.PROBLEMS} ${problems === 1 ? "problema" : "problemas"} en ${MessageSlot.BLOCKS} ${blocks === 1 ? "bloque" : "bloques"}`,
    unresolvedProblems: (problems) =>
      `${MessageSlot.PROBLEMS} ${problems === 1 ? "problema" : "problemas"}`,
    unresolvedCause: {
      [UnresolvedCause.UNDEFINED]: "Variables sin definir",
      [UnresolvedCause.EMPTY]: "Valores vacíos",
      [UnresolvedCause.BLANK]: "Huecos sin rellenar",
      [UnresolvedCause.FAILED]: "Referencias fallidas",
      [UnresolvedCause.MISSING_RUNBOOK]: "Libros no encontrados",
    },
    unresolvedIn: (blocks) => (blocks === 1 ? "Bloque" : "Bloques"),
    unresolvedBlock: (number, type) => `Bloque ${number} ${MIDDLE_DOT} ${type}`,
    defineVariable: "Crear",
    defineVariableTitle: (key) =>
      `Agrega '${key}' a las variables de este libro.`,
  },
  source: {
    openSource: "Abrir archivo fuente",
    openPreview: "Abrir vista previa",
    invalid:
      "Este JSON de libro no es válido, así que el libro sigue en su última versión correcta.",
  },
  blocks: {
    newBlockLabel: "NUEVO BLOQUE",
    typeLabel: {
      [BlockType.COMMAND]: "Comando",
      [BlockType.NOTE]: "Nota",
      [BlockType.IMAGE]: "Imagen",
      [BlockType.RUNBOOK]: "Runbook",
      [BlockType.DIVIDER]: "Divisor",
    },
    typeTitle: (label) => `Bloque de ${label.toLowerCase()}`,
    typeInfo: {
      [BlockType.COMMAND]:
        "Un comando para ejecutar. Sus referencias {CLAVE} se resuelven con tus variables, así que al copiarlo obtienes el comando terminado.",
      [BlockType.NOTE]:
        "Texto libre con markdown: explica un paso, deja una advertencia o enlaza a más información.",
      [BlockType.IMAGE]:
        "Una imagen, adjunta o enlazada, como un diagrama o una captura de la salida esperada.",
      [BlockType.RUNBOOK]:
        "Incrusta otro runbook, de solo lectura, desde tu biblioteca o la nube. Sobrescribe sus variables sin tocar el original.",
      [BlockType.DIVIDER]:
        "Una línea horizontal que divide el runbook en partes.",
    },
    actions: "Acciones del bloque",
    insertAbove: "Insertar bloque arriba",
    insertBelow: "Insertar bloque abajo",
    select: "Seleccionar bloque",
    deselect: "Deseleccionar bloque",
    copyNote: "Copiar nota",
    collapseSubheadings: "Contraer subtítulos",
    expandSubheadings: "Expandir subtítulos",
    duplicate: (count) =>
      count === 1 ? "Duplicar bloque" : "Duplicar bloques",
    delete: (count) => (count === 1 ? "Eliminar bloque" : "Eliminar bloques"),
    selected: (count) =>
      count === 1 ? "1 bloque seleccionado" : `${count} bloques seleccionados`,
    emptyTitle: "Aún no hay bloques.",
    emptyHint: "Agrega un comando o una nota abajo.",
  },
  info: {
    action: "Información",
    properties: "Propiedades",
    runbookTitle: "Propiedades del libro",
    folderTitle: "Propiedades de la carpeta",
    manualName: "Puesto a mano",
    derivedName: "De su primera nota",
    vaultState: {
      [VaultStatus.UNLOCKED]: "Cifrados, desbloqueados",
      [VaultStatus.LOCKED]: "Cifrados, bloqueados",
      [VaultStatus.ABSENT]: "Sin cifrar",
      [VaultStatus.UNSUPPORTED]: "Sin cifrar (navegador no compatible)",
    },
    syncState: {
      [RunbookSyncStatus.SYNCED]: "Guardado",
      [RunbookSyncStatus.UNSAVED]: "Cambios sin guardar",
      [RunbookSyncStatus.SYNCING]: "Guardando",
      [RunbookSyncStatus.SIGNED_OUT]: "Sesión cerrada",
      [RunbookSyncStatus.ERROR]: "No se pudo guardar",
    },
    blockTitle: (type) => `Información del bloque de ${type.toLowerCase()}`,
    variableTitle: "Información de la variable",
    enumTitle: "Información del enum",
    sectionTitle: "Información de la sección",
    position: (index, total) => `${index} de ${total}`,
    usedBy: (blocks, variables) =>
      [
        blocks > 0 && `${blocks} ${blocks === 1 ? "bloque" : "bloques"}`,
        variables > 0 &&
          `${variables} ${variables === 1 ? "variable" : "variables"}`,
      ]
        .filter(Boolean)
        .join(", "),
    unused: "Sin usar",
    variablesIn: (variables) => (variables === 1 ? "Variable" : "Variables"),
    variableLink: (number, key) => `Variable ${number} ${MIDDLE_DOT} ${key}`,
    undefinedKey: "Ninguna variable define esta clave",
    seeMore: "(ver más)",
    seeLess: "(ver menos)",
    yes: "Sí",
    no: "No",
    readingTime: (minutes) => `${minutes} min`,
    attached: "Adjunta",
    linked: "Enlazada",
    library: "Biblioteca",
    visibleValue: "Visible",
    maskedValue: "Enmascarado",
    embedStatus: {
      [EmbeddedRunbookStatus.ERROR]: "No se pudo cargar",
      [EmbeddedRunbookStatus.MISSING]: "No encontrado",
      [EmbeddedRunbookStatus.SIGNED_OUT]: "Sesión cerrada",
      [EmbeddedRunbookStatus.LOADING]: "Cargando",
      [EmbeddedRunbookStatus.READY]: "Cargado",
    },
    embedNoSource: "Ningún runbook elegido",
    embedCircular: "Se incrusta a sí mismo",
    embedTooDeep: "Anidado demasiado",
    embedLocked: "Bloqueado",
    sections: {
      overview: "Resumen",
      file: "Archivo",
      reading: "Lectura",
      size: "Tamaño",
      variables: "Variables",
      text: "Texto",
      content: "Contenido",
      dimensions: "Dimensiones",
      details: "Detalles",
      overrides: "Sobrescrituras",
      value: "Formato del valor",
      references: "Relaciones",
      options: "Opciones",
      breakdown: "Contenido",
      status: "Problemas",
      cloud: "Sincronización en la nube",
    },
    columns: {
      editor: "Editor",
      preview: "Vista previa",
    },
    rows: {
      visibility: "Visibilidad",
      valueReferences: "Usa",
      sectionVariables: "Variables",
      language: "Resaltado",
      references: "Variables referenciadas",
      nestedReferences: "Todas las variables necesarias",
      secretsUsed: "Secretos usados",
      unresolved: "Referencias sin resolver",
      style: "Estilo",
      lines: "Líneas",
      paragraphs: "Párrafos",
      words: "Palabras",
      characters: "Caracteres",
      nonSpaceCharacters: "Caracteres sin espacios",
      links: "Enlaces",
      tables: "Tablas",
      listItems: "Elementos de lista",
      readingTime: "Tiempo de lectura",
      source: "Origen",
      format: "Formato",
      size: "Tamaño",
      resolution: "Resolución",
      aspectRatio: "Relación de aspecto",
      alt: "Texto alternativo",
      link: "Enlace",
      runbook: "Runbook",
      cloudPath: "Ruta en la nube",
      status: "Estado",
      blocks: "Bloques",
      variables: "Variables",
      nestedRunbooks: "Runbooks incrustados",
      overrides: "Variables sobrescritas",
      outputSize: "Tamaño de salida (valores propios)",
      overriddenOutputSize: "Tamaño de salida (sobrescrito)",
      sizeDifference: "Diferencia",
      blocksInSection: "Bloques hasta el siguiente divisor",
      key: "Clave",
      valueSize: "Tamaño escrito",
      resolvedSize: "Tamaño resuelto",
      blanks: "Huecos por rellenar",
      usedBy: "Usada por",
      options: "Cantidad",
      selected: "Seleccionada",
      longestOption: "Longitud máxima",
      optionsSize: "Tamaño total",
      optionsWithReferences: "Con referencias",
      name: "Nombre",
      enums: "Enums",
      secrets: "Secretos",
      unusedVariables: "Sin usar",
      emptyOrUnresolved: "Vacías o sin resolver",
      valuesSize: "Tamaño total",
      collapsed: "Plegada",
      nameSource: "Origen del nombre",
      location: "Ubicación",
      openInTab: "Abierto en una pestaña",
      runbookUses: "Usa",
      runbookUsedBy: "Usado por",
      openInTabs: "Abiertos en pestañas",
      fileName: "Nombre de archivo",
      provider: "Proveedor",
      folders: "Carpetas",
      runbooks: "Libros",
    },
  },
  runbookBlock: {
    changeSource: "Dónde está el runbook",
    labelPlaceholder: "Etiqueta o ruta del runbook",
    pathPlaceholder: "carpeta/runbook.json",
    parentFolder: "Volver a la carpeta anterior",
    unresolvedLabel: `Ningún runbook de tu biblioteca coincide con ${MessageSlot.LABEL}.`,
    emptyLabel: "Escribe la etiqueta o la ruta de un runbook de tu biblioteca.",
    emptyPath: "Escribe la ruta de un runbook en la nube.",
    choiceStats: (size, blocks, variables) =>
      [
        size,
        blocks > 0 && `${blocks} ${blocks === 1 ? "bloque" : "bloques"}`,
        variables > 0 &&
          `${variables} ${variables === 1 ? "variable" : "variables"}`,
      ]
        .filter(Boolean)
        .join(` ${MIDDLE_DOT} `),
    noSource: "Aquí no hay ningún runbook incrustado.",
    loading: "Cargando el runbook...",
    missing: "No se encontró ningún runbook en esta ruta.",
    error: "No se pudo cargar el runbook.",
    signedOut: (provider) =>
      `Inicia sesión en ${provider} para cargar este runbook.`,
    signIn: "Iniciar sesión",
    unlock: "Desbloquear",
    refresh: "Cargarlo de nuevo",
    open: "Abrir el runbook",
    collapse: "Contraer el runbook",
    expand: "Expandir el runbook",
    circular:
      "Este runbook se incrusta a sí mismo, así que no se vuelve a mostrar aquí.",
    tooDeep: "Este runbook está anidado demasiado profundo para mostrarse.",
    empty: "Este runbook está vacío.",
    noVariables: "Este runbook no tiene variables.",
    showVariables: "Mostrar sus variables",
    showBlocks: "Mostrar sus bloques",
    resetOverride: "Usar el valor del propio runbook",
  },
  command: {
    emptyPreview: "comando vacío",
    copy: "Copiar comando",
    changeLanguage: "Cambiar el lenguaje del editor",
    showEditor: "Mostrar editor",
    hideEditor: "Ocultar editor",
    showMoreLines: "Mostrar más líneas",
    showFewerLines: "Mostrar menos",
    copiedUnresolved: (parts) =>
      `Copiado con ${parts} ${parts === 1 ? "parte sin resolver" : "partes sin resolver"}`,
    showUnresolved: "Mostrar lo que no se resolvió",
    copiedEncrypted: (values) =>
      `Copiado con ${values} ${values === 1 ? "valor cifrado" : "valores cifrados"}`,
    unlockEncrypted: "Desbloquea el libro para copiar los valores reales",
    placeholder: "ssh {USUARIO}@{HOST}",
    extractVariable: "Extraer en una variable",
    inlineVariable: "Insertar el valor de la variable",
    escapeVariable: "Escapar la referencia",
    unescapeVariable: "Quitar el escape de la referencia",
    goToDefinition: "Ir a la definición",
    goToDefinitionBinding: (binding) => `(${binding})`,
    goToDefinitionTitle: (key) =>
      `Cambia a la vista de variables de este runbook y resalta '${key}'.`,
    goToEmbeddedDefinitionTitle: (key, runbook) =>
      `Sale de esta pestaña hacia el runbook '${runbook}' y resalta '${key}' en su vista de variables.`,
    editVariable: "Editar",
    editVariableTitle: (key) => `Cambia la clave y el valor de '${key}'.`,
    editValueTitle: (key) => `Cambia el valor de '${key}'.`,
    fillBlank: "Rellenar aquí",
    fillBlankTitle: (param) =>
      `Agrega '${param}=' a esta referencia en el comando y escribe ahí su valor.`,
    pickSourceTitle: (key) =>
      `Elige '${key}' para editarla o ir a su definición.`,
    derivedFrom: "de",
  },
  note: {
    styleLabel: {
      [NoteStyle.HEADING]: "título",
      [NoteStyle.SUBHEADING]: "subtítulo",
      [NoteStyle.BODY]: "cuerpo",
    },
    stylePlaceholder: {
      [NoteStyle.HEADING]: "Sección de título...",
      [NoteStyle.SUBHEADING]: "Sección de subtítulo...",
      [NoteStyle.BODY]: "Sección de cuerpo...",
    },
    sectionCount: (count) => (count === 1 ? "1 bloque" : `${count} bloques`),
    followLink: "Seguir enlace",
    followLinkBinding: (binding: string) => `(${binding})`,
    formatToolbar: "Formato",
    format: {
      [NoteFormat.BOLD]: "Negrita",
      [NoteFormat.ITALIC]: "Cursiva",
      [NoteFormat.STRIKETHROUGH]: "Tachado",
      [NoteFormat.CODE]: "Código en línea",
      [NoteFormat.NUMBERED_LIST]: "Lista numerada",
      [NoteFormat.BULLETED_LIST]: "Lista con viñetas",
      [NoteFormat.CLEAR]: "Borrar formato",
    },
  },
  image: {
    dropHint: "Suelta una imagen aquí, o pégala",
    choose: "Elegir una imagen",
    urlPlaceholder: "https://ejemplo.com/imagen.png",
    addUrl: "Añadir",
    viewFullscreen: "Ver a pantalla completa",
    download: "Descargar imagen",
    previous: "Imagen anterior",
    next: "Imagen siguiente",
    position: (index, total) => `${index} / ${total}`,
    showImage: (index, total) => `Mostrar la imagen ${index} de ${total}`,
    actions: "Acciones de la imagen",
    replace: "Reemplazar imagen",
    remove: "Eliminar imagen",
    emptyReadOnly: "Sin imagen",
    loadFailed: "No se pudo cargar esta imagen.",
    notAnImage: "Ese archivo no es una imagen.",
    invalidUrl: "Escribe una dirección de imagen http o https.",
    readFailed: "No se pudo leer esa imagen.",
    downloadFailed:
      "No se pudo descargar esa imagen. Una imagen enlazada solo se puede guardar si el sitio que la aloja lo permite.",
    tooLarge: (limit) => `Las imágenes deben pesar menos de ${limit}.`,
  },
  exportModal: {
    title: "Exportar",
    cloudTitle: `Exportar a ${MessageSlot.PROVIDER}`,
    destinationLabel: "Destino",
    formatLabel: "Formato",
    filenameLabel: "Nombre del archivo",
    folderLabel: "Carpeta",
    changeFolder: "Cambiar",
    chooseFolder: "Elige una carpeta donde guardar.",
    selectFolder: "Guardar aquí",
    confirm: "Exportar",
    savingTo: (provider) => `Guardando en ${provider}${ELLIPSIS}`,
    savedTo: (provider) => `Guardado en ${provider}`,
    exportError: "La exportación falló. Inténtalo de nuevo.",
    tryAgain: "Intentar de nuevo",
  },
  pasteModal: {
    title: "Pegar Libro",
    message: "Pega el JSON del libro para crear uno nuevo.",
    error: "Eso no parece un JSON de libro válido.",
  },
  destinationModal: {
    title: "Importar",
    message: "Elige desde dónde importar un libro.",
    local: "Este dispositivo",
  },
  vaultModal: {
    title: {
      [VaultPrompt.CREATE]: "Protege tus secretos",
      [VaultPrompt.UNLOCK]: "Desbloquea tus secretos",
      [VaultPrompt.CHANGE]: "Cambia tu frase de contraseña",
    },
    message: {
      [VaultPrompt.CREATE]: "Elige una frase de contraseña para este libro.",
      [VaultPrompt.UNLOCK]:
        "Introduce la frase de contraseña de este libro para descifrar sus valores secretos.",
      [VaultPrompt.CHANGE]:
        "Todos los secretos de este libro se vuelven a cifrar con la nueva frase de contraseña.",
    },
    unlockFileMessage: (filename) =>
      `\`${filename}\` contiene secretos cifrados con otra frase de contraseña. Introdúcela para abrirlos.`,
    batchMessage: (pending, skipAllLabel) =>
      pending === 1
        ? `Queda **1** libro bloqueado más en esta importación. Si comparte esta frase de contraseña, se abre sin preguntar; **${skipAllLabel}** también lo deja cifrado.`
        : `Quedan **${pending}** libros bloqueados más en esta importación. Los que comparten esta frase de contraseña se abren sin preguntar; **${skipAllLabel}** los deja todos cifrados.`,
    submit: {
      [VaultPrompt.CREATE]: "Cifrar secretos",
      [VaultPrompt.UNLOCK]: "Desbloquear",
      [VaultPrompt.CHANGE]: "Cambiar frase de contraseña",
    },
    fieldLabel: {
      [VaultPrompt.CREATE]: {
        [VaultField.CURRENT]: "Frase de contraseña",
        [VaultField.NEXT]: "Frase de contraseña",
        [VaultField.CONFIRM]: "Repite la frase de contraseña",
      },
      [VaultPrompt.UNLOCK]: {
        [VaultField.CURRENT]: "Frase de contraseña",
        [VaultField.NEXT]: "Frase de contraseña",
        [VaultField.CONFIRM]: "Repite la frase de contraseña",
      },
      [VaultPrompt.CHANGE]: {
        [VaultField.CURRENT]: "Frase de contraseña actual",
        [VaultField.NEXT]: "Nueva frase de contraseña",
        [VaultField.CONFIRM]: "Repite la nueva frase de contraseña",
      },
    },
    reveal: "Mostrar frase de contraseña",
    hide: "Ocultar frase de contraseña",
    skip: "Ahora no",
    skipOne: "Omitir este",
    skipAll: "Omitir todos",
    working: `Derivando clave${ELLIPSIS}`,
    errors: {
      [VaultError.TOO_SHORT]: `Usa al menos ${VaultConfig.MIN_PASSPHRASE_LENGTH} caracteres.`,
      [VaultError.MISMATCH]: "Las dos frases de contraseña no coinciden.",
      [VaultError.UNCHANGED]: "La nueva frase de contraseña es la que ya usas.",
      [VaultError.WRONG_PASSPHRASE]: "Esa frase de contraseña no funcionó.",
    },
    footnote: {
      [VaultPrompt.CREATE]:
        "Guárdala en un lugar seguro: **una frase de contraseña perdida no se puede recuperar**.",
      [VaultPrompt.UNLOCK]:
        "Tu frase de contraseña nunca sale de este navegador y se olvida al cerrar la pestaña.",
      [VaultPrompt.CHANGE]:
        "Guarda la nueva en un lugar seguro: **una frase de contraseña perdida no se puede recuperar**.",
    },
  },
  cloudModal: {
    importTitle: `Importar desde ${MessageSlot.PROVIDER}`,
    changeProvider: "Cambiar de proveedor",
    signInPrompt: (provider) =>
      `Inicia sesión en ${provider} para explorar y administrar tus runbooks allí.`,
    signInOneDrive: "Iniciar sesión con Microsoft",
    signInGoogleDrive: "Iniciar sesión con Google",
    signOut: "Cerrar sesión",
    signedInAs: (account) => `Sesión iniciada como ${account}`,
    refresh: "Actualizar",
    emptyFiles: "Aún no hay nada guardado en esta carpeta.",
    emptyFolders: "Aún no hay carpetas aquí.",
    columnName: "Nombre",
    columnModified: "Modificado",
    columnSize: "Tamaño",
    folderItemCount: (count) =>
      count === 1 ? "1 elemento" : `${count} elementos`,
    sortAscending: (column) => `Ordenar por ${column}, ascendente`,
    sortDescending: (column) => `Ordenar por ${column}, descendente`,
    searchFilesPlaceholder: "Buscar archivos y carpetas",
    searchFoldersPlaceholder: "Buscar carpetas",
    noResultsFiles: "Ningún archivo o carpeta coincide con tu búsqueda.",
    noResultsFolders: "Ninguna carpeta coincide con tu búsqueda.",
    navigateBack: "Atrás",
    navigateForward: "Adelante",
    openFolderAction: (name) => `Abrir ${name}`,
    newFolder: "Nueva carpeta",
    folderNamePlaceholder: "Nombre de la carpeta",
    createFolder: "Crear carpeta",
    cancelNewFolder: "Cancelar nueva carpeta",
    importAction: (filename) => `Importar ${filename}`,
    entryActions: "Más acciones",
    selectRow: (name) => `Seleccionar ${name}`,
    deselectRow: (name) => `Deseleccionar ${name}`,
    selectAll: "Seleccionar todo",
    deselectAll: "Deseleccionar todo",
    clearSelection: "Quitar la selección",
    importFiles: "Importar archivos",
    rename: "Renombrar",
    edit: "Editar",
    duplicate: (count) =>
      count === 1 ? "Duplicar" : `Duplicar ${count} elementos`,
    download: (count) =>
      count === 1 ? "Descargar" : `Descargar ${count} elementos`,
    delete: (count) =>
      count === 1 ? "Eliminar" : `Eliminar ${count} elementos`,
    saveName: "Guardar nombre",
    cancelRename: "Cancelar renombrado",
    namePlaceholder: "Nombre del archivo",
    editTitle: (path) => `Editando \`${path}\``,
    editHint:
      "Al guardar, los cambios se escriben directamente en el archivo de la nube.",
    signInError: "No se pudo iniciar sesión. Inténtalo de nuevo.",
    genericError: "Algo salió mal. Inténtalo de nuevo.",
    invalidFileError: "Ese archivo no parece un JSON de libro válido.",
    invalidJsonError:
      "Esto no es un JSON válido, así que todavía no se puede guardar.",
    readError: "No se pudo abrir el archivo. Inténtalo de nuevo.",
    saveError: "No se pudo guardar el archivo. Inténtalo de nuevo.",
    renameError: "No se pudo renombrar el archivo. Inténtalo de nuevo.",
    duplicateError: "No se pudo duplicar el archivo. Inténtalo de nuevo.",
    downloadError: "No se pudo descargar el archivo. Inténtalo de nuevo.",
    deleteError: "No se pudo eliminar el archivo. Inténtalo de nuevo.",
    renameFolderError: "No se pudo renombrar la carpeta. Inténtalo de nuevo.",
    duplicateFolderError: "No se pudo duplicar la carpeta. Inténtalo de nuevo.",
    downloadFolderError: "No se pudo descargar la carpeta. Inténtalo de nuevo.",
    deleteFolderError: "No se pudo eliminar la carpeta. Inténtalo de nuevo.",
    downloadEntriesError:
      "No se pudieron descargar los elementos seleccionados. Inténtalo de nuevo.",
    createFolderError: "No se pudo crear la carpeta. Inténtalo de nuevo.",
    nameTakenError: (filename) => `${filename} ya existe en esta carpeta.`,
  },
  alert: {
    defaultTitle: "Aviso",
  },
  confirm: {
    defaultTitle: "Confirmar",
  },
  cloudConflict: {
    title: (filename) => `\`${filename}\` cambió en la nube`,
    message: (provider) =>
      `Alguien guardó este libro en ${provider} después de la última vez que lo hiciste tú. A la izquierda está la copia de ${provider} y a la derecha la tuya: edítala para quedarte con lo que quieras de ambas (la flecha junto a un cambio toma el lado de ${provider}) y luego guarda.`,
    cloudSide: (provider) => `En ${provider}`,
    localSide: "La tuya",
    useCloud: (provider) => `Usar la versión de ${provider}`,
    keepMine: "Guardar la mía",
    invalidError:
      "Esto no es un JSON de libro válido, así que todavía no se puede guardar.",
  },
  dialogs: {
    overwriteTitle: "Sobrescribir Libro",
    overwriteConfirm: "Sobrescribir",
    overwriteMessage: (filename, existingName) =>
      `\`${filename}\` coincide con un libro que ya tienes.\n\nImportarlo **sobrescribirá** \`${existingName}\`.`,
    overwriteCloudFileTitle: "Sobrescribir Libro de la Nube",
    overwriteCloudFileConfirm: "Sobrescribir",
    overwriteCloudFileMessage: (filename) =>
      `\`${filename}\` ya existe en la carpeta seleccionada.\n\nExportar reemplazará su contenido, y **esto no se puede deshacer**.`,
    importFailedTitle: "Formato Inválido",
    importFailed: (count) =>
      count === 1
        ? "No se pudo importar **1 archivo** porque su formato no se reconoce."
        : `No se pudieron importar **${count} archivos** porque sus formatos no se reconocen.`,
    exportLibraryFailedTitle: "Error al Exportar",
    exportLibraryFailed:
      "No se pudo crear el zip porque no se pudo leer un libro. Inténtalo de nuevo.",
    pastedRunbook: "Libro pegado",
    resetTitle: "Resetear Espacio de Trabajo",
    resetConfirm: "Resetear",
    resetMessage:
      "¿Eliminar **todas las variables, bloques, libros y preferencias**? Esto no se puede deshacer.",
    clearLibraryTitle: "Eliminar Todos los Libros",
    clearLibraryConfirm: "Eliminar todo",
    clearLibraryMessage:
      "¿Eliminar **todos los libros** de la biblioteca? Esto no se puede deshacer.",
    deleteFolderTitle: "Eliminar Carpeta",
    deleteFolderConfirm: "Eliminar",
    deleteFolderMessage: (name) =>
      `¿Eliminar \`${name}\` y todo su contenido? **Esto no se puede deshacer.**`,
    nameTakenTitle: "Nombre Ya Usado",
    nameTakenConfirm: "Usar este nombre",
    folderNameTakenMessage: (name, numbered) =>
      `Ya hay una carpeta llamada \`${name}\` aquí.\n\n¿Usar \`${numbered}\` en su lugar?`,
    runbookNameTakenMessage: (name, numbered) =>
      `Esa carpeta ya tiene un libro llamado \`${name}\`.\n\n¿Usar \`${numbered}\` en su lugar?`,
    deleteRunbookTitle: "Eliminar Libro",
    deleteRunbookConfirm: "Eliminar",
    deleteRunbookMessage: (label) =>
      `¿Eliminar \`${label}\`? **Esto no se puede deshacer.**`,
    deleteUnsavedRunbookMessage: (label) =>
      `\`${label}\` tiene cambios que nunca se guardaron en la nube. ¿Eliminarlo de todos modos? **Esos cambios no se pueden recuperar.**`,
    deleteCloudFileTitle: "Eliminar Libro de la Nube",
    deleteCloudFileConfirm: "Eliminar",
    deleteCloudFileMessage: (filename) =>
      `¿Eliminar \`${filename}\` de tu carpeta en la nube?\n\nTu proveedor lo guarda un tiempo en la _Papelera de reciclaje_, así que todavía puedes restaurarlo desde ahí.`,
    deleteCloudFolderTitle: "Eliminar Carpeta de la Nube",
    deleteCloudFolderConfirm: "Eliminar",
    deleteCloudFolderMessage: (name) =>
      `¿Eliminar la carpeta \`${name}\`?\n\nTu proveedor guarda un tiempo los elementos eliminados en la _Papelera de reciclaje_, así que todavía puedes restaurarlos desde ahí.`,
    deleteCloudEntriesTitle: "Eliminar Elementos de la Nube",
    deleteCloudEntriesConfirm: "Eliminar",
    deleteCloudEntriesMessage: (names) =>
      `¿Eliminar estos ${names.length} elementos de tu carpeta en la nube?\n${codeBulletList(names, andMore)}\n\nTu proveedor guarda un tiempo los elementos eliminados en la _Papelera de reciclaje_, así que todavía puedes restaurarlos desde ahí.`,
    duplicateCloudEntriesTitle: "Duplicar Elementos de la Nube",
    duplicateCloudEntriesConfirm: "Duplicar",
    duplicateCloudEntriesMessage: (names) =>
      `¿Hacer una copia de estos ${names.length} elementos en tu carpeta en la nube?\n${codeBulletList(names, andMore)}\n\nCada copia se añade junto al original, y una carpeta se copia con todo lo que contiene.`,
    importCloudFilesTitle: "Importar Archivos de la Nube",
    importCloudFilesConfirm: "Importar",
    importCloudFilesMessage: (names) =>
      `¿Importar estos ${names.length} archivos a tu biblioteca?\n${codeBulletList(names, andMore)}\n\nCada uno se añade como su propio runbook y queda vinculado a su archivo en la nube, así que los cambios posteriores se envían de vuelta a él.`,
    downloadCloudEntriesTitle: "Descargar Elementos de la Nube",
    downloadCloudEntriesConfirm: "Descargar",
    downloadCloudEntriesMessage: (names) =>
      `¿Descargar estos ${names.length} elementos de tu carpeta en la nube?\n${codeBulletList(names, andMore)}\n\nSe guardan juntos en un único archivo _.zip_, y una carpeta se descarga con todo lo que contiene.`,
    signOutCloudTitle: "Cerrar Sesión",
    signOutCloudConfirm: "Cerrar Sesión",
    signOutCloudMessage:
      "¿Cerrar sesión de esta cuenta? Tus libros **seguirán en la nube**, y puedes volver a iniciar sesión cuando quieras.",
    discardCloudEditTitle: "Descartar cambios",
    discardCloudEditConfirm: "Descartar",
    discardCloudEditMessage: (filename) =>
      `¿Cerrar el editor sin guardar? Se perderán tus **cambios sin guardar** en \`${filename}\`.`,
    replaceImageTitle: "Reemplazar imagen",
    replaceImageConfirm: "Reemplazar",
    replaceImageMessage:
      "Este bloque ya contiene una imagen. Al reemplazarla **se descarta la actual**.",
    inlineReferencesTitle: "Insertar en Todas las Referencias",
    inlineReferencesConfirm: "Insertar",
    inlineReferencesMessage: (key) =>
      `¿Escribir el contenido de \`${key}\` en lugar de cada referencia a ella, en los comandos y en los valores de otras variables? **Esto no se puede deshacer.**`,
    inlineManyReferencesMessage: (keys) =>
      `¿Escribir el contenido de estas ${keys.length} variables en lugar de cada referencia a ellas, en los comandos y en los valores de otras variables?\n${codeBulletList(keys, andMore)}\n\n**Esto no se puede deshacer.**`,
  },
  notices: {
    save: {
      [SaveOutcome.LOCAL]: () => "CommandPad guarda mientras trabajas.",
      [SaveOutcome.SAVING]: (provider) => `Guardando en ${provider}${ELLIPSIS}`,
      [SaveOutcome.SAVED]: (provider) => `Guardado en ${provider}`,
      [SaveOutcome.UP_TO_DATE]: () => "Ya está al día",
      [SaveOutcome.UPDATED]: (provider) => `Actualizado desde ${provider}`,
      [SaveOutcome.SIGNED_OUT]: (provider) => `Sesión cerrada en ${provider}`,
      [SaveOutcome.FAILED]: (provider) => `No se pudo guardar en ${provider}`,
    },
    copied: {
      [CopiedContent.PATH]: "Ruta copiada al portapapeles",
      [CopiedContent.MARKDOWN]: "Libro copiado como Markdown",
      [CopiedContent.NOTE]: "Nota copiada al portapapeles",
      [CopiedContent.OPTION]: "Opción copiada al portapapeles",
    },
    copyFailed: "No se pudo copiar al portapapeles",
    blocksCopied: (count, tabLabel) =>
      count === 1
        ? `Se copió 1 bloque a ${tabLabel}`
        : `Se copiaron ${count} bloques a ${tabLabel}`,
  },
  quickOpen: {
    placeholder: (commandPrefix) =>
      `Buscar libros, o escribe ${commandPrefix} para acciones`,
    commands: {
      [PaletteCommand.NEW_RUNBOOK]: "Nuevo libro",
      [PaletteCommand.NEW_FOLDER]: "Nueva carpeta",
      [PaletteCommand.IMPORT_RUNBOOKS]: "Importar libros",
      [PaletteCommand.PASTE_RUNBOOK]: "Pegar el JSON de un libro",
      [PaletteCommand.SEARCH_LIBRARY]: "Buscar en los libros",
      [PaletteCommand.TOGGLE_MODE]: "Alternar modo lectura",
      [PaletteCommand.TOGGLE_FOLDING]: "Plegar o desplegar todo",
      [PaletteCommand.TOGGLE_VARIABLES_VIEW]: "Alternar editor de variables",
      [PaletteCommand.TOGGLE_SOURCE_VIEW]: "Alternar vista de código fuente",
      [PaletteCommand.TOGGLE_SIDEBAR]: "Alternar barra lateral",
      [PaletteCommand.MOVE_SIDEBAR]: "Mover la barra lateral al otro lado",
      [PaletteCommand.TOGGLE_THEME]: "Alternar tema claro / oscuro",
      [PaletteCommand.TOGGLE_MINIMAP]: "Alternar minimapa",
      [PaletteCommand.MOVE_MINIMAP]: "Mover el minimapa al otro lado",
      [PaletteCommand.TOGGLE_SPELLCHECK]: "Alternar corrector ortográfico",
      [PaletteCommand.OPEN_SETTINGS]: "Abrir configuración",
    },
  },
  keybindings: {
    [KeyBinding.TOGGLE_MODE]: "Alternar modo lectura / edición",
    [KeyBinding.ESCAPE]: "Limpiar selección de bloques / cerrar diálogos",
    [KeyBinding.SAVE_RUNBOOK]:
      "Guardar el libro en el archivo de la nube al que está vinculado",
    [KeyBinding.NEW_TAB]: "Abrir una nueva pestaña",
    [KeyBinding.CLOSE_TAB]: "Cerrar la pestaña activa",
    ...mapTabKeybindings((position) => `Ir a la pestaña ${position}`),
    [KeyBinding.QUICK_OPEN]:
      "Buscar en la biblioteca y abrir un libro, o ejecutar una acción",
    [KeyBinding.COMMAND_PALETTE]:
      "Abrir la búsqueda rápida lista para ejecutar una acción",
    [KeyBinding.SEARCH_LIBRARY]: "Buscar en el texto de todos los libros",
    [KeyBinding.FOCUS_RUNBOOK]: "Seleccionar libro activo",
    [KeyBinding.NAVIGATE_RUNBOOKS]:
      "Navegar libros con el libro activo seleccionado",
    [KeyBinding.IMPORT_RUNBOOK]: "Abrir el diálogo de importación de libro",
    [KeyBinding.NEW_FOLDER]: "Crear una carpeta en la biblioteca",
    [KeyBinding.PASTE_RUNBOOK]:
      "Abrir el diálogo para pegar el JSON de un libro",
    [KeyBinding.EXPORT]: "Abrir el diálogo de exportación",
    [KeyBinding.DELETE_RUNBOOK]: "Eliminar el libro enfocado de la biblioteca",
    [KeyBinding.DELETE_ACTIVE_RUNBOOK]:
      "Eliminar el libro activo de la biblioteca",
    [KeyBinding.TOGGLE_EDITORS]:
      "Alternar todos los bloques, o todas las secciones en el editor de variables",
    [KeyBinding.TOGGLE_VARIABLES_VIEW]:
      "Cambiar entre los bloques y el editor de variables",
    [KeyBinding.TOGGLE_SOURCE_VIEW]:
      "Cambiar entre los bloques y el archivo fuente del libro",
    [KeyBinding.TOGGLE_SIDEBAR]: "Contraer o expandir la barra lateral",
    [KeyBinding.MOVE_SIDEBAR]: "Mover la barra lateral al otro lado",
    [KeyBinding.TOGGLE_THEME]: "Cambiar entre el tema claro y el oscuro",
    [KeyBinding.TOGGLE_MINIMAP]: "Mostrar u ocultar el minimapa",
    [KeyBinding.MOVE_MINIMAP]: "Mover el minimapa al otro lado",
    [KeyBinding.TOGGLE_SPELLCHECK]:
      "Activar o desactivar el corrector ortográfico en las notas",
    [KeyBinding.OPEN_SETTINGS]: "Abrir la configuración",
    [KeyBinding.MULTISELECT_BLOCKS]: "Selección múltiple de bloques",
    [KeyBinding.SELECT_ALL]:
      "Seleccionar todos los bloques, o todas las filas en el editor de variables",
    [KeyBinding.INVERT_SELECTION]:
      "Seleccionar lo que no está seleccionado y deseleccionar el resto",
    [KeyBinding.DUPLICATE_BLOCK]: "Duplicar bloques seleccionados",
    [KeyBinding.DELETE_BLOCK]: "Eliminar bloques seleccionados",
    [KeyBinding.OPEN_LINK]: "Abrir enlace de nota en una pestaña nueva",
    [KeyBinding.GO_TO_DEFINITION]:
      "Ir a la definición de una variable (editor de código)",
    [KeyBinding.NOTE_BOLD]:
      "Poner en negrita el texto seleccionado (texto de nota)",
    [KeyBinding.NOTE_ITALIC]:
      "Poner en cursiva el texto seleccionado (texto de nota)",
    [KeyBinding.NOTE_STRIKETHROUGH]:
      "Tachar el texto seleccionado (texto de nota)",
    [KeyBinding.NOTE_CODE]:
      "Envolver el texto seleccionado en comillas invertidas (texto de nota)",
    [KeyBinding.NOTE_NUMBERED_LIST]:
      "Convertir las líneas seleccionadas en una lista numerada (texto de nota)",
    [KeyBinding.NOTE_BULLETED_LIST]:
      "Convertir las líneas seleccionadas en una lista con viñetas (texto de nota)",
    [KeyBinding.WRAP_SELECTION]:
      "Envolver el texto seleccionado en el par escrito (cualquier campo de texto)",
    [KeyBinding.SUBMIT_EDITOR]: "Guardar / crear desde un editor de código",
  },
  settings: {
    title: "Configuración",
    defaultTag: "(predeterminado)",
    categories: {
      [SettingsCategory.APPEARANCE]: "Apariencia",
      [SettingsCategory.EDITOR]: "Editor",
      [SettingsCategory.KEYBOARD]: "Atajos de teclado",
      [SettingsCategory.WORKSPACE]: "Espacio de trabajo",
    },
    theme: {
      title: "Tema",
      description:
        "El esquema de colores de toda la app. Seguir al sistema lo cambia junto con tu dispositivo.",
      options: {
        [ThemeSetting.DARK]: "Oscuro",
        [ThemeSetting.LIGHT]: "Claro",
        [ThemeSetting.SYSTEM]: "Sistema",
      },
    },
    language: {
      title: "Idioma",
      description:
        "El idioma de la interfaz. El contenido de tus libros nunca se traduce.",
    },
    commandLanguage: {
      title: "Lenguaje predeterminado de los comandos",
      description:
        "El lenguaje con el que empieza un bloque de comando nuevo. Los comandos existentes y los libros importados conservan el suyo.",
    },
    variableLanguage: {
      title: "Lenguaje predeterminado de las variables",
      description:
        "El lenguaje con el que empieza el valor de una variable de texto nueva. Las variables existentes y los libros importados conservan el suyo.",
    },
    tabWidth: {
      title: "Ancho de la tabulación",
      description:
        "Cuántas columnas ocupa una tabulación en los comandos, los valores de las variables y las notas.",
      value: (columns) => (columns === 1 ? "1 columna" : `${columns} columnas`),
    },
    commandPrompt: {
      title: "Prompt de los comandos",
      description: `Muestra el ${COMMAND_PROMPT_PREFIX} delante de la primera línea del editor de un comando.`,
    },
    clampLines: {
      title: "Límite de los comandos largos",
      description:
        "Cuántas líneas muestra un comando o el valor de una variable antes de plegar el resto.",
      value: (lines) => `${lines} líneas`,
    },
    pinnedHeadings: {
      title: "Títulos fijados",
      description: "Cuántos títulos se quedan arriba mientras te desplazas.",
      value: (count) =>
        count === 0 ? "Ninguno" : count === 1 ? "1 título" : `${count} títulos`,
    },
    variableSplit: {
      title: "División de las variables",
      description:
        "Cómo reparte una fila de variable su ancho entre la clave y el valor.",
      value: (keyPercent, valuePercent) =>
        `Clave ${keyPercent}% ${MIDDLE_DOT} Valor ${valuePercent}%`,
    },
    spellcheck: {
      title: "Corrector ortográfico",
      description:
        "Subraya las palabras mal escritas mientras escribes una nota.",
    },
    minimap: {
      title: "Minimapa",
      description:
        "Muestra una miniatura del contenido en lugar de la barra de desplazamiento, en los bloques, el editor de variables y la vista de código fuente.",
    },
    minimapSide: {
      title: "Lado del minimapa",
      description: "El borde del contenido en el que se sitúa el minimapa.",
      options: {
        [PanelSide.LEFT]: "Izquierda",
        [PanelSide.RIGHT]: "Derecha",
      },
    },
    keyboard: {
      search: "Buscar atajos",
      noMatch: "Ningún atajo coincide con tu búsqueda.",
      resetAll: "Restablecer todos",
      resetAllTitle: "¿Restablecer todos los atajos?",
      resetAllMessage:
        "Cada atajo vuelve a su valor **predeterminado**, y se quitan los que añadiste.",
      actions: "Acciones del atajo",
      change: "Cambiar atajo",
      reset: "Restablecer predeterminado",
      remove: "Quitar atajo",
      unbound: "Sin asignar",
      modified: (defaultLabel) => `Cambiado desde ${defaultLabel}`,
      modifiedFromUnbound: "Añadido por ti",
      recording: "Pulsa las teclas",
      accept: "Aceptar atajo",
      recordingHint: (accept, cancel) =>
        `${accept} para aceptar, ${cancel} para cancelar`,
      conflict: (action) =>
        `Ya lo usa "${action}". Al aceptar, pasa a esta acción.`,
    },
    quickOpenRecents: {
      title: "Libros recientes en la apertura rápida",
      description:
        "Cuántos de los libros que abriste por última vez lista primero la apertura rápida.",
      value: (count) =>
        count === 0 ? "Ninguno" : count === 1 ? "1 libro" : `${count} libros`,
    },
    dangerZone: "Zona de peligro",
    reset: {
      title: "Resetear espacio de trabajo",
      description:
        "Elimina todas las pestañas, libros, variables y preferencias guardadas en este navegador. No se puede deshacer.",
      action: "Resetear espacio de trabajo",
    },
  },
  footer: {
    privacy: "Privacidad",
    terms: "Términos",
  },
  home: {
    meta: {
      openApp: "Abrir app",
    },
    hero: {
      eyebrow: "Libros de comandos con variables",
      title: "Escribe los comandos una vez. Reutilízalos en todas partes.",
      subtitle:
        "Define tus variables una sola vez, referéncialas en cada comando y copia comandos totalmente resueltos con un clic. Sin servidor, sin cuentas, todo se queda en tu navegador.",
      primaryCta: "Abrir CommandPad",
      secondaryCta: "Ver la documentación",
    },
    demo: {
      title: "Míralo en acción",
      hint: "Cambia un valor abajo y observa cómo cada comando se actualiza en vivo.",
    },
    features: {
      title: "Por qué no vas a querer soltarlo",
      subtitle: "Una herramienta pequeña para una molestia de todos los días.",
      items: [
        {
          title: "Cámbialo una vez",
          body: "Actualiza un host o una versión en un solo sitio. Cada comando que lo menciona se pone al día.",
        },
        {
          title: "Copia y ejecuta",
          body: "Cada `{VARIABLE}` se resuelve mientras escribes: lo que copias es el comando real.",
        },
        {
          title: "Se lee como una guía",
          body: "Notas en Markdown y separadores entre comandos, para que un libro siga teniendo sentido meses después.",
        },
        {
          title: "Todo en tu equipo",
          body: "Sin backend, sin cuenta, sin analíticas. Todo vive en tu navegador.",
        },
        {
          title: "Sin estorbarte",
          body: "Pestañas, reordenar arrastrando, modo lectura, atajos, tema claro y oscuro. Detalles que simplemente funcionan.",
        },
        {
          title: "Tuyo para llevar",
          body: "Exporta a JSON, Markdown o texto plano y vuelve a cargarlo donde quieras.",
        },
      ],
    },
    closing: {
      title: "¿Listo para crear tu primer libro?",
      body: "CommandPad funciona por completo en tu navegador. Nada que instalar, nada que registrar.",
      cta: "Abrir CommandPad",
    },
  },
  privacy: {
    title: "Política de Privacidad",
    updated: "Última actualización: 21 de septiembre de 2026",
    intro:
      "CommandPad es una aplicación del lado del cliente que funciona por completo en tu navegador. Esta política explica qué datos maneja la app y, más importante aún, cuáles no.",
    sections: [
      {
        heading: "La versión corta",
        paragraphs: [
          "CommandPad no tiene servidor backend, ni cuentas de usuario, ni analítica o seguimiento. La app no recopila, transmite ni vende ninguno de tus datos. Todo lo que creas se queda en tu dispositivo, salvo que elijas sincronizar un libro con tu propia cuenta de OneDrive o Google Drive.",
        ],
      },
      {
        heading: "Qué datos se almacenan",
        paragraphs: [
          "Todos los datos que introduces, como variables, comandos, notas y libros, se guardan localmente en tu navegador para que tu trabajo siga ahí cuando vuelvas.",
        ],
        bullets: `* **localStorage** guarda tus preferencias (tema, idioma, disposición) y metadatos ligeros de las pestañas.
* **IndexedDB** guarda el contenido real de los libros (tus variables y bloques de comandos).`,
      },
      {
        heading: "Imágenes",
        paragraphs: [
          "Un bloque de imagen guarda una imagen de dos formas posibles, y ninguna de ellas sube nada. **No hay servidor de imágenes, ni punto de subida, ni alojamiento de imágenes operado por nosotros.**",
        ],
        bullets: `* Una imagen **adjunta** (arrastrada, pegada o elegida con el selector de archivos) la lee tu navegador en tu propio dispositivo y se guarda como texto dentro del libro, junto al resto de su contenido. El archivo nunca se envía a ningún sitio.
* Una imagen **enlazada** es solo una dirección que escribiste. No se guarda ni se sube nada, pero tu navegador descarga la imagen del sitio que la aloja, así que ese sitio ve la petición igual que la vería en cualquier página que muestre la imagen.
* Si sincronizas un libro con tu propia cuenta en la nube, sus imágenes adjuntas viajan con él a esa cuenta, igual que cualquier otra parte del libro.`,
      },
      {
        heading: "Qué no hacemos",
        paragraphs: [
          "Queremos ser explícitos sobre las cosas que CommandPad evita deliberadamente.",
        ],
        bullets: `* No operamos un servidor backend que reciba tus datos. La única vez que tus libros salen de tu dispositivo es cuando los exportas o los sincronizas explícitamente con tu propia cuenta en la nube.
* No usamos cookies, identificadores publicitarios ni analítica de terceros.
* No seguimos tu comportamiento entre sitios ni construimos un perfil sobre ti.
* No requerimos una cuenta de CommandPad, un correo electrónico ni ningún inicio de sesión para usar la app.`,
      },
      {
        heading: "Sincronización en la nube (opcional)",
        paragraphs: [
          "CommandPad puede, de forma opcional, exportar un libro a tu propia cuenta de OneDrive o Google Drive, o importar uno desde ella. Esta función está desactivada hasta que elijas usarla.",
        ],
        bullets: `* Inicias sesión mediante el propio flujo del proveedor (Microsoft o Google). CommandPad nunca ve tu contraseña y solo solicita acceso a la carpeta dedicada **CommandPad** que crea para tus libros.
* Los libros sincronizados se guardan en esa carpeta dentro de tu propia cuenta. No se envían ni se almacenan en ningún servidor operado por nosotros.
* Los datos que sincronizas viajan entre tu navegador y el proveedor que elijas. Una vez que llegan a ese proveedor, se aplican su política de privacidad y sus términos.
* Puedes cerrar sesión en cualquier momento y puedes eliminar los archivos sincronizados directamente desde tu cuenta en la nube.`,
      },
      {
        heading: "Variables secretas",
        paragraphs: [
          "Marcar una variable como secreta siempre la enmascara en la interfaz. Cifrar el valor en el almacenamiento es un paso aparte y opcional: pon una frase de contraseña a un libro y sus valores secretos se cifran en el almacenamiento local, en las exportaciones JSON y en las copias sincronizadas en la nube. Sin una frase de contraseña, un valor secreto se sigue guardando en texto plano, y la frase nunca se guarda, así que una perdida no se puede recuperar.",
        ],
      },
      {
        heading: "Enlaces externos",
        paragraphs: [
          "Las notas pueden contener enlaces que tú mismo añades, y la app enlaza a sitios externos como GitHub y LinkedIn. Una vez que sigues un enlace, se aplican las prácticas de privacidad de ese destino. Esta política solo cubre a CommandPad.",
        ],
      },
      {
        heading: "Control de tus datos",
        paragraphs: [
          "Como todo es local, siempre tienes el control. Usa **Exportar** para respaldar un libro como JSON, y usa **Restablecer espacio de trabajo** para borrar de forma permanente todos los datos almacenados localmente. Borrar los datos del sitio en tu navegador tiene el mismo efecto.",
        ],
      },
      {
        heading: "Cambios en esta política",
        paragraphs: [
          "Si esta política cambia, la fecha de actualización en la parte superior de la página cambiará con ella. El uso continuado de la app refleja tu aceptación de la política vigente.",
        ],
      },
    ],
  },
  terms: {
    title: "Términos del Servicio",
    updated: "Última actualización: 21 de septiembre de 2026",
    intro:
      "Estos términos rigen tu uso de CommandPad. Al usar la app aceptas estos términos. Por favor, léelos, ya que son breves y están redactados para ser comprensibles.",
    sections: [
      {
        heading: "Aceptación de los términos",
        paragraphs: [
          "Al acceder o usar CommandPad, aceptas quedar sujeto a estos términos. Si no estás de acuerdo, por favor no uses la app.",
        ],
      },
      {
        heading: "El servicio",
        paragraphs: [
          "CommandPad es una herramienta gratuita del lado del cliente para crear libros de comandos con variables. Funciona en tu navegador y almacena tu trabajo localmente en tu dispositivo. De forma opcional, puede conectarse a tu propia cuenta de OneDrive o Google Drive para exportar e importar libros, totalmente a tu discreción. Se ofrece tal cual, y las funciones pueden cambiar o eliminarse con el tiempo.",
        ],
      },
      {
        heading: "Tus responsabilidades",
        paragraphs: [
          "Eres responsable de los comandos y del contenido que creas y de cómo los usas.",
        ],
        bullets: `* Revisa cada comando antes de ejecutarlo. CommandPad resuelve y copia texto; no ejecuta nada por ti.
* Mantén tus propias copias de seguridad de lo importante exportando tus libros.
* Adjunta solo imágenes que tengas derecho a usar. Una imagen adjunta pasa a formar parte del libro, así que va allá donde exportes o sincronices ese libro.
* Las variables secretas enmascaran su valor en pantalla y se pueden cifrar en el almacenamiento con una frase de contraseña; no sustituyen a un gestor de secretos dedicado.
* Usa la app cumpliendo las leyes y políticas que se te apliquen.`,
      },
      {
        heading: "Sin garantía",
        paragraphs: [
          "CommandPad se ofrece **sin garantías de ningún tipo**, expresas o implícitas, incluida la idoneidad para un propósito concreto. No garantizamos que la app funcione sin interrupciones, sin errores, ni que los datos almacenados localmente nunca se pierdan.",
        ],
      },
      {
        heading: "Limitación de responsabilidad",
        paragraphs: [
          "En la máxima medida permitida por la ley, el autor no es responsable de ningún daño derivado de tu uso de la app, incluida la pérdida de datos o cualquier consecuencia de ejecutar comandos que hayas ensamblado con ella.",
        ],
      },
      {
        heading: "Servicios de terceros en la nube",
        paragraphs: [
          "Si eliges sincronizar libros con OneDrive o Google Drive, lo haces a través de tu propia cuenta con Microsoft o Google. Tu uso de esos servicios se rige por sus términos y políticas de privacidad, no por los nuestros.",
        ],
        bullets: `* CommandPad solo accede a la carpeta dedicada que crea para tus libros; no lee el resto de tu almacenamiento en la nube.
* No somos responsables de la disponibilidad, el comportamiento ni el manejo de datos de Microsoft, Google o cualquier otro proveedor externo.
* Eres responsable de mantener segura tu cuenta en la nube y de cualquier contenido que almacenes en ella.`,
      },
      {
        heading: "Datos y privacidad",
        paragraphs: [
          "CommandPad almacena tus datos localmente y no los transmite, salvo cuando sincronizas explícitamente un libro con tu propia cuenta en la nube. Las imágenes que adjuntas no son una excepción: se leen en tu navegador y se guardan dentro del libro, y nunca se suben a ningún servidor operado por nosotros. Para más detalles, consulta la Política de Privacidad, que se incorpora a estos términos por referencia.",
        ],
      },
      {
        heading: "Cambios en estos términos",
        paragraphs: [
          "Estos términos pueden actualizarse de vez en cuando. La fecha de actualización en la parte superior refleja la última revisión, y el uso continuado de la app constituye la aceptación de los términos vigentes.",
        ],
      },
    ],
  },
  docs: {
    meta: {
      title: "Documentación",
      openDocs: "Abrir documentación",
      backToApp: "Volver a la app",
      tocTitle: "Contenido",
      expandAll: "Expandir todas las secciones",
      collapseAll: "Contraer todas las secciones",
      showSubsections: "Mostrar subsecciones",
      hideSubsections: "Ocultar subsecciones",
      previousPage: "Anterior",
      nextPage: "Siguiente",
      backTo: (title) => `Volver a ${title}`,
      pageProgress: (position, total) => `${position} de ${total}`,
    },
    toc: {
      [DocsSectionId.GETTING_STARTED]: "Primeros pasos",
      [DocsSectionId.WORKSPACE]: "Espacio de trabajo",
      [DocsSectionId.HEADER]: "Cabecera",
      [DocsSectionId.TABS]: "Pestañas",
      [DocsSectionId.SIDEBAR]: "Barra lateral",
      [DocsSectionId.MAIN_PANEL]: "Panel principal",
      [DocsSectionId.RUNBOOK_LIBRARY]: "Biblioteca de libros",
      [DocsSectionId.VARIABLES]: "Variables",
      [DocsSectionId.VARIABLE_REFERENCES]: "Referencias de variables",
      [DocsSectionId.PARAMETERIZED_PLACEHOLDERS]: "Marcadores parametrizados",
      [DocsSectionId.PLACEHOLDER_DEFAULTS]: "Valores por defecto",
      [DocsSectionId.VARIABLE_OPERATIONS]: "Operaciones",
      [DocsSectionId.VARIABLE_CASE]: "Mayúsculas y minúsculas",
      [DocsSectionId.VARIABLE_SLICING]: "Recortar valores",
      [DocsSectionId.VARIABLE_LEN]: "Longitud en caracteres",
      [DocsSectionId.VARIABLE_COUNT]: "Contar apariciones",
      [DocsSectionId.VARIABLE_KEY]: "Usar el nombre de la variable",
      [DocsSectionId.VARIABLE_HASH]: "Calcular el hash de un valor",
      [DocsSectionId.VARIABLE_STRIP]: "Limpiar extremos",
      [DocsSectionId.VARIABLE_FILL]: "Añadir a los extremos",
      [DocsSectionId.VARIABLE_REPLACE]: "Cambiar texto",
      [DocsSectionId.VARIABLE_INSERT]: "Buscar e insertar texto",
      [DocsSectionId.TRANSFORMED_PLACEHOLDERS]: "Transformar un hueco",
      [DocsSectionId.UNNAMED_REFERENCES]: "Referencias sin variable",
      [DocsSectionId.VARIABLE_DATE]: "Fecha actual",
      [DocsSectionId.VARIABLE_CALC]: "Aritmética",
      [DocsSectionId.VARIABLE_BOOLEAN]: "Operaciones booleanas",
      [DocsSectionId.VARIABLE_LOGIC]: "Operaciones lógicas",
      [DocsSectionId.VARIABLE_CONDITIONAL]: "Operaciones condicionales",
      [DocsSectionId.TRACING_NESTED_VALUES]: "Rastrear valores anidados",
      [DocsSectionId.MULTILINE_REFERENCES]: "Referencias largas",
      [DocsSectionId.ESCAPING_BRACES]: "Escapar llaves",
      [DocsSectionId.SECRET_VARIABLES]: "Variables secretas",
      [DocsSectionId.SECRET_ENCRYPTION]: "Cifrar secretos",
      [DocsSectionId.BLOCKS]: "Bloques",
      [DocsSectionId.COMMAND_BLOCK]: "Bloque de comando",
      [DocsSectionId.NOTE_BLOCK]: "Bloque de nota",
      [DocsSectionId.IMAGE_BLOCK]: "Bloque de imagen",
      [DocsSectionId.RUNBOOK_BLOCK]: "Bloque de runbook",
      [DocsSectionId.EMBEDDING_RUNBOOKS]: "Incrustar runbooks",
      [DocsSectionId.DIVIDER_BLOCK]: "Bloque divisor",
      [DocsSectionId.MULTI_SELECT]: "Selección múltiple",
      [DocsSectionId.READ_MODE]: "Modo lectura",
      [DocsSectionId.EXPORT]: "Exportar",
      [DocsSectionId.CLOUD_EXPORT]: "Exportar e importar en la nube",
      [DocsSectionId.CLOUD_LINKED_SYNC]: "Mantener un libro sincronizado",
      [DocsSectionId.CLOUD_FILE_MANAGEMENT]: "Gestionar archivos en la nube",
      [DocsSectionId.AI_AGENT]: "Agente de IA",
      [DocsSectionId.SETTINGS]: "Configuración",
      [DocsSectionId.KEYBOARD_SHORTCUTS]: "Atajos de teclado",
      [DocsSectionId.QA]: "Preguntas y respuestas",
    },
    demo: {
      tryIt: "Pruébalo",
      reset: "Reiniciar demo",
      tabSamples: {
        backup: {
          title: "Checklist de respaldo",
          note: "Ejecuta esto antes de apagar el equipo al terminar el día.",
          constants: "Constantes",
        },
        siteCheck: {
          title: "Comprobación del sitio",
          note: "Ejecuta esto cuando el sitio se sienta lento.",
        },
      },
      runbookSamples: [
        "Checklist de release",
        "Respaldo de Postgres",
        "Depuración de K8s",
      ],
      folderSamples: { operations: "Operaciones", databases: "Bases de datos" },
      multiSelectNotes: ["Crear la copia de seguridad", "Limpiar"],
      greetingTemplate: "¡Hola {;name}, bienvenido a {;place}!",
      commitSubject: "Corrige reintento en subidas fallidas",
      commitLengthCommand: 'echo "{message|len} de 50 caracteres usados"',
      projectName: "informe MENSUAL de ventas",
      reportFile: "ventas-mensuales.pdf",
      folderName: "   Informes de ventas   ",
      ticketTitle: "arreglar caducidad de sesión",
      noteSample:
        "Haz clic en esta nota para ver su texto en bruto: mezcla **negrita**, _cursiva_, ~tachado~, `código` y un enlace: https://example.com. Haz clic fuera para verla renderizada de nuevo.",
      tableSample: `| Código de salida | Significado | Acción |
| :---: | --- | --- |
| 126 | Permiso denegado | Dale permisos con \`chmod +x\` |
| 127 | Comando no encontrado | Revisa tu \`PATH\` |
| 137 | Terminado (sin memoria) | **Aumenta el límite de memoria** |`,
      listSample: `Antes de empezar:
* Cierra cualquier otra copia del archivo
* Guarda una copia de seguridad, por si acaso

Si algo sale mal, deshazlo en este orden:
1. Detén lo que estabas haciendo
2. Restaura la copia de seguridad
\t1. Cópiala encima del original
\t2. Ábrela para comprobar que está bien
3. Avisa a tu equipo de lo ocurrido`,
    },
    gettingStarted: {
      intro:
        "¡Bienvenido a CommandPad! Aquí vas a construir **libros de comandos**: documentos que mezclan los comandos que ejecutas a menudo con las notas que ayudan a explicarlos.",
      why: "Ya conoces el ritual: rebuscar en el historial de la terminal, escarbar en mensajes de chat antiguos o mantener un `comandos.txt` en alguna parte de tu computadora. Un libro de comandos acaba con eso. Cada comando vive junto a la nota que lo explica, con las partes que cambian ya rellenadas, listo para copiar.",
      journey:
        "Esta guía te acompaña paso a paso por cómo funciona la aplicación, para que le saques todo el provecho. Empezarás por los tipos de bloques con los que se construyen tus libros de comandos, luego las variables, la característica que hace que los bloques de comando sean realmente potentes, y para cerrar, el espacio de trabajo en sí: la barra lateral, las pestañas y todo lo que rodea a tus libros.",
      navigate:
        "Puedes leerla de principio a fin o saltar directo a lo que te interese desde el panel de contenidos que acompaña al artículo: tú eliges el ritmo. Al hacer clic en una entrada del índice te lleva a su sección y la pliega, y su título en el artículo hace lo mismo, así que puedes contraer lo que ya leíste y dejar el resto a la vista.",
      tryIt:
        "La mayoría de las secciones trae un ejemplo real y funcional marcado **Pruébalo**: una pieza de la app con la que puedes jugar, ya que nada de lo que hagas ahí toca tu espacio de trabajo real. Anímate a toquetear un poco, es la forma más rápida de entender cómo funciona algo. Si te pierdes, el botón de flecha en su esquina te devuelve al punto de partida.",
    },
    workspace: {
      intro:
        "El espacio de trabajo es la pantalla principal de la app, donde pasarás la mayor parte del tiempo armando y puliendo tus libros. Está formado por tres zonas:",
      items: `* La **cabecera**: reúne los menús, la búsqueda de libros y el selector entre modo edición y modo lectura.
* La **barra lateral**: contiene la biblioteca de libros y el panel de variables.
* El **panel principal**: aquí viven todos los libros que tengas abiertos, junto con sus bloques.`,
      persistence:
        "Todo lo que haces se guarda automáticamente en tu navegador y se restaura al recargar la página. Tus datos nunca se envían a un servidor.",
    },
    header: {
      intro:
        "La cabecera reúne las acciones que afectan a toda la app. De izquierda a derecha:",
      items: (menus, searchLabel, editLabel, readLabel) =>
        `* El **icono de CommandPad**: haz clic en él para recargar la app.
* **${menus[AppMenu.FILE]}**: crea, abre, importa, guarda y exporta libros, y abre la configuración.
* **${menus[AppMenu.EDIT]}**: inserta un bloque o una variable, y duplica o elimina lo seleccionado.
* **${menus[AppMenu.SELECTION]}**: selecciona de golpe todos los bloques, o todas las filas en el editor de variables.
* **${menus[AppMenu.VIEW]}**: cambia entre los bloques, el editor de variables y el código fuente, contrae todo y coloca la barra lateral y el minimapa.
* **${menus[AppMenu.HELP]}**: esta documentación, los atajos de teclado y las páginas legales.
* **${searchLabel}**: encuentra un libro de tu biblioteca por su nombre.
* **${editLabel} / ${readLabel}**: el modo en el que está la app aparece resaltado, y un clic en el otro cambia a él. Tiene su propia sección más adelante.`,
      menus:
        "Cada opción muestra su atajo de teclado, y aparece atenuada mientras no tiene sobre qué actuar. En una ventana estrecha los menús se pliegan en un solo botón.",
    },
    mainPanel: {
      intro: (newBlockLabel) =>
        `El panel principal es tu mesa de trabajo. Arriba está la **barra de pestañas** con tus libros abiertos; debajo, los bloques del libro activo; y al final, la fila **${newBlockLabel}** para seguir agregando contenido.`,
      minimap:
        "En el borde derecho vive el **minimapa**: una miniatura del contenido real que reemplaza a la barra de desplazamiento. Haz clic o arrastra sobre él para saltar a cualquier punto de un libro. La parte que se ve en pantalla se resalta mientras te desplazas o pasas el cursor sobre él. Los bloques, el editor de variables y la vista de código fuente tienen cada uno el suyo. Haz **clic derecho** en cualquier parte del contenido del libro para abrir un pequeño menú donde puedes activarlo o desactivarlo, o moverlo al otro lado, y los tres siguen ese mismo interruptor.",
    },
    tabs: {
      intro: "Cada pestaña contiene un libro abierto.",
      items: (
        openSourceLabel,
        openPreviewLabel,
        openEditorLabel,
        openSourceShortcut,
        openEditorShortcut,
        propertiesLabel,
        closeLabel,
        closeOthersLabel,
        closeAllLabel,
        firstTabShortcut,
        lastTabShortcut,
      ) => `* **Haz clic** en una pestaña para cambiar a ella, o pulsa **${firstTabShortcut}** a **${lastTabShortcut}** para saltar a una de las nueve primeras.
* **Arrastra** una pestaña para reordenarla.
* **Clic con la rueda** del ratón en una pestaña para cerrarla.
* **Clic derecho** en una pestaña para ver sus **${propertiesLabel}**, o para **${closeLabel}**, **${closeOthersLabel}** y **${closeAllLabel}**.
* **Haz clic** en el **+** al final de la barra de pestañas para abrir una pestaña nueva.
* **${openSourceLabel}**, al final de la barra de pestañas, cambia los bloques de abajo por el JSON del libro (**${openSourceShortcut}**).
* **${openEditorLabel}**, a su lado, los cambia por las variables del libro (**${openEditorShortcut}**).
* **${openPreviewLabel}** devuelve los bloques.`,
      variablesEditorNote: (commandPad) =>
        `El editor de variables funciona igual que el editor de bloques de arriba, una fila por variable en vez de por bloque, incluido el selector de lenguaje de cada valor: un valor empieza en **${commandPad}**, y elegir otro solo cambia cómo se resalta y se revisa. Pruébalo abajo.`,
      variableSections: (newRowLabel, sectionLabel, moveToNewSection) =>
        `Las variables que nunca tocas, como las constantes, pueden guardarse en una **sección**. Una sección tiene un nombre y contiene todas las variables que hay debajo de ella hasta la siguiente sección, y al contraerla las oculta todas. Agrega una con **${sectionLabel}** en la fila **${newRowLabel}**, o selecciona variables y elige **${moveToNewSection}** en su menú de acciones; arrastra variables sobre el encabezado de una sección para meterlas o sacarlas, y arrastra el propio encabezado para cambiar dónde empieza la sección. Mientras te desplazas por una sección, su nombre se queda arriba: haz clic en la flecha que aparece ahí para contraerla sin volver a subir, o en el nombre para ir a donde empieza.`,
      autoCreate:
        "Si no hay pestañas abiertas y agregas un bloque o una variable, se crea automáticamente una pestaña nueva sin título.",
      labelDemo:
        "Una pestaña toma su nombre a partir del primer bloque de nota de su libro. Míralo en vivo abajo: la nota pertenece a la pestaña activa, y editarla renombra la pestaña mientras escribes. Pruébalo todo aquí: agrega una pestaña con el **+**, arrástralas, cambia entre ellas, cierra alguna, y abre la fuente para ver el libro de una pestaña como JSON.",
      copyBlocks:
        "Para copiar bloques a otra pestaña, selecciónalos y arrastra el control de cualquier bloque seleccionado sobre esa pestaña en la barra de pestañas. Las variables referenciadas viajan con los bloques; si la pestaña de destino ya define alguna con un valor distinto, la copia se añade con un nuevo nombre y los bloques copiados se reescriben para referenciarla, de modo que no se tocan los valores de ninguna pestaña.",
      dragToTabDelay:
        "Mientras arrastras bloques sobre la barra de pestañas, mantén el cursor un momento sobre una pestaña para cambiar a ella, y luego suelta.",
      unresolvedMarker: (create, edit, back) =>
        `Cuando el botón de cerrar de una pestaña es un punto rojo relleno, ese libro tiene partes sin resolver, así que un libro que no está listo para usarse se nota sin necesidad de abrirlo. Al pasar el puntero por el punto, vuelve a ser el botón de cerrar, con un resumen de lo que no resuelve: cuántos problemas hay y a cuántos bloques alcanzan, cada problema una sola vez bajo su causa, seguido de los bloques que rompe. Haz clic en un bloque para saltar directamente a él, usa la flecha para abrir la variable de la que viene un problema, o **${create}** para agregar una variable que todavía no existe. En la pestaña abierta, un valor vacío o un hueco sin rellenar también ofrece **${edit}**. Ambos abren el editor de la variable dentro del propio resumen, listo para que escribas el valor sin salir de la pestaña, y **${back}** en su esquina vuelve al resumen. La tercera pestaña de arriba lleva uno: abre sus variables y dale un valor a \`HOST\`, y el punto desaparece en cuanto todas las referencias resuelven.`,
    },
    sidebar: {
      intro:
        "La barra lateral contiene la biblioteca de libros y el panel de variables.",
      items: (toggleShortcut) =>
        `* **Contraer / expandir**: haz clic en el botón de flecha o pulsa \`${toggleShortcut}\`.
* **Mover a izquierda / derecha**: haz clic en el botón de disposición para mover la barra lateral al otro lado de la pantalla.
* **Redimensionar**: arrastra el borde interior de la barra lateral; doble clic para contraerla.`,
      resizeDetails:
        "La barra lateral deja de estrecharse mientras sus filas aún caben, y arrastrar bastante más allá de ese punto la contrae por completo. Nunca puede crecer más allá de la mitad de la pantalla. Si la habías ensanchado, el doble clic en su borde la devuelve a su ancho normal. Al expandir una barra contraída también vuelve a ese ancho normal.",
    },
    runbookLibrary: {
      intro: (runbooksTitle) =>
        `La sección **${runbooksTitle}** de la barra lateral contiene tus libros importados.`,
      items: (
        importLabel,
        runbookActionsLabel,
        newLabel,
        pasteLabel,
        importOptionsLabel,
        clearLibraryLabel,
      ) => `* Haz clic en **${importLabel}**, al pie de la sección, para cargar uno o varios archivos \`.json\` a la vez, o abre el menú **${importOptionsLabel}** (los tres puntos de la parte superior de la sección) para **${pasteLabel}**.
* También puedes **arrastrar archivos** desde tu explorador de archivos y soltarlos sobre la sección para importarlos.
* Haz clic en cualquier libro para abrirlo. Si ya está abierto en una pestaña, esa pestaña pasará a estar activa.
* Un pequeño círculo junto a un libro indica que está abierto en una pestaña que no estás viendo. Haz clic en el círculo para cerrar esa pestaña.
* Abre el menú de **${runbookActionsLabel}** que aparece al pasar el cursor sobre la fila para duplicar un libro o eliminarlo de la biblioteca.
* Haz clic derecho en cualquier parte de la biblioteca para ver **${newLabel}** (una carpeta o un libro). Sobre una fila, el menú también incluye las acciones de esa fila. En una zona vacía, también ofrece **${clearLibraryLabel}**.
* Arrastra el control a la izquierda de un libro o una carpeta para moverlo.`,
      autoLabel:
        "**Etiquetado automático:** si el primer bloque de un libro es una nota, su texto se usa como etiqueta en la biblioteca. En caso contrario se usa el nombre del archivo importado.",
      manualName: (renameLabel, resetNameLabel) =>
        `**Ponerle nombre tú mismo:** haz doble clic en el espacio vacío junto al nombre de un libro en la lista de arriba, o en su pestaña, o elige **${renameLabel}** en cualquiera de sus menús, y pulsa Enter o Escape para conservar el nombre. Un nombre que eliges se mantiene mientras editas el libro; **${resetNameLabel}** vuelve al etiquetado automático.`,
      properties: (propertiesLabel) =>
        `**${propertiesLabel}**, en el menú de una carpeta o de un libro, muestra dónde está y cuánto ocupa, y el de un libro también lista los libros que incrusta y los que lo incrustan; haz clic derecho en un espacio vacío de la lista para ver lo mismo de toda la biblioteca.`,
      copyPath: (copyPathLabel) =>
        `**${copyPathLabel}**, en el menú de una carpeta o de un libro, copia al portapapeles su lugar en la biblioteca, escrito desde la raíz.`,
      folders: (
        newFolderLabel,
        newRunbookLabel,
        folderActionsLabel,
        newLabel,
        collapseAllLabel,
        expandAllLabel,
      ) =>
        `**Carpetas:** los botones **${newFolderLabel}** y **${newRunbookLabel}** de la parte superior de la sección crean una carpeta en el nivel superior o un libro vacío. El menú de **${folderActionsLabel}** crea cualquiera de los dos dentro de ella con su submenú **${newLabel}**, la renombra, la duplica o la elimina, en ambos casos con todo lo que contiene. También puedes renombrarla con doble clic en el espacio vacío junto a su nombre. El menú del clic derecho de la biblioteca tiene el mismo submenú **${newLabel}**. Las carpetas se anidan tanto como quieras: haz clic en una para plegarla o desplegarla. **${collapseAllLabel}** y **${expandAllLabel}**, en el menú de una carpeta o en el del clic derecho de la biblioteca, pliegan o despliegan esa carpeta y todas las que contiene, a cualquier profundidad. Una carpeta vacía no muestra flecha.`,
      sorting: (sortAscendingLabel, sortDescendingLabel) =>
        `**Ordenar:** **${sortAscendingLabel}** y **${sortDescendingLabel}** ordenan por nombre lo que está directamente en una carpeta. Las carpetas que contiene se ordenan entre sí y quedan encima de sus libros, y lo que hay dentro de cada subcarpeta conserva su orden.`,
      moving:
        "**Mover elementos:** una línea muestra dónde caerá el libro o la carpeta que arrastras, así que puedes dejarlo entre dos libros o entre dos carpetas, incluso en otra carpeta. Suéltalo sobre una carpeta para moverlo dentro; si lo mantienes ahí un momento, una carpeta plegada se abre.",
      zipExport: (downloadZipLabel) =>
        `**Llévatela contigo:** **${downloadZipLabel}**, en el menú de una carpeta, descarga esa carpeta. Las carpetas siguen siendo carpetas, incluso las vacías, y cada libro se convierte en un archivo \`.json\`.`,
      zipImport: (importZipLabel, importOptionsLabel) =>
        `**Recupérala:** suelta un \`.zip\` en la biblioteca, o elige **${importZipLabel}** en el menú **${importOptionsLabel}**. Llega en una carpeta nueva con el nombre del zip, con sus carpetas y libros dentro.`,
      quickOpen: (binding, recentlyOpened) =>
        `**Abrir por nombre:** pulsa \`${binding}\` en cualquier parte del espacio de trabajo para buscar en toda la biblioteca por etiqueta, ruta de carpeta o nombre de archivo. Elige un resultado con las flechas y pulsa Enter para abrirlo. Los nombres que coinciden van antes que las rutas, los más parecidos primero y, entre los igual de parecidos, los libros que abriste por última vez van primero, marcados como \`${recentlyOpened}\`.`,
      commandPalette: (commandPrefix, binding) =>
        `**Ejecutar una acción:** escribe primero \`${commandPrefix}\` en la misma búsqueda, o pulsa \`${binding}\` para abrirla con \`${commandPrefix}\` ya escrito, y recorre las acciones del espacio de trabajo.`,
      librarySearch: (
        binding,
        section,
        searchButton,
        runbooksButton,
        matchCase,
        wholeWord,
        regex,
      ) =>
        `**Buscar dentro de los libros:** pulsa \`${binding}\`, o haz clic en **${searchButton}** en la parte superior de la sección **${section}** de la barra lateral, para convertir esa sección en una búsqueda que encuentra texto en todos los libros de la biblioteca, estén abiertos o no. Los resultados se agrupan por libro, una fila por cada línea con resultados y lo encontrado en negrita, y al hacer clic en una fila se abre su libro en ese bloque o variable. Los botones del cuadro activan **${matchCase}**, **${wholeWord}** y **${regex}**. **${runbooksButton}**, a su lado, vuelve a mostrar la lista.`,
      uniqueNames:
        "**Los nombres son únicos por carpeta:** dos libros pueden llamarse igual en carpetas distintas, pero no en la misma, porque un bloque de libro encuentra un libro por su nombre. Si renombras un libro con un nombre que su carpeta ya tiene, o lo mueves a una carpeta que ya tiene su nombre, se te propone un nombre numerado como `Deploy (1)`, que puedes aceptar o cancelar. Los libros nuevos, las copias y las etiquetas automáticas reciben el número por sí solos. Las carpetas siguen la misma regla entre las carpetas que tienen al lado.",
      labelDetails:
        "Las etiquetas se normalizan: se limpia el formato markdown y se recorta hasta 60 caracteres.",
      autoSave:
        "Los cambios hechos al libro activo se guardan automáticamente en la biblioteca.",
    },
    variables: {
      why: "Esta es la característica sobre la que gira todo lo demás. Un nombre de servidor, una ruta, un número de versión: los mismos valores se repiten una y otra vez en los comandos que usas, y el día que uno cambia, toca corregirlo comando por comando. Con las variables defines ese valor **una vez**, y todos los comandos se actualizan solos.",
      intro:
        "Cada variable tiene una **clave** y un **valor**. Las claves distinguen mayúsculas de minúsculas. Si dos variables comparten la misma clave, gana la definida en último lugar.",
      usage:
        "Usa una variable en cualquier comando envolviendo su clave en llaves, p. ej. `{CLAVE}`. Mientras escribes, las sugerencias muestran cada variable con su valor al lado, y las que ningún comando usa aparecen atenuadas. Renombrar una clave actualiza todos los comandos que la usan, y las variables que ningún comando usa se atenúan para que detectes las que ya no necesitas.",
      hover: (edit) =>
        `Pasa el cursor sobre una variable en un editor para ver su valor sin salir de la línea. **${edit}**, en ese tooltip, abre ahí mismo la clave y el valor de la variable.`,
      extract: (extractLabel) =>
        `No hace falta escribir una variable a mano. Selecciona cualquier parte de un comando en su editor, haz clic derecho (o pulsa \`Ctrl+.\`) y elige **${extractLabel}**: el texto seleccionado se convierte en una variable nueva, y el comando conserva en su lugar una referencia a ella. Su nombre propuesto queda seleccionado ahí mismo en el editor, así que basta con escribir encima para renombrarla. Pruébalo en la demo de arriba.`,
      inline: (inlineLabel) =>
        `También funciona al revés: pon el cursor sobre una referencia y elige **${inlineLabel}** para escribir el contenido de la variable en su lugar. La variable se conserva. Los valores secretos nunca se escriben, y la opción solo aparece cuando hay una referencia que se resuelve por completo.`,
      inlineAll: (inlineAllLabel) =>
        `Para dejar de usar una variable del todo, abre su menú de acciones y elige **${inlineAllLabel}**: cada referencia a ella, en los comandos y en los valores de otras variables, recibe su contenido en su lugar. Como no se puede deshacer, se te pide confirmación antes. La variable se conserva, ya sin usar, para que puedas eliminarla.`,
      unresolved:
        "Si un comando referencia una clave que no existe, o una variable con valor vacío, esa parte se resalta como **sin resolver**, incluso cuando la referencia está dentro del valor de otra variable.",
      tooltip:
        "Si una clave o un valor no cabe en su casilla, pasa el cursor sobre ella para ver el texto completo en un tooltip.",
      split:
        "Las claves y los valores se reparten la fila en partes iguales, pero puedes cambiarlo: arrastra el divisor entre ambos para dar más espacio a uno de los lados, y haz doble clic para volver al reparto equitativo. El nuevo reparto se aplica a todas las variables y se recuerda entre sesiones.",
      demoHint: (variableActionsLabel) =>
        `Compruébalo abajo: una sola variable alimenta dos comandos. Edita su valor y mira cómo las dos vistas previas cambian mientras escribes. Pasa el cursor sobre una fila para revelar sus controles: un control de arrastre a la izquierda para reordenarla con otras variables, y un menú de **${variableActionsLabel}** a la derecha para duplicarla o eliminarla.`,
      constants:
        "No todas las variables cambian por el mismo motivo. Unas son valores que cambias a cada rato y otras son **constantes**: se mantienen igual durante toda la vida del libro, y solo son variables porque ese mismo valor aparece en comando tras comando. CommandPad las distingue por convención de nombres: una clave escrita entera en **mayúsculas** se considera una _constante_ y cualquier clave con alguna **minúscula** se considera _variable_.",
      constantsDemoHint:
        "La convención es solo de nombres: las constantes se resuelven, se referencian y se renombran igual que cualquier otra variable. Renombra abajo una clave de mayúsculas a minúsculas y al revés para ver cómo el color la sigue.",
      enums: (
        enumLabel,
        newRowLabel,
        editOptionLabel,
        duplicateOptionLabel,
        copyOptionLabel,
        moveToTopLabel,
        moveToBottomLabel,
        removeOptionLabel,
        sortAscendingLabel,
        sortDescendingLabel,
        removeOtherOptionsLabel,
      ) =>
        `Un valor también puede ser un conjunto fijo de opciones, como un entorno o una región, en lugar de texto libre. Agrega una variable **${enumLabel}**, desde la fila **${newRowLabel}** del editor de variables o al final de la lista de la barra lateral, y su valor será un combo box con una casilla al final que añade una opción nueva. Arrastra una opción por su asa para reordenarla, o abre su menú de **tres puntos** para **${editOptionLabel}**, **${duplicateOptionLabel}**, **${copyOptionLabel}**, **${moveToTopLabel}** o **${moveToBottomLabel}**, o **${removeOptionLabel}**. Una lista larga tiene una casilla de búsqueda arriba: escribe para filtrar las opciones, y **Enter** elige la primera coincidencia. El menú de acciones de la propia variable actúa sobre toda la lista: **${sortAscendingLabel}** u **${sortDescendingLabel}**, o **${removeOtherOptionsLabel}** para quedarte solo con la opción seleccionada. Una opción también puede contener referencias: la lista muestra en qué se resuelve con una pista atenuada a su lado, con los secretos enmascarados.`,
      enumsDemoHint:
        "Abajo, `env` solo puede ser uno de tres clústeres. Elige otro y el comando lo sigue, sin posibilidad de equivocarte al escribir el contexto:",
      clearValues: (clearValuesLabel) =>
        `En el editor de variables, el menú de acciones de una fila también ofrece **${clearValuesLabel}**, que vacía el valor y deja igual la clave.`,
    },
    variableReferences: {
      intro:
        "El valor de una variable puede referenciar otras variables. Así puedes construir valores a partir de piezas más pequeñas.",
      demoHint:
        "Abajo, `BASE_URL` se construye a partir de `HOST`. Cambia `HOST` y observa cómo el cambio se propaga hasta el comando:",
      shades:
        "La vista previa resalta el texto resuelto según cuántos valores atravesó. El texto que escribió la variable a la que haces referencia lleva el tono más claro, el que escribió una referencia **dentro** de ese valor se apoya en uno más intenso, y todo lo que esté más adentro comparte el más intenso. Así, de un vistazo sabes qué parte del comando viene de dónde.",
      shadesDemoHint:
        "Aquí `HOST` se construye a partir de `SERVICE`, que a su vez se construye a partir de `NAME`, así que el comando resuelto luce los tres tonos a la vez:",
      shadesHover: (
        goToDefinition: string,
        edit: string,
        create: string,
        back: string,
        tracingTitle: string,
      ) =>
        `Cuando los tonos no bastan, pasa el cursor sobre cualquier fragmento resaltado de un comando resuelto: te dice la variable que lo escribió, después de cada variable por la que pasó, unidas una a otra por \`->\`. Cuando entran huecos y operaciones, el tooltip tiene mucho más que contar, y **${tracingTitle}** lo lee paso a paso. Las acciones del tooltip trabajan sobre el nombre resaltado, la última variable por la que pasó hasta que hagas clic en otro. En el espacio de trabajo su botón de flecha (**${goToDefinition}**) te lleva a esa variable en la vista de variables, y **${edit}** abre su clave y su valor ahí mismo en el tooltip, para cambiarlos sin salir del comando. Una referencia a una variable que todavía no existe ofrece **${create}** en su lugar, que la agrega y abre el mismo editor con su valor listo para escribir. **${back}**, en la esquina del editor, vuelve a los nombres, para que elijas y edites otra variable.`,
      shadesUnresolved:
        "Una referencia que no se resuelve se cuenta igual, en rojo en vez de verde: el resto del comando sigue resolviéndose y solo se marca la parte rota, a la profundidad en la que está. Así un vistazo también te dice qué tan hondo está el problema, no solo que lo hay.",
      shadesUnresolvedDemoHint:
        "Debajo, `BUCKET` referencia `{REGIN}`, un error de tipeo de `REGION`, y es la única parte en rojo. Corrige el nombre en el valor y verás cómo pasa a verde:",
      circular:
        "Las referencias circulares son seguras: si dos variables se referencian entre sí, la app detecta el bucle y deja la referencia como texto plano.",
    },
    parameterizedPlaceholders: {
      intro:
        "A veces una variable te sirve para casi todo, excepto por una pequeña parte que cambia cada vez que la usas. Los marcadores parametrizados te permiten dejar ese trozo en blanco dentro de la variable, y rellenarlo distinto cada vez que la uses.",
      fill: "Marca el espacio en blanco con `{;param}` dentro del valor de la variable. Funciona como una frase para completar: la variable guarda el texto fijo, y tú pones la palabra que falta cada vez que la usas. Donde referencies esa variable, rellena el hueco con `{clave;param=valor_param}`, y tu valor cae justo donde estaba el espacio en blanco.",
      seeExample:
        "Si suena abstracto, no te preocupes: se entiende al instante en cuanto lo ves. Échale un vistazo al ejemplo de abajo antes de seguir leyendo.",
      unfilled: (fillBlank: string) =>
        `Un hueco que nadie rellena se queda en pantalla tal como lo escribiste, marcado en rojo, y el resto del valor se sigue resolviendo a su alrededor. Borra \`;name=commandpad\` del comando de arriba para ver de un vistazo la parte que falta. Al pasar el cursor sobre un hueco en rojo aparece **${fillBlank}**, que escribe \`;name=\` en la referencia que lo dejó vacío, con el cursor listo para el valor.`,
      multiple:
        "Un valor puede tener varios huecos. Dale a cada uno un nombre y rellénalos todos en el mismo comando, separados por punto y coma.",
      nested:
        "Un hueco también puede rellenarse con otra variable. Así, un mismo valor puede rellenar el hueco de un comando y usarse por su cuenta en otro:",
      chained:
        "Un valor también puede escribir una referencia **alrededor** de su propio hueco. Al rellenar el hueco esa referencia queda completa, de modo que una plantilla puede apoyarse en otra en vez de quedarse en el texto que escribió:",
    },
    placeholderDefaults: {
      intro:
        "Un hueco suele representar la parte que cambia, pero muchas veces hay una respuesta que sirve casi siempre. Escríbela después de un `=` dentro del hueco, `{;param=por_defecto}`, y la variable ya sabe qué poner cuando nadie lo rellena.",
      override:
        "Rellenar un hueco siempre gana a su valor por defecto, así que un valor por defecto no te quita nada: solo te ahorra escribir la respuesta de siempre una y otra vez.",
      shared:
        "Un valor por defecto solo hay que escribirlo una vez. Cuando el mismo hueco aparece varias veces en un mismo valor, todos lo comparten.",
    },
    variableOperations: {
      intro:
        "Una referencia puede hacer algo más que entregar un valor: una **operación** lo transforma antes de que llegue al comando. Todas se escriben igual: pon un `|` después de la clave y luego el nombre de la operación, dentro de las llaves, `{CLAVE|operación}`.",
      demoHint:
        "Abajo, el nombre de un proyecto se convierte en el nombre de una carpeta. No te preocupes todavía por lo que hace cada operación, fíjate solo en la forma:",
      chaining:
        "Una referencia puede llevar varias operaciones, con un `|` cada una, y se aplican de izquierda a derecha. Una operación solo se aplica a un valor que se resolvió por completo: si el valor todavía tiene un hueco sin rellenar o una referencia que no se resolvió, no se aplica ninguna operación: la referencia muestra el valor hasta donde se resolvió, seguido de sus operaciones tal como las escribiste, y se marca en rojo. Cuando una operación falla después de que otras se aplicaron, la referencia muestra lo que estas produjeron y sigue en rojo desde la que falló. Pasa el cursor sobre un resultado para ver la variable de la que salió seguida de las operaciones que lo produjeron, tal como las escribiste. Esa es toda la idea; las secciones que siguen ven las operaciones una por una.",
      signatures:
        "Las sugerencias muestran qué tipo de valor toma cada operación y qué tipo devuelve, por ejemplo `texto -> número`. Junto a la lista puedes leer qué hace la seleccionada, con un ejemplo. Un `?` marca un argumento que puedes omitir, y `…` indica que puedes añadir más del mismo tipo. La flecha de la esquina de la tarjeta la reduce a una línea, y `Ctrl+Space` la recupera si la cerraste.",
      hover:
        "Para consultar una operación que ya está escrita, pasa el cursor sobre su nombre en el editor: aparece la misma tarjeta, con su ejemplo y para qué sirve cada argumento.",
    },
    variableSlicing: {
      intro:
        "Una variable guarda un valor, pero no siempre se necesita entero. Por ejemplo, un hash de commit ocupa cuarenta caracteres al hacer checkout y solo siete en una etiqueta. Con el recorte mantienes **una única** variable y usas solo la parte que necesitas.",
      demoHint:
        "El primer comando usa el hash completo; el segundo, solo sus siete primeros caracteres. Edita la variable y verás cómo los dos se actualizan a la vez:",
      howItWorks:
        "`slice(...)` toma la parte que quieres, con sus números separados por punto y coma. Se cuenta desde cero, y el segundo número indica dónde **parar sin llegar a incluirlo**: `slice(;7)` son los siete primeros caracteres y `slice(2;5)` son el dos, el tres y el cuatro. Omite cualquiera de los dos números para llegar desde el mismísimo principio, o hasta el final.",
      positionsHint:
        "Los números negativos cuentan desde el final, así que `slice(-2;)` son los dos últimos caracteres. Con una fecha se ven las tres formas de un vistazo:",
      step: "Un tercer número es el **paso**: cuántas posiciones salta el recorte entre un carácter y el siguiente. `slice(;;2)` toma un carácter de cada dos y se salta el resto, y un paso negativo avanza hacia atrás, así que `slice(;;-1)` por sí solo invierte un valor:",
      math: "Cada número también puede ser una pequeña cuenta con `+`, `-`, `*`, `/`, `%` y paréntesis, siempre que el resultado sea un número entero.",
      invalid:
        "Si un recorte no tiene sentido, por ejemplo con un paso de cero, la referencia entera se queda **sin resolver** y aparece tal cual la escribiste, así que el error se nota enseguida. En cambio, pedir más caracteres de los que hay no es problema: obtienes los que existan.",
      python:
        "La forma de contar viene de Python, por si quieres leer más sobre ella: [recorte de cadenas en Python](https://www.geeksforgeeks.org/python/string-slicing-in-python/). No necesitas saber Python para usarla aquí.",
    },
    variableLen: {
      intro: "`len` te da **cuántos caracteres ocupa el valor**.",
      demoHint:
        "Por ejemplo, el asunto de un commit debería quedarse por debajo de 50 caracteres, pero nadie los cuenta a mano. Escribe en el mensaje de abajo y mira cómo el número te sigue:",
      chaining:
        "Encadenada después de un recorte, mide lo que el recorte ha dejado: `{commit|slice(;7)|len}` acorta primero el commit y luego cuenta lo que queda.",
    },
    variableCount: {
      intro: "`count(x)` te da **cuántas veces aparece `x`** en el valor.",
      demoHint:
        "Debajo, cada `/` marca un nivel de carpeta. Cambia la ruta y el número te sigue:",
    },
    variableKey: {
      intro:
        "A veces un comando necesita decir el nombre de una variable además de usar su valor. `key` te da **el nombre que le pusiste a la variable**, en vez de lo que guarda.",
      demoHint:
        "Cambia el nombre de la variable de abajo y mira cómo el comando se actualiza solo, el nombre y el valor nunca se desincronizan:",
      chaining:
        "Ignora el valor por completo, así que nada de lo que guarde la variable puede cambiar lo que obtienes.",
    },
    variableHash: {
      intro:
        "`hash` te da el hash SHA-256 del valor. El mismo valor da siempre el mismo hash, y cambiar un solo carácter lo cambia entero.",
      demoHint:
        "Cambia la configuración de abajo y mira cómo cambia la etiqueta:",
    },
    variableCase: {
      intro:
        "Una palabra clave de estilo reescribe el valor antes de que llegue al comando. Cada resultado de la tabla está escrito con el estilo que nombra:",
      table: `| Operación | Resultado |
| --- | --- |
| \`snakecase\` | palabras\\_unidas\\_por\\_guiones\\_bajos |
| \`kebabcase\` | palabras-unidas-por-guiones |
| \`camelcase\` | palabrasUnidasPorMayúsculas |
| \`pascalcase\` | LoMismoEmpezandoPorMayúscula |
| \`capitalize\` | Solo la primera letra del valor |
| \`title\` | La Primera Letra De Cada Palabra |
| \`uppercase\` | TODAS LAS LETRAS EN MAYÚSCULA |
| \`lowercase\` | sin ninguna mayúscula |
| \`swapcase\` | tODAS LAS LETRAS AL REVÉS |`,
      rebuild:
        "Las cuatro primeras **reconstruyen** el valor a partir de sus palabras, así que los espacios desaparecen. Las demás solo cambian letras.",
      demoHint:
        "Por ejemplo, el nombre de una carpeta va mejor sin espacios; un título, con ellos. Observa abajo el mismo valor, de las dos formas:",
      renameHint: (renameCaseLabel) =>
        `Estas mismas conversiones también renombran la clave de una variable: abre el menú de acciones de una variable y elige **${renameCaseLabel}** para reescribir la clave; cada comando que la referencia se actualiza junto con ella.`,
    },
    variableStrip: {
      intro:
        "La operación `strip(valor)` quita el texto pasado entre paréntesis por los dos extremos del valor; `lstrip` lo quita solo por delante, y `rstrip` solo por detrás. Abajo, cada una sobre un valor rodeado de guiones:",
      table: `| Operación | Resultado |
| --- | --- |
| \`lstrip(-)\` | sin guiones por delante--- |
| \`rstrip(-)\` | ---sin guiones por detrás |
| \`strip(-)\` | sin guiones por los dos lados |`,
      demoHint:
        "Abajo se muestra una dirección copiada del navegador y un archivo que ya trae su extensión. Cambia cualquiera de los dos y los comandos se ajustan solos:",
      repeats:
        "El texto se quita tantas veces como aparezca, y se compara **entero**: `rstrip(valor)` nunca se lleva una `r` suelta.",
      whitespace:
        "Por defecto, las operaciones `strip` escritas sin paréntesis quitan los espacios en blanco:",
    },
    variableFill: {
      intro:
        "La operación `rfill(texto; veces)` es el reflejo de la anterior: añade el texto entre paréntesis **al final** del valor, repetido tantas veces como indique el número. `lfill` lo añade **al principio**, y `fill` lo añade **por los dos extremos**.",
      table: `| Operación | Resultado |
| --- | --- |
| \`rfill(~; 3)\` | \`el valor~~~\` |
| \`lfill(~; 3)\` | \`~~~el valor\` |
| \`fill(~; 3)\` | \`~~~el valor~~~\` |`,
      demoHint: "Cambia el valor de abajo y el marco se mantiene:",
      rules:
        "El texto se añade tal cual lo escribas, espacios incluidos, así que `rfill( -; 2)` añade dos veces un espacio y un guion. Pedir `0` copias deja el valor intacto, y un número que falte o sea negativo deja la referencia entera tal y como está escrita.",
      computedHint:
        "El número de copias no tiene por qué ser fijo: puede calcularse a partir del propio valor. Prueba con un nombre más largo o más corto:",
      justify:
        "Rellenar un valor hasta un ancho fijo es tan habitual que tiene sus propias operaciones. `ljust(texto; ancho)` añade el texto **al final** hasta que el valor mide `ancho` caracteres, `rjust` lo añade **al principio**, y `just` lo reparte entre **los dos extremos**.",
      justifyTable: `| Operación | Resultado |
| --- | --- |
| \`ljust(~; 6)\` | \`api~~~\` |
| \`rjust(~; 6)\` | \`~~~api\` |
| \`just(~; 9)\` | \`~~~api~~~\` |`,
      justifyDemoHint:
        "No las confundas con `fill`: el número de `rfill` es **cuántas copias** añadir, así que un valor más largo sale más largo, mientras que el número de `ljust` es el **ancho total**, así que todos los valores salen del mismo tamaño. Cambia el nombre de cualquiera de los servicios de abajo: las líneas con `rfill` quedan desiguales, mientras que las de `ljust` mantienen sus columnas:",
    },
    variableReplace: {
      intro:
        "La operación `replace(viejo;nuevo)` cambia cada aparición de un texto por otro, esté donde esté dentro del valor. A diferencia de `strip`, no se limita a los extremos.",
      demoHint:
        "Abajo, el título de un ticket se convierte en el nombre de una rama. Cambia el título y la rama te sigue:",
      verbatim:
        "Los dos argumentos se toman **tal cual se escriben**, espacios incluidos, que es justo lo que permite cambiar un espacio.",
      remove:
        "Cuando no hay nada que poner a cambio, escribe `remove(texto)`: quita ese texto allá donde aparezca.",
      removeDemoHint:
        "Abajo, un tamaño en bytes copiado de un explorador de archivos aún trae sus separadores de miles, que el comando no admite. Cambia el número y el comando sigue siendo ejecutable:",
    },
    variableInsert: {
      intro:
        "`index(texto)` da la posición del primer `texto`, empezando en `0`, o `-1` si no aparece. `insert(texto; posición)` coloca `texto` en esa posición.",
      demoHint:
        "Juntas hacen una copia de seguridad de un archivo añadiendo `-old` justo antes de su extensión, sea cual sea el nombre. Prueba con otro nombre de archivo:",
      rules:
        "Las posiciones cuentan igual que en `slice`, así que una negativa cuenta desde el final. Si `index` no encuentra nada, su `-1` inserta antes del último carácter.",
    },
    transformedPlaceholders: {
      intro:
        "El hueco de un marcador parametrizado puede transformar lo que lo rellena, igual que hace el propio valor de una variable. Una operación puede ir justo después del nombre del hueco, `{;nombre|operación}`, y lo que rellene el hueco se reescribe al entrar, antes de llegar siquiera al comando. Igual que las operaciones de una referencia, nunca leen un relleno que contenga una referencia sin resolver.",
      demoHint:
        "Esto funciona con todas las operaciones de las secciones anteriores.",
    },
    unnamedReferences: {
      intro:
        "Una referencia no necesita nombrar ninguna variable. Omite la clave y escribe solo operaciones, `{|operación}`, y la referencia partirá de un valor vacío: el resultado será lo que esas operaciones produzcan.",
      demoHint:
        "El `{|len}` de abajo no tiene ninguna variable detrás, así que no hay nada que medir y siempre da `0`:",
      rule: "Las llaves deben incluir al menos una operación. Unas llaves vacías se dejan tal cual, así que un comando que ya usa `{}` por su cuenta no se ve afectado.",
      anywhere:
        "Por sí solo no sirve de mucho, pero la siguiente operación le saca todo el partido a este mismo truco.",
    },
    variableDate: {
      intro:
        "`date` te da **la fecha actual**, con el formato `YYYY-MM-DD`. Sustituye lo que reciba, así que casi siempre se escribe sola, sin nada delante.",
      demoHint: "Con eso ya tienes la fecha de hoy interpolada en un nombre:",
      format:
        "Escribe un formato entre paréntesis para dar la fecha de otra forma. Cada marcador de abajo se rellena con su valor y todo lo demás se deja tal cual lo escribas, así que los separadores los eliges tú:",
      table: `| Marcador | Significado |
| --- | --- |
| \`YYYY\` | Año con cuatro cifras |
| \`YY\` | Las dos últimas cifras del año |
| \`MM\` | Mes, de 01 a 12 |
| \`DD\` | Día del mes, de 01 a 31 |
| \`HH\` | Hora, de 00 a 23 |
| \`mm\` | Minutos, de 00 a 59 |
| \`ss\` | Segundos, de 00 a 59 |`,
      formatDemoHint: (resetDemoLabel) =>
        `La fecha se calcula justo cuando se muestra el comando, no cuando se escribió. Pulsa **${resetDemoLabel}** un par de veces y verás cómo cambian los segundos:`,
      clock:
        "Usa tu propio reloj y tu propia zona horaria, así que un runbook que se queda abierto toda la noche mostrará mañana la fecha de mañana.",
    },
    variableCalc: {
      intro:
        "`calc(expresión)` hace la cuenta que escribas entre paréntesis y te devuelve el resultado. Como `date`, no usa el valor que le llega, así que lo normal es escribirla sola. Y si dentro hay referencias a variables, primero se sustituyen por su valor y luego se calcula.",
      demoHint:
        "Un caso de lo más habitual es una pausa en un script: `sleep` cuenta en segundos, pero nadie piensa una espera así. Pon los minutos abajo y deja que el comando haga la conversión:",
      table: `| Operador | Significado |
| --- | --- |
| \`+\` \`-\` | Sumar, restar |
| \`*\` \`/\` | Multiplicar, dividir |
| \`%\` | Resto |
| \`( )\` | Agrupar lo que quieras calcular primero |`,
      rules:
        "Como en cualquier calculadora, las multiplicaciones y divisiones se hacen antes que las sumas y restas. Una división puede dar decimales (`7 / 2` da `3.5`), y el resto lleva el signo del divisor, por eso `-1 % 3` da `2`. Si divides entre cero o algo de la expresión no es un número, la referencia se queda tal cual la escribiste. Un número también se puede escribir en notación científica: `1e3` es `1000` y `2.5e-7` es `0.00000025`. Un resultado muy pequeño o muy grande sale así también (`1 / 10000000` da `1e-7`), y cualquier operación que lea un número lo acepta.",
      rounding:
        "Una división casi nunca da un número entero, y un comando casi siempre quiere uno. `round`, `floor` y `ceil` convierten el valor que les llega en un entero: al más cercano, siempre hacia abajo o siempre hacia arriba.",
      roundingDemoHint:
        "Elegir bien importa. Abajo, las fotos se reparten en carpetas de 400. 1250 fotos llenan 3.125 carpetas, y `ceil` lo redondea hacia arriba a 4: con solo 3, las últimas 50 fotos se quedarían sin sitio. Cambia el número de fotos y mira cómo cambia el número de carpetas.",
      roundingTable: `| Operación | \`2.5\` | \`-2.5\` | \`3.14159\` |
| --- | --- | --- | --- |
| \`round\` | 3 | -3 | 3 |
| \`floor\` | 2 | -3 | 3 |
| \`ceil\` | 3 | -2 | 4 |
| \`round(2)\` | 2.5 | -2.5 | 3.14 |
| \`ceil(2)\` | 2.5 | -2.5 | 3.15 |`,
      roundingRules:
        "El número entre paréntesis es cuántos decimales conservar, `0` si no pones nada, y uno negativo redondea a decenas, centenas, etc. Si el valor no es un número, como `api` o `1 + 2`, la referencia se queda tal cual la escribiste.",
    },
    variableBoolean: {
      intro:
        "Una operación booleana no cambia el valor: **hace una pregunta sobre él** y responde con `true` o `false`. Estas son las preguntas:",
      table: `| Operación | Descripción |
| --- | --- |
| \`isdigit\` | Todos los caracteres son dígitos |
| \`isnumeric\` | Todos los caracteres son números, dígitos incluidos |
| \`isalpha\` | Todos los caracteres son letras |
| \`isalnum\` | Todos los caracteres son letras o dígitos |
| \`isspace\` | Todos los caracteres son espacios, tabulaciones o saltos de línea |
| \`isascii\` | Nada lleva acentos ni un alfabeto no latino |
| \`isupper\` | Hay letras y ninguna está en minúscula |
| \`islower\` | Hay letras y ninguna está en mayúscula |
| \`istitle\` | Cada palabra empieza por mayúscula |
| \`isempty\` | No queda nada |`,
      matching:
        "Otras tres reciben entre paréntesis lo que hay que buscar. Escribe **varias opciones separadas por** `;` y la respuesta es verdadera en cuanto coincide una de ellas:",
      matchTable: `| Operación | Descripción |
| --- | --- |
| \`startswith(a; b)\` | El valor empieza por \`a\` o por \`b\` |
| \`endswith(a; b)\` | El valor termina en \`a\` o en \`b\` |
| \`contains(a; b)\` | \`a\` o \`b\` aparece en alguna parte del valor |`,
      demoHint:
        "Debajo, escribe una letra en el puerto o cambia la extensión, y mira cómo cambian las respuestas:",
      empty:
        "Todas necesitan al menos un carácter que mirar, así que ante un valor vacío responden con `false`. Para eso está `isempty`. Funciona con una variable que dejaste en blanco (`{PATH|isempty}`) y con lo que haya producido una operación anterior (`{PATH|strip(/tmp/)|isempty}`). Una variable en blanco sin nada que decir sobre ella, como un simple `{PATH}`, se queda tal cual para que veas que falta rellenarla.",
    },
    variableLogic: {
      table: `| Operación | Descripción |
| --- | --- |
| \`AND(a; b; c)\` | Verdadero cuando todas las respuestas son verdaderas |
| \`OR(a; b; c)\` | Verdadero cuando al menos una lo es |
| \`XOR(a; b; c)\` | Verdadero cuando lo es un número impar de ellas, o sea una sola de cada par |
| \`NOT(a)\` | Verdadero cuando \`a\` es falsa |`,
      compare: "Otras tres comparan dos textos y responden con el resultado:",
      compareTable: `| Operación | Descripción |
| --- | --- |
| \`EQUALS(a; b)\` | Verdadero cuando los dos textos son idénticos |
| \`NOTEQUALS(a; b)\` | Verdadero cuando son distintos |
| \`EQUALSIGNORECASE(a; b)\` | Verdadero sin mirar mayúsculas, así \`PROD\` y \`prod\` cuentan como iguales |`,
      negation:
        "`NOT` no es la única forma de invertir una respuesta. Un `!` justo delante de cualquiera de estos nombres hace lo mismo con lo que devuelva la llamada, así que `{|!AND(a; b)}` y `{|NOT({|AND(a; b)})}` dicen lo mismo con una referencia en lugar de dos.",
      demoHint:
        "Debajo, las dos comprobaciones tienen que cumplirse: cambia la rama, o escribe una letra en el puerto, y la línea pasa a `false`:",
      booleans:
        "Donde se espera una respuesta también puedes escribirla tú: valen `true`, `false`, `1` y `0`, con las mayúsculas que quieras. Cualquier otra cosa no es una respuesta, así que la referencia se queda en pantalla tal cual la escribiste, que es como detectas el fallo.",
    },
    variableConditional: {
      intro:
        "En `IF` es donde dan fruto las dos secciones anteriores: lee una respuesta y devuelve **uno de dos textos**, de modo que un comando puede cambiar de forma por su cuenta. Se escribe `IF(condición; entonces; si_no)`:",
      table: `| Parte | Descripción |
| --- | --- |
| \`condición\` | Una respuesta, normalmente una pregunta hecha con las operaciones anteriores |
| \`entonces\` | El texto que se usa cuando la condición es verdadera |
| \`si_no\` | El texto que se usa cuando es falsa. Omítelo para no poner nada |`,
      demoHint:
        "Debajo, cambia `LEVEL` para que la primera opción aparezca y desaparezca, y escribe una letra en `RETRIES` para que la segunda desaparezca:",
      partialBranch:
        "Una rama se devuelve tal como la escribiste, así que una referencia dentro de ella que no se resuelva se marca en rojo y el resto de la rama sigue resolviéndose. La rama que nadie tomó no se lee nunca, así que una referencia rota ahí no cuesta nada. La condición es la única parte que debe resolverse: sin una respuesta no hay con qué elegir, así que toda la referencia se queda tal cual.",
    },
    tracingNestedValues: {
      intro: (from) =>
        `Pasa el cursor sobre cualquier texto resaltado de un comando resuelto y su tooltip te dice de dónde salió. Una referencia sencilla da una respuesta corta, pero cuando se mezclan huecos y operaciones, la respuesta crece hasta formar un pequeño árbol. Todo árbol, por grande que sea, se arma con estas pocas piezas:

| Pieza | Significado |
| --- | --- |
| \`A -> B\` | B se leyó dentro de A |
| \`A;b\` | Por el hueco b de A, relleno o con su valor por defecto |
| **${from}** | Lo que leyó una operación |
| Una coma | Cosas leídas una al lado de otra |
| \`A\\|op\` | Por una operación sobre A: uno de sus argumentos, o la rama que pasó IF |
| \`\\|op\` | Una referencia sin nombre, como \`{\\|calc(...)}\` |
| Un **${from}** con sangría | Lo que leyó la fila de arriba |

Cada paso de abajo muestra una pieza con un pequeño ejemplo propio. Pasa el cursor sobre el texto resaltado de su comando para verla.`,
      arrow:
        "**1. La flecha.** HOME\\_DIR se arma con USER. Pasa el cursor sobre ada en el comando: el tooltip dice `HOME_DIR -> USER`, es decir, el comando leyó HOME\\_DIR y dentro de ella se leyó USER. Pásalo sobre /home/ y dice solo `HOME_DIR`, que escribió esa parte por sí misma.",
      blank:
        "**2. Huecos.** DUMP tiene un hueco, name, y el comando lo rellena con DB. Pasa el cursor sobre shop: `DUMP;name -> DB`, el texto pasó por el hueco name de DUMP, que rellenó DB. Ahora borra `;name={DB}` del comando y pasa el cursor sobre all: dice solo `DUMP;name`, porque lo escribió el valor por defecto del propio hueco.",
      operation: (from) =>
        `**3. Operaciones.** Una operación convierte lo que leyó en una pieza nueva, así que el tooltip se divide en dos: la primera línea nombra la referencia y sus operaciones, y la línea que empieza por **${from}** enumera lo que leyeron. Pasa el cursor sobre ada\\_lovelace: \`FULL_NAME|snakecase\`, y luego \`FIRST, LAST\`, dos variables leídas una al lado de otra.`,
      argument:
        "**4. Argumentos.** El texto también puede llegar a una operación por uno de sus argumentos. Pasa el cursor sobre la dirección: debajo de la primera línea, `URL|replace -> STAGE` dice que STAGE entró por un argumento del replace sobre URL. Cambia STAGE y mira cómo la dirección lo sigue.",
      unnamed:
        "**5. Referencias sin nombre.** Una referencia sin variable no tiene nombre que mostrar, así que el tooltip la nombra solo por su operación, empezando por la barra. Pasa el cursor sobre 9: `|calc({CORES} + 1)`, y debajo `|calc -> CORES`, la variable que leyó su argumento.",
      nested: (from) =>
        `**6. Operaciones anidadas.** Los nombres de base de datos no admiten guiones, así que el comando los cambia por guiones bajos en SLUG, que es SITE en kebab case. Pasa el cursor sobre acme\\_store: debajo de la primera línea, \`SITE|kebabcase\` es la operación de dentro de SLUG, y el **${from}** con sangría que tiene debajo enumera lo que leyó esa operación: CLIENT.`,
    },
    multilineReferences: {
      intro:
        "Muchas veces las referencias se vuelven demasiado largas para leerlas en una sola línea. Puedes repartirlas en tantas líneas como quieras: los espacios y saltos de línea que rodean cada parte se ignoran, así que la distribuyes como prefieras.",
    },
    escapingBraces: {
      intro:
        "Antepón una barra invertida (`\\`) a una referencia para mostrarla literalmente en vez de resolverla.",
      menu: (escapeLabel, unescapeLabel) =>
        `No hace falta escribir la barra invertida a mano. Pon el cursor dentro de una referencia (o selecciona una o varias), haz clic derecho y elige **${escapeLabel}**. Cada referencia que abarque recibe su barra invertida, incluidas las anidadas dentro de otra. Una barra invertida pegada a la llave de cierre se elimina. Sobre una referencia escapada, **${unescapeLabel}** vuelve a quitar las barras invertidas. Cada opción solo aparece cuando hay algo que cambiar.`,
      tryHint:
        "Prueba a borrar la barra invertida del comando de abajo y mira cómo las llaves literales se convierten en una referencia activa:",
      scope:
        "El escape aplica donde quiera que funcione una referencia: en un bloque de comando, en el valor de una variable y en el texto que produce un hueco rellenado. El valor lo vuelve a leer quien lo referencia, así que una barra invertida escrita ahí se queda en el valor, y el comando que finalmente lo muestra es el que la elimina.",
    },
    secretVariables: {
      intro: (actionsLabel, maskLabel) =>
        `Abre el menú **${actionsLabel}** de una variable y elige **${maskLabel}** para marcarla como **secreta**. Aparecerá entonces un **icono de ojo** en la fila que puedes pulsar para volver a mostrarla.`,
      copyNote:
        "El enmascarado acompaña al valor dondequiera que acabe. Es puramente visual: el botón **Copiar** siempre pone el valor **real** en tu portapapeles, así que tus comandos siguen funcionando. Pruébalo abajo, y haz clic en el icono de ojo para mostrar el valor.",
    },
    secretEncryption: {
      intro:
        "Enmascarar solo oculta un valor en pantalla. Cifrar lo protege donde se guarda: en el disco, en un `.json` exportado, en un archivo enlazado en la nube. Cada libro tiene su propia frase de contraseña; desbloquear uno no dice nada de otro.",
      passphrase: (createLabel) =>
        `Marca tu primer secreto y CommandPad te pide una frase de contraseña mediante **${createLabel}**. Nunca sale de tu dispositivo ni se guarda: CommandPad la convierte en una clave, la usa durante la sesión y olvida ambas al cerrar la pestaña. Si la pierdes no hay forma de recuperarla, así que rechazar el aviso solo deja el valor en claro, como antes.`,
      covered:
        "Solo se cifran los valores secretos; el resto sigue en texto plano, así que un libro exportado se puede seguir leyendo y comparando. En el disco, un secreto se ve como `cpv1.<sal>.<iv>.<cifrado>`: una etiqueta más todo lo necesario para descifrarlo salvo tu frase de contraseña, por eso el archivo se abre en cualquier máquina que la tenga.",
      unlocking:
        "Volver a abrir la pestaña bloquea todos los libros de nuevo, y ninguno te pide su frase de contraseña por su cuenta: los secretos bloqueados siguen cifrados hasta que los desbloqueas. Un escudo junto al nombre del libro muestra su estado: verde y cerrado si está desbloqueado, neutro si está bloqueado, tachado si nada lo protege. Haz clic para desbloquearlo o para ponerle una frase de contraseña. Copiar un comando de un libro bloqueado sigue funcionando, pero sus secretos salen cifrados, así que la copia te avisa de cuántos valores siguen cifrados. Haz clic en ese aviso para desbloquear el libro ahí mismo, y vuelve a copiar.",
      importing: (skipAllLabel) =>
        `Importar un \`.json\` con secretos funciona igual, con un atajo: si algún libro que ya desbloqueaste en esta sesión usa la frase de contraseña con la que se cifró ese archivo, se abre sin volver a pedírtela. Cuando llegan varios libros bloqueados a la vez (un zip, varios archivos, una importación desde la nube), cada aviso dice cuántos quedan, y **${skipAllLabel}** deja el resto cifrado.`,
      changing: (changeLabel) =>
        `Haz clic en un escudo desbloqueado para abrir **${changeLabel}**: escribe la frase de contraseña actual y luego la nueva dos veces. Todos los secretos de ese libro, incluida su copia en un archivo enlazado de la nube, se cifran de nuevo al momento. Los demás libros y los archivos ya exportados conservan la anterior.`,
      markdownWarning:
        "Las exportaciones a Markdown y texto plano también cifran el valor de un secreto, así que un comando que lo referencia incluye el texto cifrado en vez del valor real y no se puede ejecutar tal cual se exportó.",
    },
    blocks: {
      intro: (blockActionsLabel) =>
        `Los bloques son el contenido principal de un libro. Pasa el cursor sobre cualquier bloque para revelar sus controles: agarra el control de la izquierda para arrastrarlo a otro sitio, o abre el menú de **${blockActionsLabel}** de la derecha para insertar un bloque nuevo encima o debajo, duplicarlo o eliminarlo. Cada bloque tiene una anchura mínima que le impide encogerse hasta volverse ilegible.`,
      info: (infoLabel) =>
        `Elige **${infoLabel}** en ese menú para ver lo que contiene un bloque, calculado en el momento en que lo pides. Un valor que es cero, está vacío o no se puede calcular en ese momento muestra un guion, salvo los recuentos de problemas, donde 0 es la buena noticia. Haz clic en un recuento de referencias para ver cada bloque o variable que cuenta, y luego en un número para saltar allí. Haz clic en cualquier otro sitio o pulsa **Escape** para cerrarlo.`,
    },
    commandBlock: {
      intro:
        "Es un bloque que guarda un comando que quieras tener a mano. Tiene dos partes:",
      parts: `* **Vista previa** (siempre visible): el comando exactamente como se copiará. Haz clic en su botón de **Copiar** para enviarlo a tu portapapeles. Este botón se deshabilita si el comando está vacío.
* **Editor** (contraíble): donde escribes el comando. Usa el botón de flecha para ocultarlo cuando solo necesites la vista previa.`,
      multiline:
        "Los comandos pueden ocupar varias líneas, y el editor se puede scrollear hacia los lados cuando una línea es muy larga. El margen izquierdo marca la primera línea con `$` y numera las siguientes.",
      editorFeatures:
        "El editor es un editor de código completo. `Ctrl+F` busca texto, `Alt+Arriba` y `Alt+Abajo` mueven una línea, `Ctrl+Shift+K` la elimina, `Alt+Clic` añade otro cursor, etc.",
      language: (languages, commandPad) =>
        `El selector entre la vista previa y el editor elige el lenguaje con el que el editor resalta el comando: ${languages}. La elección nunca cambia lo que el comando *es*: se copia y se resuelve igual en todos los lenguajes.\n\n**${commandPad}**, el predeterminado, es el único que colorea las variables, los marcadores y las operaciones que referencias. El resto del texto queda sin color, salvo los pares de corchetes, llaves y paréntesis.`,
      longCommands: (showMoreLines) =>
        `Un comando muy largo no estira el bloque para siempre. Cuando una parte pasa su límite de altura se detiene ahí y se desvanece, con un control **${showMoreLines}** debajo. Haz clic para revelar el resto, y haz clic otra vez para volver a plegarlo. La vista previa y el editor se limitan por separado, así que puedes abrir uno sin abrir el otro.`,
      variablesTeaser:
        "Los bloques de comando se vuelven mucho más útiles con las **variables**, que rellenan las partes de un comando que cambian. Se explican un poco más adelante, en su propia sección.",
    },
    noteBlock: {
      intro:
        "Es un bloque de texto libre. Las notas se expanden a lo alto y a lo ancho mientras escribes.",
      copy: (copyNoteLabel) =>
        `Para copiar el texto de una nota tal como está escrito abre su menú de acciones del bloque y elige **${copyNoteLabel}**.`,
      styles: (heading, subheading, body) =>
        `Hay tres estilos de texto seleccionables al pasar el cursor: **${heading}** (grande, en negrita), **${subheading}** (mediano, acentuado) y **${body}** (la prosa por defecto).`,
      markdown: "Las notas soportan formato markdown:",
      markdownTable: `| Sintaxis | Resultado |
| --- | --- |
| \\**texto-en-negrita\\** | **texto-en-negrita** |
| \\_texto-en-cursiva\\_ | _texto-en-cursiva_ |
| \\~texto-tachado\\~ | ~texto-tachado~ |
| \\\`texto-de-código\\\` | \`texto-de-código\` |
| \\[enlace-con-etiqueta](\\https://example.com) | [enlace-con-etiqueta](https://example.com) |`,
      escapes:
        "Antepón una barra invertida (`\\`) a una marca de markdown para que se muestre literal en vez de aplicarse: escribir `\\**texto\\**` deja los asteriscos a la vista en lugar de poner el texto en negrita. Escapa los dos extremos de la marca, uno por uno, y ten en cuenta que dentro de un `código` no se escapa nada, porque ahí la barra invertida ya forma parte del contenido.",
      spellcheck: (spellcheckLabel) =>
        `Las notas se pueden corregir ortográficamente mientras las escribes. Haz **clic derecho** en cualquier parte del contenido del libro y activa **${spellcheckLabel}** en el menú.`,
      tables:
        "Las notas también soportan [tablas markdown al estilo GitHub](https://docs.github.com/es/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables): celdas separadas por barras `|`, con una fila de guiones debajo del encabezado. Haz clic en la nota de abajo para ver la sintaxis en bruto.",
      lists:
        "Las listas funcionan igual: empieza una línea con `*` o `-` para una viñeta, o con un número y un punto para un paso numerado. Sangra una línea para anidarla bajo el elemento anterior: Tab sangra cada línea seleccionada y Shift+Tab le quita un nivel. Cada elemento ocupa una sola línea, así que la lista termina en la primera línea que no empiece por un marcador.",
      noNesting:
        "Los estilos no se combinan: por ejemplo, negrita y cursiva no pueden mezclarse en las mismas palabras. Gana el estilo que empiece primero.",
      links:
        "Las URLs sueltas se detectan automáticamente y se convierten en enlaces clicables. Para abrir un enlace, mantén `Ctrl` y haz clic en él, o pasa el puntero por encima y haz clic en **Seguir enlace** en su tooltip.",
      wrapKeys:
        "Selecciona texto en una nota o en el nombre de una sección de variables y aparece encima una barra de formato, con negrita, cursiva, tachado, código en línea y listas numeradas o con viñetas, y un botón al final que borra todos los estilos de la selección. Pasa el puntero por un botón para ver su atajo. Un botón se resalta cuando la selección ya tiene ese estilo, y al pulsarlo se quita; se desactiva cuando la selección cubre solo parte de un texto con estilo, porque los estilos no se combinan. Con varias líneas seleccionadas, cada línea recibe su propio estilo. Escribir cualquier carácter de paréntesis (**(**, **[** o **{**) o comillas (**\"** o **'**) lo envuelve en ese par.",
      folding: (heading, subheading) =>
        `Un libro largo se lee mejor cuando puedes ocultar las partes que no necesitas. Un **${heading}** o **${subheading}** con bloques debajo muestra una flecha a su lado: haz clic en ella para plegar esos bloques y otra vez para volver a mostrarlos. Mientras está plegado, el título indica cuántos bloques oculta. Pruébalo aquí abajo:`,
      foldingExtent:
        "Un título pliega todo hasta el siguiente título, incluidos sus subtítulos. Un subtítulo pliega hasta el siguiente subtítulo o título. Un divisor justo antes del siguiente título queda a la vista, así que sigue separando las dos secciones.",
      foldingSubheadings: (collapseLabel) =>
        `Para plegar de una vez todos los subtítulos de un título, abre el menú de acciones del bloque del título y elige **${collapseLabel}**.`,
      pinnedHeadings:
        "En el espacio de trabajo, el título y el subtítulo que estás leyendo se quedan arriba en la pestaña mientras te desplazas por sus bloques. Haz clic en la flecha que aparece ahí para plegar la sección sin volver a subir, o en el texto para ir a donde empieza.",
      foldDemoHeading: "Respaldar un archivo",
      foldDemoSubheading: "Comprobar la copia",
      foldDemoNext: "Restaurar el archivo",
    },
    imageBlock: {
      intro:
        "Es un bloque que guarda una imagen: el diagrama de la arquitectura, una captura de la pantalla que deberías estar viendo, el panel del tablero que confirma que el despliegue salió bien, etc.",
      ways: (
        chooseLabel,
      ) => `* **Suéltala**: arrastra un archivo de imagen desde tu escritorio directamente sobre el bloque.
* **Pégala**: haz clic en el bloque y pulsa \`Ctrl+V\` con una imagen, o una dirección de imagen, en el portapapeles.
* **Elígela**: pulsa **${chooseLabel}** para abrir el explorador de archivos.
* **Enlázala**: escribe o pega una dirección \`http\` o \`https\` en la casilla de abajo del bloque.`,
      attachedVsLinked: (limit) =>
        `Una imagen adjunta debe pesar menos de **${limit}**. Una imagen puesta a través de un enlace solo la mostrará mientras esta siga alojada en internet.`,
      sizing:
        "Una imagen se muestra con su mismo tamaño, pero nunca por debajo de un mínimo legible ni más allá de lo que permite el bloque: una imagen diminuta se amplía, una enorme se reduce, y ninguna se deforma.",
      slideshow:
        "Cuando un libro tiene más de una imagen, la pantalla completa se convierte en un pase de diapositivas: las flechas fijas en los bordes izquierdo y derecho de la pantalla, o las teclas `Izquierda` y `Derecha`, recorren todas las imágenes del libro en el orden en que aparecen, y el contador indica en cuál estás. La tira de miniaturas de la parte inferior las muestra todas a la vez: haz clic en una para saltar directamente a ella, y desplaza la tira con la rueda del ratón cuando no caben todas. La página acompaña el recorrido y deja cada imagen en la parte superior de la pantalla, para que así al cerrar la pantalla completa te quedes justo en la última que miraste.",
      demoHint: (viewFullscreen, download, replace, remove) =>
        `Pasa el cursor sobre una imagen para revelar sus controles: **${viewFullscreen}** la abre sobre la página atenuada, y su menú de acciones tiene **${download}**, que guarda la foto en tu computadora, **${replace}**, que cambia la foto sin tocar el bloque, y **${remove}**, que lo vacía y devuelve la zona para soltar.`,
    },
    dividerBlock: {
      intro:
        "No es más que un separador visual. Se estira hasta igualar el ancho del bloque más ancho, lo que lo hace perfecto para dividir un libro en secciones.",
      demoNote: "Escribe aquí y observa cómo el divisor crece o se encoge.",
    },
    runbookBlock: {
      teaser: (embeddingSection, tabsSection) =>
        `Queda un bloque más: el bloque de runbook, que muestra otro runbook completo dentro de este. Está hecho de casi todo lo demás de CommandPad (variables, pestañas, tu biblioteca de runbooks), así que tiene su propia sección, **${embeddingSection}**, justo después de **${tabsSection}**. Sigue en orden. Cuando llegues habrás usado cada pieza de la que está hecho, y su demo se explicará sola.`,
      intro:
        "Un bloque de runbook muestra otro runbook dentro de este. Escribe una sola vez un procedimiento que repites en varios sitios, como un despliegue o una copia de seguridad, e incrústalo donde haga falta. Para elegir el runbook, usa el cuadro de la cabecera del bloque: lista tu biblioteca carpeta por carpeta. Al elegir una carpeta se abre, `..` sube un nivel y al elegir un runbook se incrusta y se escribe su ruta que sigue al runbook cuando lo renombras o lo mueves. También puedes escribir o pegar una ruta, o solo la etiqueta de un runbook, esté donde esté.",
      demoHint: (showVariables) =>
        `La primera pestaña es un runbook de versión que incrusta el runbook de despliegue de la segunda. Pulsa **${showVariables}** en la cabecera del bloque, cambia \`ENV\` de \`prod\` a \`dev\` y vuelve: los comandos incrustados lo siguen. Después edita un comando en la pestaña de despliegue y regresa a la primera. El cambio ya está ahí.`,
      overrides:
        "Un valor que fijas en el bloque es una sobrescritura. Pertenece a este bloque y nunca cambia el runbook incrustado, así que cada runbook que lo incrusta indica solo lo que cambia. Puede referenciar las variables de este runbook o las del runbook incrustado, y la flecha a su lado la descarta. Mientras escribes una referencia, las sugerencias muestran primero las variables de este runbook y después las incrustadas, y la seleccionada indica el runbook del que viene.",
      readOnly: (open) =>
        `Los bloques incrustados son de solo lectura: puedes copiar un comando o ver una imagen, pero no editarlos. Para cambiar el propio runbook, pulsa **${open}**. Todos los runbooks que lo incrustan recogen el cambio, y renombrarlo no rompe el enlace.`,
      folding:
        "Los títulos de un runbook incrustado se pliegan igual que los tuyos, y también sus secciones de variables. Ese plegado es solo tuyo: parte de cómo se guardó el runbook y nunca lo cambia.",
      cloud: (local, signIn, refresh) =>
        `El runbook también puede estar en la nube. Cambia **${local}** por un proveedor y escribe la ruta del archivo, como \`ops/deploy.json\`. Con la sesión iniciada, la caja sugiere lo que hay en la carpeta escrita hasta ahora: elegir una carpeta la abre, \`..\` sube un nivel y elegir un archivo lo carga. Pulsa \`Ctrl+Space\` para volver a listar la carpeta. Incrustarlo lee el archivo, no lo importa, y **${refresh}** lo vuelve a leer. Mientras no hayas iniciado sesión, el bloque espera a que pulses **${signIn}**.`,
      secrets: (unlock) =>
        `Si el runbook incrustado tiene secretos cifrados, pulsa el escudo de advertencia de su cabecera (**${unlock}**) e introduce su frase de contraseña. Basta una vez por sesión.`,
      limits:
        "Los runbooks incrustados pueden anidarse unos pocos niveles, y uno que acabaría incrustándose a sí mismo se muestra una sola vez. Las exportaciones a Markdown y texto escriben los bloques incrustados en su lugar, con tus sobrescrituras aplicadas.",
      demoDeployTitle: "Desplegar la API",
      demoReleaseTitle: "Versión 2.4",
    },
    multiSelect: {
      intro:
        "Mantén `Shift` y haz clic en bloques para construir una selección. También puedes mantener `Shift` y arrastrar el ratón sobre los bloques para seleccionarlos con un lazo. Lazar bloques ya seleccionados los deselecciona.",
      menuAction: (selectLabel) =>
        `Sin el teclado, elige **${selectLabel}** en el menú de acciones de un bloque para añadirlo a la selección, y vuelve a elegirlo para quitarlo.`,
      actions: `* **Arrastra** el control de cualquier bloque seleccionado para mover todos los bloques seleccionados juntos, conservando el orden relativo.
* **Duplicar**: \`Ctrl+D\` duplica el grupo completo, insertado después del último bloque seleccionado.
* **Eliminar**: \`Del\` elimina el grupo completo.`,
      clear:
        "Pulsa `Escape` o haz clic fuera de los controles de bloque para limpiar la selección.",
    },
    readMode: {
      intro: (readLabel) =>
        `El modo lectura bloquea la edición, no la navegación. Haz clic en **${readLabel}** al final de la cabecera para activarlo:`,
      rules: `* Todos los editores de comandos se contraen y no pueden expandirse.
* El texto de bloques y notas no puede editarse.
* La estructura de bloques no puede cambiarse (sin agregar, eliminar ni reordenar).
* Los valores de las variables sí pueden cambiarse.
* Los libros sí pueden abrirse.
* Las carpetas de la biblioteca sí pueden descargarse como zip.
* Los enlaces se pueden abrir con un clic directo.
* Las imágenes se abren a pantalla completa con un clic.`,
      persisted:
        "Este modo forma parte de tus preferencias guardadas, así que recargar la app te mantiene en modo lectura.",
      exit: (editLabel, shortcut) =>
        `Haz clic en **${editLabel}** para volver al modo edición, o pulsa \`${shortcut}\` para cambiar en cualquier sentido.`,
    },
    export: {
      intro: (fileLabel, exportLabel, shortcut) =>
        `Elige **${exportLabel}** en el menú **${fileLabel}**, o pulsa \`${shortcut}\`, para abrir el selector de formato.`,
      formats: `* **JSON**: el espacio de trabajo completo (variables y bloques). Puede reimportarse.
* **Markdown**: un archivo \`.md\` legible con títulos, subtítulos, divisores, comandos resueltos e imágenes.
* **Texto plano**: el mismo contenido que Markdown, guardado como \`.txt\`.`,
      saveDialog:
        "En navegadores compatibles se abre un diálogo nativo de guardado para elegir nombre y carpeta. En los demás, el archivo se descarga directamente.",
      copyMarkdown: (copyMarkdownLabel) =>
        `También puedes hacer clic derecho dentro de un libro y elegir **${copyMarkdownLabel}** para evitar pasar por el proceso de exportación. Esta opción te permite copiar el contenido de un libro listo para pegarlo en un chat, un ticket o un documento.`,
    },
    cloudExport: {
      intro: (exportLabel, importLabel) =>
        `**${exportLabel}** e **${importLabel}** pueden ir directamente a OneDrive o Google Drive, no solo a este dispositivo. El diálogo se vuelve a abrir con el destino y el formato que usaste la última vez ya seleccionados.`,
      switchProvider:
        "Mientras exploras la nube, el nombre del proveedor en el título del diálogo es un **selector**: haz clic en él para cambiar entre proveedores.",
      overwrite:
        "Si la carpeta de destino ya tiene un archivo con el mismo nombre, la exportación se detiene y te pide confirmación antes de reemplazarlo.",
    },
    cloudLinkedSync: {
      intro: (shortcut) =>
        `Un libro que importas desde la nube queda **vinculado** al archivo del que vino. Tus ediciones se guardan en el navegador mientras escribes y llegan al archivo de la nube solo cuando guardas: pulsa \`${shortcut}\` o haz clic en el **icono de la nube** junto al libro. Así, quienes trabajan en el mismo archivo nunca ven los cambios a medio escribir de los demás. Exportar un libro como **JSON** lo vincula igual.`,
      localSave: (shortcut) =>
        `Un libro sin vincular siempre está guardado en el navegador, así que \`${shortcut}\` solo confirma que no queda nada por guardar.`,
      syncBadge: (runbooksTitle) =>
        `El icono de la nube junto a un libro vinculado en la lista de **${runbooksTitle}** muestra cómo está: una marca cuando el archivo de la nube está al día, una flecha hacia arriba cuando hay cambios sin guardar, un indicador giratorio mientras guarda y una nube tachada si cerraste sesión. Haz clic en él para guardar, iniciar sesión o reintentar.`,
      conflicts: (keepMine) =>
        `Al guardar, primero se lee el archivo de la nube. Si nadie más lo guardó desde la última vez que lo hiciste tú, se escriben tus cambios. Si solo cambió la copia de la nube, se trae esa. Si cambiaron las dos, se abre una **comparación lado a lado** con la copia de la nube a la izquierda y la tuya a la derecha. Edita tu lado para quedarte con lo que quieras de ambas (la flecha junto a un cambio copia la versión de la nube) y haz clic en **${keepMine}**, o quédate con la versión de la nube y descarta la tuya.`,
      stopSyncing: (stopSyncingLabel) =>
        `**${stopSyncingLabel}** (en el menú de tres puntos del libro) rompe el vínculo sin tocar ninguna de las dos copias.`,
    },
    cloudFileManagement: {
      folders:
        "Los libros en la nube pueden vivir en carpetas: haz clic en una para abrirla y en un archivo para importarlo. Los botones de **flecha** y la ruta sobre la lista te mueven entre las carpetas que visitaste. Al exportar, el destino se elige igual, con un botón de **nueva carpeta**.",
      search:
        "La **barra de búsqueda** revisa la carpeta **CommandPad** entera, no solo la que tengas abierta, y muestra la ruta de cada resultado.",
      actions: (rename, edit, duplicate, download, deleteLabel) =>
        `El menú de **tres puntos** de una fila tiene **${rename}**, **${edit}**, **${duplicate}**, **${download}** y **${deleteLabel}**.`,
      multiSelect:
        "Las filas se seleccionan como los archivos de un explorador. Haz clic en una fila para seleccionarla, en el **círculo** de su izquierda para sumarla o quitarla de la selección, `Ctrl`+clic para lo mismo en cualquier punto de la fila y `Shift`+clic para tomar todo lo que hay entre la última fila que tocaste y esta. El círculo de la cabecera suma o quita las filas que estén listadas, y hacer clic en el espacio vacío bajo las filas vacía la selección.",
      bulkActions:
        "Con dos o más filas seleccionadas, una acción del menú se aplica a toda la selección, e importar, duplicar, descargar o eliminar esa cantidad de elementos te pide confirmación primero, enumerando exactamente lo que va a tocar. Una sola fila sigue actuando con un clic.",
      editFile:
        "**Editar** abre el JSON del archivo en el sitio, así que un arreglo rápido ya no implica importar, cambiar y volver a exportar. Tiene que seguir siendo JSON válido para guardarse.",
      recycleBin:
        "Un archivo o carpeta eliminado no se pierde para siempre: los proveedores de nube lo mueven primero a una _Papelera de reciclaje_.",
    },
    aiAgent: {
      intro:
        "Un runbook no es más que JSON, así que puedes pedirle uno a un asistente de IA. Copia el prompt de abajo y dáselo a tu asistente como instrucción permanente. A partir de ahí solo describes la tarea y pegas el JSON que te devuelva.",
      promptLanguage:
        "El prompt es una especificación, por eso se queda en inglés. Tú puedes hablarle al asistente, y pedirle el runbook, en el idioma que prefieras.",
      updates:
        "Crece con la aplicación: cada bloque, campo u operación que se añade acaba también aquí, así que vuelve a copiarlo después de cada actualización. Y revisa lo que escriba tu agente antes de ejecutarlo, igual que harías con cualquier script que te pasen.",
    },
    settings: {
      intro: (fileLabel, settingsLabel, shortcut) =>
        `La configuración reúne las preferencias que afectan a toda la app. Ábrela con **${settingsLabel}** en el menú **${fileLabel}**, o pulsa \`${shortcut}\`. Un cambio se aplica al momento y se recuerda en este navegador.`,
      categories: (
        appearanceLabel,
        editorLabel,
        keyboardLabel,
        workspaceLabel,
        resetAllLabel,
        resetLabel,
      ) =>
        `Elige una categoría a la izquierda:
* **${appearanceLabel}**: el tema claro u oscuro, o el que usa tu dispositivo, y el idioma de la interfaz.
* **${editorLabel}**: el lenguaje con el que empieza un comando o una variable nuevos, el ancho de una tabulación, el prompt ${COMMAND_PROMPT_PREFIX} del editor de un comando, cuántas líneas muestra un comando largo antes de plegarse, cuántos títulos se quedan fijados arriba, cómo se reparte una fila de variable entre clave y valor, el corrector ortográfico de las notas, y el minimapa y el lado en el que se sitúa.
* **${keyboardLabel}**: todos los atajos, con buscador. Haz clic en un atajo, pulsa las teclas nuevas y luego \`Enter\` o la marca de verificación junto a ellas para quedártelas, o \`Escape\` o la cruz para cancelar. Si otra acción ya usa esas teclas, la app te dice cuál, y al aceptar pasan a la nueva. El menú de cada fila también quita un atajo o recupera su valor predeterminado, y **${resetAllLabel}** recupera todos los predeterminados.
* **${workspaceLabel}**: cuántos libros abiertos recientemente lista primero la apertura rápida. **${resetLabel}** borra de este navegador todas las pestañas, libros, variables y preferencias. No se puede deshacer, así que la app siempre te pide confirmación antes.`,
    },
    keyboardShortcuts: {
      intro: (binding, keyboardLabel) =>
        `Todos los atajos disponibles en la app, tal como los tienes: cambia cualquiera en la configuración, en **${keyboardLabel}**. Cada acción de la lista de comandos también se ejecuta por nombre, incluso las que aún no tienen atajo, como cambiar el tema: pulsa \`${binding}\` y elige una.`,
    },
    qa: {
      intro:
        "Respuestas rápidas a las preguntas que surgen con más frecuencia.",
      items: [
        {
          question: "¿Dónde se guardan mis datos?",
          answer:
            "Todo vive en tu navegador: las preferencias y los metadatos de pestañas en **localStorage** y el contenido de los libros en **IndexedDB**. Nada se envía a ningún servidor.",
        },
        {
          question: "¿Cómo respaldo un libro o lo llevo a otra máquina?",
          answer:
            "Expórtalo como **JSON** e importa el archivo en la otra máquina, o hazlo directamente a OneDrive o Google Drive y luego impórtalo desde ahí en la otra máquina. La exportación JSON contiene el espacio de trabajo completo (variables y bloques) y siempre puede reimportarse.",
        },
        {
          question: "¿Qué elimina exactamente Resetear el Espacio de Trabajo?",
          answer:
            "Todo: cada pestaña, cada libro de la biblioteca, cada variable y cada preferencia. Es un borrado completo del almacenamiento local de la app y no se puede deshacer, así que exporta antes lo que quieras salvar.",
        },
        {
          question: "¿Por qué parte de mi comando aparece resaltada en rojo?",
          answer:
            "Esa parte es una referencia sin resolver: no existe ninguna variable con esa clave (las claves distinguen mayúsculas de minúsculas), o a un marcador `{;nombre}` no se le dio valor.",
        },
        {
          question: "¿Las variables secretas están cifradas?",
          answer:
            "Solo si pones una frase de contraseña a ese libro, desde su icono de escudo en la biblioteca. Marcar una variable como secreta siempre la oculta en pantalla; sin una frase de contraseña, el valor se sigue guardando en texto plano.",
        },
        {
          question:
            "¿Por qué la exportación descarga directamente en vez de preguntar dónde guardar?",
          answer:
            "El diálogo nativo de guardado usa la File System Access API, disponible en navegadores basados en Chromium (Chrome, Edge, Brave). Los navegadores sin ella recurren a una descarga directa.",
        },
        {
          question: "¿Puedo agregar otro idioma a la interfaz?",
          answer:
            "Sí, mediante una contribución al proyecto. Cada idioma es un único archivo de catálogo, así que agregar uno involucra un simple cambio de datos.",
        },
      ],
    },
  },
};
