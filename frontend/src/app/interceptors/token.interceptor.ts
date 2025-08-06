import { HttpInterceptorFn } from '@angular/common/http';

export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return next(req);
  }
  const authenticatedReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(authenticatedReq);
};
