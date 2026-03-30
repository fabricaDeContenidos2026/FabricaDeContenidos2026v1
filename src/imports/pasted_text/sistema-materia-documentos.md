1. ESTRUCTURA GENERAL
-------------------------------------

El sistema funciona dentro de una materia específica.

Al ingresar a una materia, el usuario (docente) verá un dashboard con los siguientes apartados:

- Revista
- Fichas didácticas
- Glosario
- Documentos

Cada apartado debe tener:
- Vista de contenido
- Botón visible de “Subir contenido”
- Sistema automático de procesamiento del archivo

-------------------------------------
2. EXPERIENCIA DE USUARIO (UX)
-------------------------------------

El sistema debe:

- Permitir subir archivos sin configuraciones complejas
- Traducir automáticamente los archivos en contenido visual estructurado
- Dar feedback inmediato (cargando, procesando, listo)
- Evitar pasos técnicos o configuraciones manuales

Interacción clave:
- Drag & drop + botón de carga
- Vista previa automática
- Confirmación de estructura detectada

-------------------------------------
3. APARTADO: REVISTA (MAQUETACIÓN EDITORIAL DINÁMICA)
-------------------------------------

Objetivo:
Transformar documentos (PDF o Word) en una revista digital estructurada automáticamente.

Funcionalidad:

- El usuario sube un archivo PDF o Word
- El sistema detecta títulos, subtítulos y bloques de texto
- Se mapean automáticamente a una plantilla editorial predefinida

Reglas de transformación:

- Los títulos del documento reemplazan los títulos de la plantilla
- Los párrafos reemplazan bloques de texto
- Las imágenes del documento se insertan en espacios visuales definidos

Diseño:

- Grid tipo revista (columnas)
- Tipografía jerárquica
- Bloques destacados (citas, imágenes, headers)

UI:

- Vista tipo páginas (como revista)
- Scroll vertical o paginación tipo flip

-------------------------------------
4. APARTADO: FICHAS DIDÁCTICAS
-------------------------------------

Objetivo:
Convertir imágenes en tarjetas educativas visuales.

Funcionalidad:

- Subida múltiple de imágenes (paquete)
- Cada imagen se convierte en una ficha

Cada ficha debe incluir:
- Imagen principal
- Espacio para título (editable o detectado si existe texto)
- Espacio para descripción (opcional)

Diseño:

- Grid de tarjetas
- Interacción tipo hover (zoom o expansión)
- Posibilidad de abrir en vista detallada

-------------------------------------
5. APARTADO: GLOSARIO
-------------------------------------

Objetivo:
Crear un glosario automático a partir de documentos.

Funcionalidad:

- Subida de PDFs
- El sistema detecta términos y definiciones

Reglas:

- Títulos → términos
- Párrafos → definiciones

UI:

- Lista alfabética
- Buscador
- Navegación rápida por letras

-------------------------------------
6. APARTADO: DOCUMENTOS
-------------------------------------

Objetivo:
Almacenamiento y visualización simple de archivos PDF.

Funcionalidad:

- Subir múltiples PDFs
- Visualización directa dentro de la plataforma

UI:

- Lista o grid de documentos
- Vista previa (miniatura)
- Visor embebido al hacer click

-------------------------------------
7. SISTEMA DE CARGA (UPLOAD SYSTEM)
-------------------------------------

Cada apartado debe tener:

- Botón: “Subir archivo”
- Zona drag & drop
- Indicador de formato permitido:
  - Revista → PDF / Word
  - Fichas → imágenes
  - Glosario → PDF
  - Documentos → PDF

Proceso:

1. Usuario sube archivo
2. Sistema procesa automáticamente
3. Se adapta al formato correspondiente
4. Se guarda y muestra en la interfaz

Estados:

- Cargando
- Procesando
- Error (archivo no compatible)
- Éxito

-------------------------------------
8. ALMACENAMIENTO Y ORGANIZACIÓN
-------------------------------------

- Los archivos quedan asociados a la materia
- Se pueden eliminar o reemplazar
- Se mantienen persistentes

-------------------------------------
9. DISEÑO VISUAL
-------------------------------------

Debe sentirse:

- Editorial (tipo revista)
- Educativo
- Limpio y estructurado

Uso de:

- Grid system
- Tarjetas
- Espacios en blanco
- Jerarquía tipográfica clara

-------------------------------------
10. DESARROLLO (FRONTEND)
-------------------------------------

Generar:

- HTML estructurado por módulos
- CSS con grid y componentes reutilizables
- JavaScript que simule:
  - Carga de archivos
  - Transformación de contenido
  - Render dinámico

-------------------------------------
11. OUTPUT ESPERADO
-------------------------------------

El sistema debe entregar:

- Estructura UX clara
- Componentes definidos
- Flujo completo de uso
- Simulación funcional de carga y visualización
- Base lista para integración en otra plataforma

Todo debe funcionar como un sistema real, no como concepto.