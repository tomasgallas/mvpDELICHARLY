# DeliCharly - Panel de Despacho Interno 🍕

DeliCharly es una aplicación web (Single Page Application) desarrollada con React y Vite, diseñada específicamente para gestionar el despacho de pedidos de una pizzería de manera interna. 

El sistema optimiza el flujo de trabajo entre la toma del pedido (vía WhatsApp) y la asignación a los repartidores, llevando además un control estricto de la caja y los pagos en efectivo.

## Características Principales

*   **Parseo Automático de Pedidos:** Permite pegar directamente el texto de un pedido de WhatsApp. El sistema procesa la información y extrae automáticamente los datos clave: número de pedido, cliente, dirección, teléfono, método de pago, costo de envío y total.
*   **Gestión de Despacho:** Asignación rápida de pedidos a repartidores disponibles.
*   **Generación de Mensajes de WhatsApp:** Crea un enlace automático (`wa.me`) con un mensaje formateado para enviar al repartidor, incluyendo advertencias importantes (por ejemplo, si el pago es en efectivo y debe cobrar, o si es transferencia y aún no se verificó el pago).
*   **Control de Caja de Repartidores (Rendición):** Lleva un registro del dinero en efectivo que acumula cada repartidor ("debe rendir") cuando se le asignan pedidos con pago en efectivo.
*   **Historial y Métricas (Cierre de Jornada):** Muestra el listado de todos los pedidos despachados en la sesión y calcula métricas clave: pedidos totales, caja de envíos recaudada y recaudación total de los productos.
*   **Diseño Premium y Responsivo:** Interfaz moderna, rápida y adaptable a dispositivos móviles, construida con Tailwind CSS y componentes visuales atractivos.

## Tecnologías Utilizadas

*   [React](https://react.dev/) (v19)
*   [Vite](https://vitejs.dev/) (Herramienta de construcción)
*   [Tailwind CSS](https://tailwindcss.com/) (v4 - Estilizado y diseño UI)
*   [Lucide React](https://lucide.dev/) (Iconografía)

## Requisitos Previos

Asegúrate de tener instalado [Node.js](https://nodejs.org/) (versión 18+ recomendada) en tu sistema.

## Instalación y Uso

1.  **Clonar el repositorio** e ir al directorio del proyecto:
    ```bash
    cd delicharly-app
    ```

2.  **Instalar las dependencias:**
    ```bash
    npm install
    ```

3.  **Ejecutar en entorno de desarrollo:**
    ```bash
    npm run dev
    ```
    El servidor se iniciará (por lo general en `http://localhost:5173`).

4.  **Construir para producción:**
    ```bash
    npm run build
    ```

## Flujo de Trabajo (Uso de la Aplicación)

1.  **Login:** Se accede con las credenciales del operador (pantalla de inicio simulada para seguridad básica de front-end).
2.  **Despacho:** 
    *   Copia el mensaje del pedido desde WhatsApp.
    *   Pégalo en el recuadro "Pegar Resumen del Pedido".
    *   El sistema generará un "ticket virtual" con la información detectada.
    *   Si es transferencia, puedes marcar "Confirmar acreditación en cuenta".
    *   Selecciona un repartidor en el menú desplegable.
    *   Haz clic en "Guardar y Generar WhatsApp".
    *   Se abrirá una opción para enviar las instrucciones directamente al repartidor por WhatsApp.
3.  **Repartidores:** Revisa quién tiene efectivo acumulado de los cobros en domicilio. Puedes "Saldar Caja" cuando el repartidor entregue el dinero.
4.  **Cierre:** Revisa el historial de pedidos del día, exporta la información o visualiza la recaudación total de la jornada.

## Estructura del Código

El proyecto concentra la lógica principal y la UI en el componente `App.jsx` (ubicado en `src/App.jsx`), utilizando estados de React (`useState`) para simular el comportamiento de una base de datos en tiempo real para repartidores y pedidos.
