const es = {
  flight: "Vuelos", stay: "Alojamientos", car: "Carros",
  hero: "Encuentra tu próximo viaje por Colombia",
  origin: "Origen", destination: "Destino", date: "Fecha", any: "Cualquiera", search: "Buscar",
  login: "Iniciar sesión", register: "Crear cuenta", logout: "Salir", name: "Nombre", email: "Correo", password: "Contraseña (mínimo 8 caracteres)",
  accountType: "Tipo de cuenta", user: "Viajero", provider: "Proveedor de viajes", admin: "Administrador",
  myBookings: "Mis reservas", panel: "Mi oferta", adminPanel: "Administración",
  noResults: "No hay resultados para esta búsqueda.", book: "Reservar", from: "Desde", to: "Hasta",
  quantity: "Cantidad", perSeat: "por persona", perNight: "por noche", perDay: "por día", loginToBook: "Inicia sesión como viajero para reservar",
  cancel: "Cancelar", confirmed: "Confirmada", cancelled: "Cancelada", noBookings: "Aún no hay reservas.", noPayment: "Esta versión no realiza cobros.",
  publish: "Publicar oferta", title: "Título", type: "Tipo", price: "Precio (COP)", units: "Cupos / unidades", offers: "Ofertas publicadas", remove: "Retirar",
  pendingNotice: "Tu cuenta de proveedor está pendiente de aprobación por un administrador.",
  users: "Usuarios", bookings: "Reservas", status: "Estado", active: "Activa", pending: "Pendiente", disabled: "Deshabilitada", enable: "Aprobar / activar", disable: "Deshabilitar",
  assistant: "Asistente de viajes", ask: "Ej: vuelos de Bogotá a Cartagena", send: "Enviar", thinking: "Buscando…", basicMode: "Modo básico (sin IA)",
  assistantHelp: "Dime si buscas vuelos, alojamiento o carro, y en qué ciudad.", found: "Esto es lo que encontré:",
  destinations: "A dónde ir", staysFrom: "Alojamiento desde", carsFrom: "Carro desde", sure: "¿Confirmas esta acción?", skip: "Saltar al contenido", author: "Autor", license: "Licencia", source: "Ver original", loginTitle: "Qué bueno verte de nuevo", loginText: "Ingresa para reservar y gestionar tus viajes.", show: "Mostrar", hide: "Ocultar", createProvider: "¿Ofreces servicios de viaje?", userHint: "Busca y reserva viajes", providerHint: "Publica tus ofertas", plainPassword: "Contraseña", passwordHint: "Mínimo 8 caracteres.", providerNote: "Un administrador debe aprobar tu cuenta antes de que puedas publicar.", browse: "¿Qué necesitas?", fromPrice: "Desde", deals: "Vuelos más económicos", seeAll: "Ver todos", askTitle: "¿No sabes a dónde ir?", askText: "Cuéntale al asistente de viajes qué buscas y te muestra las ofertas publicadas.", providerTitle: "¿Ofreces servicios de viaje?", providerText: "Publica tus vuelos, alojamientos o carros. Un administrador revisa tu cuenta antes de activarla.", providerCta: "Registrarme como proveedor", role: "Rol", actions: "Acciones", approve: "Aprobar", reject: "Rechazar", provide: "Proveedor", all: "Todas", newOffer: "Nueva oferta", changePhoto: "Cambiar foto", customer: "Cliente", offer: "Oferta", dates: "Fechas", upcoming: "Próximos viajes", history: "Historial", total: "Total", booking: "Reserva", findTrip: "Buscar un viaje", noUpcoming: "No tienes viajes próximos.", cheapest: "Más económico", results: "resultados", offeredBy: "Ofrecido por", hello: "¡Hola! ¿Qué estás buscando?", examples: "Vuelos de Bogotá a Cartagena|Hotel en Medellín|Carro en Santa Marta", welcome: "Tu próximo viaje por Colombia empieza aquí.", noAccount: "¿No tienes cuenta?", haveAccount: "¿Ya tienes cuenta?", sales: "Ventas confirmadas", pendingProviders: "Por aprobar", noOffers: "Aún no tienes ofertas. Publica la primera con el formulario.", tagline: "Vuelos, alojamientos y carros en un solo lugar.", photo: "Foto del alojamiento (JPG, PNG o WebP, máx. 3 MB)", savePhoto: "Guardar foto", badPhoto: "La foto debe ser JPG, PNG o WebP de máximo 3 MB, y solo para alojamientos.", illustrative: "Foto ilustrativa", credits: "Créditos de fotos", cropped: "Fotos redimensionadas y recortadas para su presentación.", close: "Cerrar", ok: "Listo.", invalid: "Revisa los datos ingresados.", emailTaken: "Ese correo ya está registrado.", badLogin: "Correo o contraseña incorrectos.",
  unavailable: "No hay disponibilidad para esas fechas.", forbidden: "No tienes permiso para hacer eso.", tooMany: "Demasiados intentos. Espera unos minutos.",
};

