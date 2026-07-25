import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Obtener el token del localStorage
  const userData = localStorage.getItem('signupData');
  
  if (userData) {
    try {
      const parsedData = JSON.parse(userData);
      const token = parsedData.token;
      
      if (token) {
        // Clonar la petición y agregar el header de Authorization
        const clonedRequest = req.clone({
          setHeaders: {
            Authorization: `Token ${token}`
          }
        });
        
        console.log(' Token agregado a la petición:', req.url);
        return next(clonedRequest);
      }
    } catch (error) {
      console.error('Error al parsear userData:', error);
    }
  }
  
  // Si no hay token, continuar sin modificar
  console.log(' Petición sin token:', req.url);
  return next(req);
};
