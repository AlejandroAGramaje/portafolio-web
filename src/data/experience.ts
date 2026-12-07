// Contenido de "Experiencia" (ES y EN).
import type { Texto } from '../i18n/utils';

export interface Education {
  institution: Texto;
  degree: Texto;
  location: Texto;
  inProgress: boolean;  // muestra la etiqueta "En curso"
}

export interface Work {
  year: string;
  title: Texto;
  company: string;
  description: Texto;
  tags: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  id: string;   // id de la credencial (se muestra junto al emisor)
  url: string;  // enlace de verificación
}

const UPV = 'Universitat Politècnica de València';

export const education: Education[] = [
  {
    institution: UPV,
    degree: {
      es: 'Máster Universitario en Tecnologías, Sistemas y Redes de Comunicaciones',
      en: "Master's Degree in Communications Technologies, Systems and Networks",
    },
    location: { es: 'Valencia, España', en: 'Valencia, Spain' },
    inProgress: true,
  },
  {
    institution: UPV,
    degree: { es: 'Grado en Ingeniería Informática', en: "Bachelor's in Computer Science" },
    location: { es: 'Alcoy, España', en: 'Alcoy, Spain' },
    inProgress: false,
  },
];

export const workExperience: Work[] = [
  {
    year: '2026',
    title: { es: 'Prácticas DevOps', en: 'DevOps Internship' },
    company: 'DISID',
    description: {
      es: 'Prácticas centradas en la creación y el mantenimiento de pipelines de CI/CD en GitLab y en el uso de Kamal para el despliegue de orquestadores.',
      en: 'Internship focused on building and maintaining GitLab CI/CD pipelines and using Kamal to deploy orchestrators.',
    },
    tags: ['Docker', 'Kubernetes', 'Linux', 'CI/CD', 'Bash', 'Git', 'GitLab', 'Grafana'],
  },
];

export const certifications: Certification[] = [
  {
    name: 'Fundamentals of Deep Learning',
    issuer: 'NVIDIA',
    id: 'qZEVf93WQ-SbOAtPV1hckQ',
    url: 'https://learn.nvidia.com/certificates?id=qZEVf93WQ-SbOAtPV1hckQ',
  },
  {
    name: 'Python Essentials 1',
    issuer: 'Cisco',
    id: 'c722787d-5149-4754-8000-8dcb7a8bf765',
    url: 'https://www.credly.com/badges/c722787d-5149-4754-8000-8dcb7a8bf765',
  },
  {
    name: 'Python Essentials 2',
    issuer: 'Cisco',
    id: 'ade7a9fd-32df-4eb3-a534-38a63d82a884',
    url: 'https://www.credly.com/badges/ade7a9fd-32df-4eb3-a534-38a63d82a884',
  },
  {
    name: 'Kubernetes CKAD with Tests',
    issuer: 'Udemy',
    id: 'UC-f50d4567-87f3-487a-9c95-f5cd894e6c8e',
    url: 'https://www.udemy.com/certificate/UC-f50d4567-87f3-487a-9c95-f5cd894e6c8e/',
  },
  {
    name: 'AWS Cloud Quest: Cloud Practitioner',
    issuer: 'Amazon Web Services',
    id: 'fefd256d-dde4-4a54-8c4d-d8c4fa0274b0',
    url: 'https://www.credly.com/badges/fefd256d-dde4-4a54-8c4d-d8c4fa0274b0',
  },
];
