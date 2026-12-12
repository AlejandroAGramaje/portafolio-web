// Datos de contacto (iguales en los dos idiomas). Se muestran tal cual en la página de contacto.
export const email    = 'alejandroagramaje@gmail.com';
export const github   = 'github.com/AlejandroAGramaje';  // sin https://
export const linkedin = '/in/alejandroagramaje/';         // ruta dentro de linkedin.com

// CV en PDF (ruta dentro de public/). OJO: public/cv.pdf aún no existe → el enlace da 404 hasta subirlo.
// Con null, el header no pinta el botón "CURRÍCULUM".
export const cv: string | null = '/cv.pdf';
