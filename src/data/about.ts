// Contenido de "Sobre mí" (ES y EN).
import type { Texto } from '../i18n/utils';

export interface StackRow {
  category: Texto;  // nombre de la categoría
  items: string[];  // tecnologías (iguales en los dos idiomas)
}

// Bio: un objeto por párrafo, con su texto en cada idioma
export const bio: Texto[] = [
  {
    es: '¿Qué es ser Ingeniero Informático? Vivir y morir en la vida puede ser muerte en vida, las ilusiones son algo que no aguantan y quiero luchar por mi vida que dejar que el fuego se apague.',
    en: 'Placeholder paragraph 1: who you are. Where you come from, what you study (Computer Engineering) and what your current DevOps internship consists of.',
  },
  {
    es: 'Placeholder párrafo 2: qué te motiva. Qué te engancha del mundo de la infraestructura, la automatización y los sistemas. Por qué elegiste esta especialidad y no otra.',
    en: 'Placeholder paragraph 2: what motivates you. What draws you to the world of infrastructure, automation and systems. Why you chose this speciality.',
  },
  {
    es: 'Placeholder párrafo 3: qué buscas. Qué tipo de puesto, equipo o proyectos te interesan para tu primer empleo. Sé concreto y directo.',
    en: "Placeholder paragraph 3: what you're looking for. What kind of role, team or projects interest you for your first job. Be specific and direct.",
  },
];

// Stack técnico: un solo listado para los dos idiomas
export const stack: StackRow[] = [
  { category: { es: 'Contenedores', en: 'Containers' },                 items: ['Docker', 'Kubernetes'] },
  { category: 'CI/CD',                                                  items: ['GitHub Actions', 'GitLab CI', 'Jenkins'] },
  { category: 'IaC',                                                    items: ['Ansible'] },
  { category: { es: 'Monitorización', en: 'Monitoring' },               items: ['Grafana', 'Prometheus', 'Loki', 'Tempo'] },
  { category: 'Scripting',                                              items: ['Bash', 'Python', 'Java'] },
  { category: { es: 'SO / Redes', en: 'OS / Networking' },              items: ['Linux', 'TCP/IP', 'DNS'] },
  { category: { es: 'Control de versiones', en: 'Version control' },   items: ['Git'] },
];
