/* Asepsia Total · comportamiento de la página
   Datos del negocio en un solo lugar: si cambia el número o el horario, se cambia aquí
   y en el texto de index.html. */
(function () {
  'use strict';

  var NEGOCIO = {
    whatsapp: '573152721115',
    // Horario por día de la semana (0 = domingo). Franjas en minutos desde la medianoche, hora de Colombia.
    // Lunes a sábado: 8:00 a. m. a 12:00 m. y 2:00 p. m. a 6:20 p. m. Domingos y festivos no se labora.
    horario: {
      0: [],
      1: [[480, 720], [840, 1100]],
      2: [[480, 720], [840, 1100]],
      3: [[480, 720], [840, 1100]],
      4: [[480, 720], [840, 1100]],
      5: [[480, 720], [840, 1100]],
      6: [[480, 720], [840, 1100]]
    }
  };

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var pantallaPequena = function () { return window.innerWidth <= 760; };

  /* ---------- Enlaces de WhatsApp ---------- */
  function enlaceWhatsApp(texto) {
    return 'https://wa.me/' + NEGOCIO.whatsapp + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = enlaceWhatsApp(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Menú en pantallas pequeñas ---------- */
  var botonMenu = document.querySelector('[data-boton-menu]');
  var menu = document.querySelector('[data-menu]');
  var cabeceraMenu = document.querySelector('[data-cabecera]');
  function cerrarMenu() {
    if (!menu || !botonMenu) return;
    menu.classList.remove('abierto');
    if (cabeceraMenu) cabeceraMenu.classList.remove('menu-abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
  }
  if (botonMenu && menu) {
    botonMenu.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      if (cabeceraMenu) cabeceraMenu.classList.toggle('menu-abierto', abierto);
      botonMenu.setAttribute('aria-expanded', String(abierto));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) cerrarMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) {
        cerrarMenu();
        botonMenu.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('abierto') && !e.target.closest('[data-menu]') && !e.target.closest('[data-boton-menu]')) cerrarMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) cerrarMenu();
    });
  }

  /* ---------- Cabecera: transparente sobre la foto, blanca al bajar ---------- */
  var cabecera = document.querySelector('[data-cabecera]');
  function fondoCabecera() {
    if (cabecera) cabecera.classList.toggle('solida', window.scrollY > 60);
  }
  window.addEventListener('scroll', fondoCabecera, { passive: true });
  fondoCabecera();

  /* ---------- Aparición suave de las secciones al bajar ---------- */
  // Los elementos que entran juntos (por ejemplo, una fila de tarjetas) aparecen uno tras otro.
  var revelables = document.querySelectorAll('.revelar');
  var sinMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !sinMovimiento) {
    var observadorRevelar = new IntersectionObserver(function (entradas) {
      var orden = 0;
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var el = entrada.target;
        el.style.setProperty('--i', String(Math.min(orden++, 5)));
        el.classList.add('visible');
        observadorRevelar.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    revelables.forEach(function (el) { observadorRevelar.observe(el); });
  } else {
    revelables.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Sección actual en el menú ---------- */
  if (menu && 'IntersectionObserver' in window) {
    var enlacesMenu = {};
    menu.querySelectorAll('a[href^="#"]:not(.boton)').forEach(function (a) {
      enlacesMenu[a.getAttribute('href').slice(1)] = a;
    });
    var marcarActual = function (id) {
      Object.keys(enlacesMenu).forEach(function (k) {
        if (k === id) enlacesMenu[k].setAttribute('aria-current', 'true');
        else enlacesMenu[k].removeAttribute('aria-current');
      });
    };
    var observadorMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) marcarActual(entrada.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(function (s) { observadorMenu.observe(s); });
  }

  /* ---------- Hora de Colombia y festivos ---------- */
  // Colombia usa UTC-5 todo el año, sin horario de verano.
  function ahoraEnColombia() {
    var t = new Date(Date.now() - 5 * 3600 * 1000);
    return {
      y: t.getUTCFullYear(),
      mes: t.getUTCMonth() + 1,
      dia: t.getUTCDate(),
      semana: t.getUTCDay(),
      minutos: t.getUTCHours() * 60 + t.getUTCMinutes()
    };
  }

  // Domingo de Pascua (algoritmo anónimo gregoriano), en milisegundos UTC.
  function pascua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(y, mes - 1, dia);
  }

  // Festivos de Colombia (Ley 51 de 1983): fijos, trasladados al lunes y los que dependen de la Pascua.
  var cacheFestivos = {};
  function festivosDe(y) {
    if (cacheFestivos[y]) return cacheFestivos[y];
    var DIA = 86400000;
    var clave = function (ms) { return new Date(ms).toISOString().slice(0, 10); };
    var alLunes = function (ms) {
      var s = new Date(ms).getUTCDay();
      return s === 1 ? ms : ms + ((8 - s) % 7) * DIA;
    };
    var lista = {};
    [[1, 1], [5, 1], [7, 20], [8, 7], [12, 8], [12, 25]].forEach(function (f) {
      lista[clave(Date.UTC(y, f[0] - 1, f[1]))] = true;
    });
    [[1, 6], [3, 19], [6, 29], [8, 15], [10, 12], [11, 1], [11, 11]].forEach(function (f) {
      lista[clave(alLunes(Date.UTC(y, f[0] - 1, f[1])))] = true;
    });
    var p = pascua(y);
    lista[clave(p - 3 * DIA)] = true;            // Jueves Santo
    lista[clave(p - 2 * DIA)] = true;            // Viernes Santo
    lista[clave(alLunes(p + 39 * DIA))] = true;  // Ascensión
    lista[clave(alLunes(p + 60 * DIA))] = true;  // Corpus Christi
    lista[clave(alLunes(p + 68 * DIA))] = true;  // Sagrado Corazón
    cacheFestivos[y] = lista;
    return lista;
  }
  function esFestivo(y, mes, dia) {
    var ms = Date.UTC(y, mes - 1, dia);
    return !!festivosDe(y)[new Date(ms).toISOString().slice(0, 10)];
  }

  function formatoHora(min) {
    var h = Math.floor(min / 60), m = String(min % 60).padStart(2, '0');
    if (h === 12 && m === '00') return '12:00 m.';
    if (h === 0) return '12:' + m + ' a. m.';
    if (h < 12) return h + ':' + m + ' a. m.';
    if (h === 12) return '12:' + m + ' p. m.';
    return (h - 12) + ':' + m + ' p. m.';
  }

  // Los festivos el almacén no abre: cuentan como un domingo.
  function franjasDe(y, mes, dia, semana) {
    return esFestivo(y, mes, dia) ? [] : NEGOCIO.horario[semana];
  }

  function estadoDelAlmacen(ahora) {
    var franjas = franjasDe(ahora.y, ahora.mes, ahora.dia, ahora.semana);
    var festivoHoy = NEGOCIO.horario[ahora.semana].length > 0 && !franjas.length;
    for (var i = 0; i < franjas.length; i++) {
      var abre = franjas[i][0], cierra = franjas[i][1];
      if (ahora.minutos >= abre && ahora.minutos < cierra) {
        return { clase: 'estado--abierto', texto: 'Abierto ahora · cierra a las ' + formatoHora(cierra) };
      }
      if (ahora.minutos < abre) {
        return { clase: 'estado--cerrado', texto: 'Cerrado ahora · abre hoy a las ' + formatoHora(abre) };
      }
    }
    var prefijo = festivoHoy ? 'Hoy es festivo, cerrado' : 'Cerrado ahora';
    for (var k = 1; k <= 7; k++) {
      var fecha = new Date(Date.UTC(ahora.y, ahora.mes - 1, ahora.dia + k));
      var s = fecha.getUTCDay();
      var siguientes = franjasDe(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, fecha.getUTCDate(), s);
      if (!siguientes.length) continue;
      var cuando = k === 1 ? 'mañana' : 'el ' + DIAS[s];
      return { clase: 'estado--cerrado', texto: prefijo + ' · abre ' + cuando + ' a las ' + formatoHora(siguientes[0][0]) };
    }
    return { clase: 'estado--cerrado', texto: prefijo };
  }

  var estados = document.querySelectorAll('[data-estado]');
  var horario = document.querySelector('[data-horario]');
  function pintarEstado() {
    var ahora = ahoraEnColombia();
    var e = estadoDelAlmacen(ahora);
    estados.forEach(function (estado) {
      estado.classList.remove('estado--abierto', 'estado--cerrado');
      estado.classList.add(e.clase);
      estado.querySelector('[data-estado-texto]').textContent = e.texto;
      estado.hidden = false;
    });
    if (horario) {
      // Un festivo resalta la fila «Domingos y festivos», que es la que rige ese día.
      var festivo = esFestivo(ahora.y, ahora.mes, ahora.dia);
      horario.querySelectorAll('[data-dias]').forEach(function (fila) {
        var dias = fila.getAttribute('data-dias').split(' ');
        var esHoy = festivo ? fila.hasAttribute('data-festivos') : dias.indexOf(String(ahora.semana)) !== -1;
        fila.classList.toggle('hoy', esHoy);
      });
    }
  }
  pintarEstado();
  setInterval(pintarEstado, 60000);

  /* ---------- Volumen calculado, compartido con «¿Cómo está el agua?» y el piscinero ---------- */
  var volumenPiscina = '';
  var oyentesVolumen = [];
  function avisarVolumen(texto) {
    if (texto === volumenPiscina) return;
    volumenPiscina = texto;
    oyentesVolumen.forEach(function (fn) { fn(); });
  }

  /* ---------- Calculadora de volumen de la piscina ---------- */
  var calculadora = document.querySelector('[data-calculadora]');
  if (calculadora) {
    var campos = {
      largo: calculadora.querySelector('#largo'),
      ancho: calculadora.querySelector('#ancho'),
      bajo: calculadora.querySelector('#bajo'),
      hondo: calculadora.querySelector('#hondo')
    };
    var NOMBRES = { largo: 'el largo', ancho: 'el ancho', bajo: 'la parte baja', hondo: 'la parte honda' };
    var MAXIMOS = { largo: 60, ancho: 30, bajo: 5, hondo: 5 };
    var resultado = calculadora.querySelector('[data-resultado]');
    var enviar = calculadora.querySelector('[data-enviar-medidas]');
    var mensajeInicial = resultado.textContent;
    var textoInicialWa = enviar.getAttribute('data-wa');
    var numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });

    var leer = function (input) {
      // Acepta "7,5", "7.5", "7,5 m" o "7,5 metros".
      var t = input.value.trim().toLowerCase().replace(/\s+/g, '').replace(/(m|mt|mts|metros?)\.?$/, '').replace(',', '.');
      if (t === '') return null;
      var n = Number(t);
      return isFinite(n) && n > 0 ? n : NaN;
    };

    var calcular = function () {
      var valores = {}, error = '', completos = true;
      Object.keys(campos).forEach(function (clave) {
        var v = leer(campos[clave]);
        var caja = campos[clave].parentNode;
        var malo = (v !== null && isNaN(v)) || (v > MAXIMOS[clave]);
        caja.classList.toggle('con-error', !!malo);
        campos[clave].setAttribute('aria-invalid', malo ? 'true' : 'false');
        if (malo && !error) {
          error = isNaN(v)
            ? 'Revise ' + NOMBRES[clave] + ': escriba solo el número en metros, por ejemplo 7,5.'
            : 'Revise ' + NOMBRES[clave] + ': parece muy grande para una piscina. Escríbalo en metros.';
        }
        if (v === null || isNaN(v)) completos = false;
        valores[clave] = v;
      });

      if (error || !completos) {
        resultado.textContent = error || mensajeInicial;
        enviar.href = enlaceWhatsApp(textoInicialWa);
        avisarVolumen('');
        return;
      }

      var m3 = valores.largo * valores.ancho * (valores.bajo + valores.hondo) / 2;
      var litros = Math.round(m3 * 10) * 100;
      var m3Texto = new Intl.NumberFormat('es-CO', { maximumFractionDigits: m3 >= 100 ? 0 : 1 }).format(m3);
      var litrosTexto = new Intl.NumberFormat('es-CO').format(litros);

      resultado.textContent = '';
      resultado.append('Su piscina tiene unos ');
      var fuerte = document.createElement('strong');
      fuerte.textContent = m3Texto + ' m³';
      resultado.append(fuerte, ', es decir, unos ' + litrosTexto + ' litros de agua.');

      var mensaje = 'Hola, mi piscina mide ' + numero.format(valores.largo) + ' m de largo por ' +
        numero.format(valores.ancho) + ' m de ancho, con profundidad de ' + numero.format(valores.bajo) +
        ' m a ' + numero.format(valores.hondo) + ' m. Son unos ' + m3Texto + ' m³ (' + litrosTexto +
        ' litros). ¿Qué producto y qué cantidad me recomiendan?';
      enviar.href = enlaceWhatsApp(mensaje);
      avisarVolumen(m3Texto + ' m³ (' + litrosTexto + ' litros)');
    };

    calculadora.addEventListener('input', calcular);
    calculadora.addEventListener('submit', function (e) {
      e.preventDefault();
      calcular();
    });
  }

  /* ---------- ¿Cómo está el agua? ---------- */
  // Solo orienta la pregunta: las dosis las da el almacén por WhatsApp.
  var agua = document.querySelector('[data-agua]');
  if (agua) {
    var ESTADOS_AGUA = {
      verde: {
        texto: 'El agua verde casi siempre es señal de algas. Cuéntenos desde cuándo está así y el tamaño de la piscina: le decimos qué producto usar y cuánto, o le conseguimos un piscinero.',
        pregunta: 'Hola, el agua de mi piscina está verde.'
      },
      turbia: {
        texto: 'El agua turbia puede venir del filtro, del pH o de que le falte cloro. Con unas preguntas le recomendamos qué hacer.',
        pregunta: 'Hola, el agua de mi piscina está turbia o lechosa.'
      },
      olor: {
        texto: 'Ese olor no siempre quiere decir que tenga demasiado cloro. Pregúntenos antes de echarle más producto.',
        pregunta: 'Hola, el agua de mi piscina huele fuerte a cloro o irrita los ojos.'
      },
      clara: {
        texto: 'Para que siga así necesita cloro de forma constante, y más con el calor de Mariquita. Le decimos qué presentación le rinde.',
        pregunta: 'Hola, el agua de mi piscina está clara y quiero mantenerla así.'
      }
    };
    var opcionesAgua = agua.querySelectorAll('[data-agua-opcion]');
    var textoAgua = agua.querySelector('[data-agua-texto]');
    var enlaceAgua = agua.querySelector('[data-agua-wa]');
    var estadoAgua = null;

    var pintarAgua = function () {
      if (!estadoAgua) return;
      var e = ESTADOS_AGUA[estadoAgua];
      textoAgua.textContent = e.texto;
      var mensaje = e.pregunta + (volumenPiscina ? ' La piscina tiene unos ' + volumenPiscina + '.' : '') + ' ¿Qué me recomiendan?';
      enlaceAgua.href = enlaceWhatsApp(mensaje);
    };

    opcionesAgua.forEach(function (boton) {
      boton.addEventListener('click', function () {
        estadoAgua = boton.getAttribute('data-agua-opcion');
        opcionesAgua.forEach(function (b) { b.setAttribute('aria-pressed', String(b === boton)); });
        pintarAgua();
      });
    });
    oyentesVolumen.push(pintarAgua);
  }

  /* ---------- Solicitar piscinero ---------- */
  // No se elige día: la disponibilidad del piscinero la confirma el almacén por WhatsApp.
  var agenda = document.querySelector('[data-agenda]');
  if (agenda) {
    var inLugar = agenda.querySelector('[data-agenda-lugar]');
    var inPiscina = agenda.querySelector('[data-agenda-piscina]');
    var inNombre = agenda.querySelector('[data-agenda-nombre]');
    var enviarAgenda = agenda.querySelector('[data-agenda-enviar]');
    var piscinaAutomatica = '';

    var mensajeAgenda = function () {
      var marcado = agenda.querySelector('input[name="servicio"]:checked');
      var lineas = ['Hola, necesito un piscinero.'];
      if (marcado) lineas.push('- Servicio: ' + marcado.value);
      if (inLugar.value.trim()) lineas.push('- Lugar: ' + inLugar.value.trim());
      if (inPiscina.value.trim()) lineas.push('- Piscina: ' + inPiscina.value.trim());
      if (inNombre.value.trim()) lineas.push('- Nombre: ' + inNombre.value.trim());
      lineas.push('¿Me confirman cuándo puede ir el piscinero y el valor del servicio?');
      return lineas.join('\n');
    };

    var pintarAgenda = function () {
      enviarAgenda.href = enlaceWhatsApp(mensajeAgenda());
    };

    // Si la persona calculó el volumen y no ha escrito el tamaño, se pasa solo.
    oyentesVolumen.push(function () {
      if (!inPiscina.value.trim() || inPiscina.value === piscinaAutomatica) {
        piscinaAutomatica = volumenPiscina ? 'unos ' + volumenPiscina : '';
        inPiscina.value = piscinaAutomatica;
        pintarAgenda();
      }
    });

    agenda.addEventListener('input', pintarAgenda);
    agenda.addEventListener('change', pintarAgenda);
    agenda.addEventListener('submit', function (e) { e.preventDefault(); enviarAgenda.click(); });
    pintarAgenda();
  }

  /* ---------- Botón flotante de WhatsApp ---------- */
  // Aparece al bajar de la portada (allí ya están los botones de WhatsApp).
  // En el celular se esconde mientras se ve el formulario del piscinero, para no tapar su botón.
  var flotante = document.querySelector('[data-flotante]');
  var zonas = [document.querySelector('[data-agenda]')].filter(Boolean);
  if (flotante) {
    var revisarFlotante = function () {
      var alto = window.innerHeight;
      flotante.classList.toggle('mostrar', window.scrollY > alto * 0.45);
      var tapa = pantallaPequena() && zonas.some(function (z) {
        var r = z.getBoundingClientRect();
        return r.top < alto - 40 && r.bottom > 80;
      });
      flotante.classList.toggle('oculto-temp', tapa);
    };
    window.addEventListener('scroll', revisarFlotante, { passive: true });
    window.addEventListener('resize', revisarFlotante);
    revisarFlotante();
  }

  /* ---------- Pedido (carrito sin precios que se envía por WhatsApp) ---------- */
  // Cada tarjeta tiene «Agregar»; al agregarla cambia a un selector de cantidad.
  // El pedido se guarda en el navegador y se envía como un mensaje de WhatsApp.
  var CLAVE_PEDIDO = 'asepsia-pedido';
  var MAXIMO = 99;
  var GENERICAS = ['A granel', 'Accesorios', 'Aromas', 'Bolsas', 'Cepillos', 'Envases', 'Implementos', 'Traperos'];
  var dialogo = document.querySelector('[data-carrito]');
  var listaPedido = document.querySelector('[data-lista-pedido]');
  var vacioPedido = document.querySelector('[data-pedido-vacio]');
  var notaCaja = document.querySelector('[data-nota-caja]');
  var notaPedido = document.querySelector('[data-nota-pedido]');
  var enviarPedido = document.querySelector('[data-enviar-pedido]');
  var vaciarPedido = document.querySelector('[data-vaciar-pedido]');
  var botonCarrito = document.querySelector('.boton-carrito');
  var aviso = document.querySelector('[data-aviso-pedido]');
  var avisoTexto = document.querySelector('[data-aviso-texto]');
  var avisoBoton = aviso ? aviso.querySelector('button') : null;

  var limpio = function (t) { return (t || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(); };

  // Productos de la página, leídos de las tarjetas.
  var productos = {};
  document.querySelectorAll('.producto').forEach(function (tarjeta) {
    var boton = tarjeta.querySelector('[data-agregar]');
    if (!boton) return;
    var nombre = limpio(tarjeta.querySelector('.producto__nombre').textContent);
    var marca = limpio((tarjeta.querySelector('.producto__marca') || {}).textContent);
    var id = marca + ' | ' + nombre;
    var selector = document.createElement('div');
    selector.className = 'cantidad';
    selector.hidden = true;
    selector.innerHTML =
      '<button type="button" data-accion="menos"><svg aria-hidden="true"><use href="#i-menos"/></svg><span class="oculto">Quitar uno de ' + nombre + '</span></button>' +
      '<span class="cantidad__valor"><span data-valor>1</span><small>en el pedido</small></span>' +
      '<button type="button" data-accion="mas"><svg aria-hidden="true"><use href="#i-mas"/></svg><span class="oculto">Agregar otro de ' + nombre + '</span></button>';
    boton.parentNode.appendChild(selector);
    boton.setAttribute('aria-label', 'Agregar ' + nombre + ' al pedido');
    productos[id] = { id: id, nombre: nombre, marca: GENERICAS.indexOf(marca) === -1 ? marca : '', boton: boton, selector: selector };

    boton.addEventListener('click', function () {
      cambiar(id, 1);
      mostrarAviso(nombre);
      var mas = selector.querySelector('[data-accion="mas"]');
      if (mas) mas.focus();
    });
    selector.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var quedaba = cantidadDe(id);
      cambiar(id, b.getAttribute('data-accion') === 'mas' ? 1 : -1);
      if (quedaba === 1 && b.getAttribute('data-accion') === 'menos') boton.focus();
    });
  });

  var pedido = { items: [], nota: '' };
  try {
    var guardado = JSON.parse(localStorage.getItem(CLAVE_PEDIDO));
    if (guardado && Array.isArray(guardado.items)) {
      pedido.items = guardado.items.filter(function (i) {
        return i && productos[i.id] && Number(i.cant) >= 1;
      }).map(function (i) {
        return { id: i.id, cant: Math.min(MAXIMO, Math.floor(Number(i.cant))) };
      });
      pedido.nota = typeof guardado.nota === 'string' ? guardado.nota.slice(0, 400) : '';
    }
  } catch (e) { /* sin almacenamiento: el pedido vive solo en esta visita */ }

  function guardar() {
    try { localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido)); } catch (e) { /* nada */ }
  }
  function buscar(id) {
    for (var k = 0; k < pedido.items.length; k++) if (pedido.items[k].id === id) return pedido.items[k];
    return null;
  }
  function cantidadDe(id) { var i = buscar(id); return i ? i.cant : 0; }
  function unidades() { return pedido.items.reduce(function (t, i) { return t + i.cant; }, 0); }

  function cambiar(id, delta) {
    var item = buscar(id);
    if (!item && delta > 0) { item = { id: id, cant: 0 }; pedido.items.push(item); }
    if (!item) return;
    item.cant = Math.min(MAXIMO, item.cant + delta);
    if (item.cant <= 0) pedido.items.splice(pedido.items.indexOf(item), 1);
    guardar();
    pintarPedido();
    if (delta > 0 && botonCarrito) {
      botonCarrito.classList.remove('salto');
      void botonCarrito.offsetWidth;
      botonCarrito.classList.add('salto');
    }
  }

  function mensajePedido() {
    var lineas = ['Hola, quiero hacer este pedido:'];
    pedido.items.forEach(function (i) {
      var p = productos[i.id];
      lineas.push('- ' + i.cant + ' × ' + p.nombre + (p.marca ? ' (' + p.marca + ')' : ''));
    });
    var nota = limpio(pedido.nota);
    if (nota) lineas.push('Nota: ' + nota);
    lineas.push('¿Me confirman el precio y la disponibilidad?');
    return lineas.join('\n');
  }

  function filaPedido(item) {
    var p = productos[item.id];
    var li = document.createElement('li');
    li.setAttribute('data-id', item.id);
    li.innerHTML =
      '<span class="carrito__nombre"></span>' +
      '<div class="cantidad">' +
        '<button type="button" data-accion="menos"><svg aria-hidden="true"><use href="#i-menos"/></svg><span class="oculto"></span></button>' +
        '<span class="cantidad__valor" data-valor></span>' +
        '<button type="button" data-accion="mas"><svg aria-hidden="true"><use href="#i-mas"/></svg><span class="oculto"></span></button>' +
      '</div>' +
      '<button class="carrito__quitar" type="button" data-accion="quitar"><svg aria-hidden="true"><use href="#i-papelera"/></svg><span class="oculto"></span></button>';
    var n = li.querySelector('.carrito__nombre');
    n.textContent = p.nombre;
    if (p.marca) { var s = document.createElement('small'); s.textContent = p.marca; n.appendChild(s); }
    li.querySelector('[data-accion="menos"] .oculto').textContent = 'Quitar uno de ' + p.nombre;
    li.querySelector('[data-accion="mas"] .oculto').textContent = 'Agregar otro de ' + p.nombre;
    li.querySelector('[data-accion="quitar"] .oculto').textContent = 'Sacar ' + p.nombre + ' del pedido';
    li.querySelector('[data-valor]').textContent = item.cant;
    return li;
  }

  function pintarPedido() {
    var total = unidades();
    var hay = pedido.items.length > 0;
    document.querySelectorAll('[data-cuenta-carrito]').forEach(function (c) { c.textContent = total; });
    document.querySelectorAll('[data-cuenta-texto]').forEach(function (c) {
      c.textContent = total === 1 ? ' producto en su pedido' : ' productos en su pedido';
    });
    if (botonCarrito) botonCarrito.classList.toggle('tiene', hay);

    Object.keys(productos).forEach(function (id) {
      var p = productos[id];
      var cant = cantidadDe(id);
      p.boton.hidden = cant > 0;
      p.selector.hidden = cant === 0;
      p.selector.querySelector('[data-valor]').textContent = cant;
    });

    if (!listaPedido) return;
    // Conservar el foco en el mismo botón después de volver a dibujar la lista.
    var activo = document.activeElement;
    var foco = null;
    if (activo && listaPedido.contains(activo)) {
      var fila = activo.closest('li');
      foco = { id: fila && fila.getAttribute('data-id'), accion: activo.getAttribute('data-accion') };
    }
    listaPedido.innerHTML = '';
    pedido.items.forEach(function (i) { listaPedido.appendChild(filaPedido(i)); });
    vacioPedido.hidden = hay;
    listaPedido.hidden = !hay;
    if (notaCaja) notaCaja.hidden = !hay;
    if (foco) {
      var destino = null;
      listaPedido.querySelectorAll('li').forEach(function (li) {
        if (li.getAttribute('data-id') === foco.id) destino = li.querySelector('[data-accion="' + foco.accion + '"]');
      });
      if (!destino) destino = listaPedido.querySelector('[data-accion="quitar"]') || document.querySelector('[data-cerrar-carrito]');
      if (destino) destino.focus();
    }
    if (enviarPedido) {
      enviarPedido.href = enlaceWhatsApp(mensajePedido());
      if (hay) { enviarPedido.removeAttribute('aria-disabled'); enviarPedido.removeAttribute('tabindex'); }
      else { enviarPedido.setAttribute('aria-disabled', 'true'); enviarPedido.setAttribute('tabindex', '-1'); }
    }
    if (vaciarPedido) vaciarPedido.hidden = !hay;
  }

  // Un doble clic que borra una fila no debe borrar también la que sube a su lugar.
  var ultimaFilaQuitada = 0;
  if (listaPedido) {
    listaPedido.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-accion]');
      if (!b) return;
      if (Date.now() - ultimaFilaQuitada < 450) return;
      var id = b.closest('li').getAttribute('data-id');
      var accion = b.getAttribute('data-accion');
      var antes = pedido.items.length;
      if (accion === 'mas') cambiar(id, 1);
      else if (accion === 'menos') cambiar(id, -1);
      else cambiar(id, -cantidadDe(id));
      if (pedido.items.length < antes) ultimaFilaQuitada = Date.now();
    });
  }

  if (notaPedido) {
    notaPedido.value = pedido.nota;
    notaPedido.addEventListener('input', function () {
      pedido.nota = notaPedido.value.slice(0, 400);
      guardar();
      if (enviarPedido) enviarPedido.href = enlaceWhatsApp(mensajePedido());
    });
  }

  if (enviarPedido) {
    enviarPedido.addEventListener('click', function (e) {
      if (!pedido.items.length) { e.preventDefault(); return; }
      enviarPedido.href = enlaceWhatsApp(mensajePedido());
    });
  }

  var vaciarTiempo = null;
  if (vaciarPedido) {
    vaciarPedido.addEventListener('click', function () {
      if (!vaciarPedido.classList.contains('confirmar')) {
        vaciarPedido.classList.add('confirmar');
        vaciarPedido.textContent = '¿Seguro? Toque otra vez para vaciar';
        clearTimeout(vaciarTiempo);
        vaciarTiempo = setTimeout(restaurarVaciar, 3500);
        return;
      }
      restaurarVaciar();
      pedido.items = [];
      pedido.nota = '';
      if (notaPedido) notaPedido.value = '';
      guardar();
      pintarPedido();
      var cerrar = dialogo && dialogo.querySelector('.carrito__cerrar');
      if (cerrar) cerrar.focus();
    });
  }
  function restaurarVaciar() {
    clearTimeout(vaciarTiempo);
    if (!vaciarPedido) return;
    vaciarPedido.classList.remove('confirmar');
    vaciarPedido.textContent = 'Vaciar pedido';
  }

  // Abrir y cerrar el panel.
  var abridor = null;
  function abrirPedido(desde) {
    if (!dialogo) return;
    abridor = desde || null;
    ocultarAviso();
    cerrarMenu();
    if (typeof dialogo.showModal === 'function') { if (!dialogo.open) dialogo.showModal(); }
    else dialogo.setAttribute('open', '');
    document.body.classList.add('carrito-abierto');
  }
  function cerrarPedido() {
    if (!dialogo) return;
    if (typeof dialogo.close === 'function') dialogo.close();
    else { dialogo.removeAttribute('open'); alCerrar(); }
  }
  function alCerrar() {
    document.body.classList.remove('carrito-abierto');
    restaurarVaciar();
    if (abridor && document.contains(abridor) && !abridor.closest('[data-aviso-pedido]')) abridor.focus();
    else if (botonCarrito) botonCarrito.focus();
  }
  document.querySelectorAll('[data-abrir-carrito]').forEach(function (b) {
    b.addEventListener('click', function () { abrirPedido(b); });
  });
  if (dialogo) {
    dialogo.addEventListener('close', alCerrar);
    dialogo.addEventListener('click', function (e) {
      if (e.target === dialogo) { cerrarPedido(); return; }  // clic en el fondo oscuro
      var c = e.target.closest('[data-cerrar-carrito]');
      if (c) {
        cerrarPedido();
        if (c.tagName === 'A') { abridor = null; }
      }
    });
  }

  // Aviso corto al agregar desde una tarjeta.
  var avisoTiempo = null;
  function mostrarAviso(nombre) {
    if (!aviso) return;
    avisoTexto.textContent = 'Agregado al pedido: ' + nombre + '.';
    var anuncio = document.querySelector('[data-anuncio-pedido]');
    if (anuncio) anuncio.textContent = 'Agregado al pedido: ' + nombre + '. Lleva ' + unidades() + (unidades() === 1 ? ' producto.' : ' productos.');
    if (avisoBoton) avisoBoton.textContent = 'Ver pedido (' + unidades() + ')';
    aviso.classList.add('mostrar');
    if (flotante) flotante.classList.add('oculto-aviso');
    clearTimeout(avisoTiempo);
    avisoTiempo = setTimeout(ocultarAviso, 4200);
  }
  function ocultarAviso() {
    clearTimeout(avisoTiempo);
    if (aviso) aviso.classList.remove('mostrar');
    if (flotante) flotante.classList.remove('oculto-aviso');
  }
  if (aviso) {
    aviso.addEventListener('mouseenter', function () { clearTimeout(avisoTiempo); });
    aviso.addEventListener('mouseleave', function () { avisoTiempo = setTimeout(ocultarAviso, 2000); });
  }

  // Si el pedido cambia en otra pestaña, se actualiza aquí también.
  window.addEventListener('storage', function (e) {
    if (e.key !== CLAVE_PEDIDO) return;
    try {
      var otro = JSON.parse(e.newValue) || { items: [], nota: '' };
      pedido.items = (otro.items || []).filter(function (i) { return i && productos[i.id] && i.cant >= 1; });
      pedido.nota = otro.nota || '';
      if (notaPedido && document.activeElement !== notaPedido) notaPedido.value = pedido.nota;
      pintarPedido();
    } catch (err) { /* nada */ }
  });

  pintarPedido();

  /* ---------- Año del pie ---------- */
  document.querySelectorAll('[data-anio]').forEach(function (el) {
    el.textContent = String(ahoraEnColombia().y);
  });

  // Todo cargó bien: el aviso del <head> no devuelve la página al modo sin JS.
  window.asepsiaListo = true;
})();