const en: typeof es = {
  flight: "Flights", stay: "Stays", car: "Cars",
  hero: "Find your next trip around Colombia",
  origin: "Origin", destination: "Destination", date: "Date", any: "Any", search: "Search",
  login: "Log in", register: "Sign up", logout: "Log out", name: "Name", email: "Email", password: "Password (at least 8 characters)",
  accountType: "Account type", user: "Traveller", provider: "Travel provider", admin: "Administrator",
  myBookings: "My bookings", panel: "My offers", adminPanel: "Admin",
  noResults: "No results for this search.", book: "Book", from: "From", to: "To",
  quantity: "Quantity", perSeat: "per person", perNight: "per night", perDay: "per day", loginToBook: "Log in as a traveller to book",
  cancel: "Cancel", confirmed: "Confirmed", cancelled: "Cancelled", noBookings: "No bookings yet.", noPayment: "This version does not charge you.",
  publish: "Publish offer", title: "Title", type: "Type", price: "Price (COP)", units: "Seats / units", offers: "Published offers", remove: "Remove",
  pendingNotice: "Your provider account is waiting for an administrator's approval.",
  users: "Users", bookings: "Bookings", status: "Status", active: "Active", pending: "Pending", disabled: "Disabled", enable: "Approve / enable", disable: "Disable",
  assistant: "Travel assistant", ask: "E.g. flights from Bogotá to Cartagena", send: "Send", thinking: "Searching…", basicMode: "Basic mode (no AI)",
  assistantHelp: "Tell me whether you need flights, a stay or a car, and in which city.", found: "Here is what I found:",
  destinations: "Where to go", staysFrom: "Stays from", carsFrom: "Cars from", sure: "Confirm this action?", skip: "Skip to content", author: "Author", license: "License", source: "View original", loginTitle: "Welcome back", loginText: "Log in to book and manage your trips.", show: "Show", hide: "Hide", createProvider: "Do you offer travel services?", userHint: "Search and book trips", providerHint: "Publish your offers", plainPassword: "Password", passwordHint: "At least 8 characters.", providerNote: "An administrator must approve your account before you can publish.", browse: "What do you need?", fromPrice: "From", deals: "Lowest-priced flights", seeAll: "See all", askTitle: "Not sure where to go?", askText: "Tell the travel assistant what you need and it shows the published offers.", providerTitle: "Do you offer travel services?", providerText: "Publish your flights, stays or cars. An administrator reviews your account before activating it.", providerCta: "Sign up as a provider", role: "Role", actions: "Actions", approve: "Approve", reject: "Reject", provide: "Provider", all: "All", newOffer: "New offer", changePhoto: "Change photo", customer: "Customer", offer: "Offer", dates: "Dates", upcoming: "Upcoming trips", history: "History", total: "Total", booking: "Booking", findTrip: "Find a trip", noUpcoming: "You have no upcoming trips.", cheapest: "Lowest price", results: "results", offeredBy: "Offered by", hello: "Hi! What are you looking for?", examples: "Flights from Bogotá to Cartagena|Hotel in Medellín|Car in Santa Marta", welcome: "Your next trip around Colombia starts here.", noAccount: "No account yet?", haveAccount: "Already have an account?", sales: "Confirmed sales", pendingProviders: "Awaiting approval", noOffers: "No offers yet. Publish your first one with the form.", tagline: "Flights, stays and cars in one place.", photo: "Photo of the stay (JPG, PNG or WebP, up to 3 MB)", savePhoto: "Save photo", badPhoto: "The photo must be a JPG, PNG or WebP of up to 3 MB, and only for stays.", illustrative: "Illustrative photo", credits: "Photo credits", cropped: "Photos resized and cropped for display.", close: "Close", ok: "Done.", invalid: "Check the details you entered.", emailTaken: "That email is already registered.", badLogin: "Wrong email or password.",
  unavailable: "Not available for those dates.", forbidden: "You are not allowed to do that.", tooMany: "Too many attempts. Wait a few minutes.",
};

export const dictionaries = { es, en };
export type Lang = keyof typeof dictionaries;
export type Dictionary = typeof es;

export const money = (value: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);

export const day = (value: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "es" ? "es-CO" : "en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
