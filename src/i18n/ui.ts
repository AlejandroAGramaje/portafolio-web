export const defaultLang = 'es';

// Convención de claves: <página>.<elemento>[.<detalle>]
//   <página>.meta.title / .meta.description → <title> y meta description (BaseLayout)
//   <página>.title                          → h1 de un solo tono
//   <página>.title.solid / .title.outline   → h1 a dos tonos (parte sólida + contorno)
// Toda clave nueva va en `es` Y en `en`: t() solo acepta claves de `es`.
// Aquí solo va texto de interfaz; el contenido (bio, stack, experiencia...) vive en src/data/.

export const ui = {
  es: {
    // ── Navegación (Header) ──
    'nav.projects':   'PROYECTOS',
    'nav.about':      'SOBRE MÍ',
    'nav.experience': 'EXPERIENCIA',
    'nav.contact':    'CONTACTO',
    'nav.resume':     'CURRÍCULUM',
    'nav.switch':     'Ver en inglés',
    'nav.label':      'Navegación principal',

    // ── Inicio ──
    'home.meta.title':       'Alejandro Albert Gramaje — Portfolio',
    'home.meta.description': 'Portfolio de Alejandro Albert Gramaje, Ingeniería de Computadores.',
    'home.role':             'Graduado en Ingeniería Informática por la Universitat Politècnica de València',
    'home.code.label':       'Fragmento de código Rust que describe la arquitectura del sistema',

    // ── Sobre mí ── (el espacio entre palabras va al final de la parte sólida)
    'about.meta.title':       'Sobre mí — Alejandro Albert Gramaje',
    'about.meta.description': 'Sobre Alejandro Albert Gramaje — Ingeniería de Computadores.',
    'about.title.solid':      'SOBRE ',
    'about.title.outline':    'MÍ',
    'about.tagline.1':        'Ingeniería de Computadores',
    'about.tagline.2':        'Valencia, España',
    'about.bio':              'SOBRE MÍ',
    'about.stack':            'STACK TÉCNICO',

    // ── Experiencia ──
    'exp.meta.title':       'Experiencia — Alejandro Albert Gramaje',
    'exp.meta.description': 'Experiencia laboral, formación académica y certificaciones.',
    'exp.title.solid':      'EXPERI',
    'exp.title.outline':    'ENCIA',
    'exp.tagline.1':        'Construyendo sistemas fiables',
    'exp.tagline.2':        'e infraestructura que funciona.',
    'exp.tagline.3':        'La función manda.',
    'exp.education':        'FORMACIÓN',
    'exp.work':             'EXPERIENCIA LABORAL',
    'exp.certs':            'CERTIFICACIONES',
    'exp.inprogress':       'En curso',

    // ── Proyectos (listado) ──
    'proj.meta.title':       'Proyectos — Alejandro Albert Gramaje',
    'proj.meta.description': 'Proyectos de Alejandro Albert Gramaje — infraestructura, automatización y sistemas.',
    'proj.title.solid':      'PROYEC',
    'proj.title.outline':    'TOS',
    'proj.sub':              'Infraestructura · Automatización · Sistemas',
    'proj.empty':            'Los proyectos están en camino.',
    'proj.soon':             'Vuelve pronto.',
    'proj.more':             'SABER MÁS',
    'proj.github':           'GITHUB',
    'proj.demo':             'DEMO',
    // aria-label de los enlaces de cada tarjeta ({title} = nombre del proyecto).
    // Empiezan por el texto visible del enlace, para que la voz y el lector coincidan.
    'proj.more.label':       'Saber más sobre {title}',
    'proj.github.label':     'GitHub de {title}',
    'proj.demo.label':       'Demo de {title}',

    // ── Proyectos (página de detalle: moldes [...slug]) ──
    'article.back':   '← PROYECTOS',
    'article.subnav': 'EN ESTE PROYECTO',

    // ── Contacto ──
    'contact.meta.title':        'Contacto — Alejandro Albert Gramaje',
    'contact.meta.description':  'Ponte en contacto con Alejandro Albert Gramaje.',
    'contact.title.solid':       'CON',
    'contact.title.outline':     'TACTO',
    'contact.sub':               'Valencia, España · Abierto a trabajar',
    'contact.desc':              'Listo para construir algo funcional y bien hecho. Escríbeme o encuéntrame en:',
    'contact.card.email':        'EMAIL',
    'contact.card.github':       'GITHUB',
    'contact.card.linkedin':     'LINKEDIN',
    'contact.tag':               'FORMULARIO',
    'contact.name':              'NOMBRE',
    'contact.name.placeholder':  'Tu nombre',
    'contact.email':             'EMAIL',
    'contact.email.placeholder': 'Tu email',
    'contact.msg':               'MENSAJE',
    'contact.msg.placeholder':   'Escribe aquí...',
    'contact.send':              'ENVIAR',

    // ── 404 (página bilingüe: usa es y en a la vez) ──
    'notfound.sub':              'Página no encontrada',
    'notfound.meta.description': 'La página que buscas no existe.',
    'notfound.text':             'La página que buscas no existe o ha cambiado de sitio.',
    'notfound.back':             'VOLVER AL INICIO',
  },

  en: {
    // ── Nav (Header) ──
    'nav.projects':   'PROJECTS',
    'nav.about':      'ABOUT',
    'nav.experience': 'EXPERIENCE',
    'nav.contact':    'CONTACT',
    'nav.resume':     'RESUME',
    'nav.switch':     'View in Spanish',
    'nav.label':      'Main navigation',

    // ── Home ──
    'home.meta.title':       'Alejandro Albert Gramaje — Portfolio',
    'home.meta.description': 'Portfolio of Alejandro Albert Gramaje, Computer Engineering.',
    'home.role':             'Graduated in Computer Engineering from the Universitat Politècnica de València',
    'home.code.label':       'Rust code snippet describing the system architecture',

    // ── About ──
    'about.meta.title':       'About — Alejandro Albert Gramaje',
    'about.meta.description': 'About Alejandro Albert Gramaje — Computer Engineering.',
    'about.title.solid':      'AB',
    'about.title.outline':    'OUT',
    'about.tagline.1':        'Computer Engineering',
    'about.tagline.2':        'Valencia, Spain',
    'about.bio':              'ABOUT ME',
    'about.stack':            'TECH STACK',

    // ── Experience ──
    'exp.meta.title':       'Experience — Alejandro Albert Gramaje',
    'exp.meta.description': 'Work experience, education and certifications.',
    'exp.title.solid':      'EXPERI',
    'exp.title.outline':    'ENCE',
    'exp.tagline.1':        'Building reliable systems',
    'exp.tagline.2':        'and infrastructure that works.',
    'exp.tagline.3':        'Function rules.',
    'exp.education':        'EDUCATION',
    'exp.work':             'WORK EXPERIENCE',
    'exp.certs':            'CERTIFICATIONS',
    'exp.inprogress':       'In progress',

    // ── Projects (list) ──
    'proj.meta.title':       'Projects — Alejandro Albert Gramaje',
    'proj.meta.description': 'Projects by Alejandro Albert Gramaje — infrastructure, automation and systems.',
    'proj.title.solid':      'PROJ',
    'proj.title.outline':    'ECTS',
    'proj.sub':              'Infrastructure · Automation · Systems',
    'proj.empty':            'Projects are on their way.',
    'proj.soon':             'Check back soon.',
    'proj.more':             'LEARN MORE',
    'proj.github':           'GITHUB',
    'proj.demo':             'DEMO',
    'proj.more.label':       'Learn more about {title}',
    'proj.github.label':     'GitHub repository for {title}',
    'proj.demo.label':       'Demo of {title}',

    // ── Projects (detail page: [...slug] templates) ──
    'article.back':   '← PROJECTS',
    'article.subnav': 'IN THIS PROJECT',

    // ── Contact ──
    'contact.meta.title':        'Contact — Alejandro Albert Gramaje',
    'contact.meta.description':  'Get in touch with Alejandro Albert Gramaje.',
    'contact.title.solid':       'CON',
    'contact.title.outline':     'TACT',
    'contact.sub':               'Valencia, Spain · Open to work',
    'contact.desc':              'Ready to build something solid and functional. Write to me or find me at:',
    'contact.card.email':        'EMAIL',
    'contact.card.github':       'GITHUB',
    'contact.card.linkedin':     'LINKEDIN',
    'contact.tag':               'FORM',
    'contact.name':              'NAME',
    'contact.name.placeholder':  'Your name',
    'contact.email':             'EMAIL',
    'contact.email.placeholder': 'Your email',
    'contact.msg':               'MESSAGE',
    'contact.msg.placeholder':   'Write here...',
    'contact.send':              'SEND',

    // ── 404 ──
    'notfound.sub':              'Page not found',
    'notfound.meta.description': 'The page you are looking for does not exist.',
    'notfound.text':             "The page you are looking for doesn't exist or has moved.",
    'notfound.back':             'BACK TO HOME',
  },
} as const;
