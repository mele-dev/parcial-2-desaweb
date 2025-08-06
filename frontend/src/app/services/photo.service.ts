import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo,
} from '@capacitor/camera';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  constructor() {}
  private readonly http = inject(HttpClient);

  async takePhoto(filename: string): Promise<FormData | void> {
    filename = filename.replace(/ /g, '-');
    const capturedPhoto = await Camera.getPhoto({
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera,
      quality: 100,
    });

    try {
      const response = await fetch(capturedPhoto.webPath!);
      const blob = await response.blob();
      const formData = new FormData();
      formData.append('file', blob, `${filename.toLowerCase()}.jpg`);
      return formData;
    } catch (e) {
      console.log('Error al sacar foto. ' + (e as Error).message);
      return;
    }
  }

  async hasProductPicture(productName: string): Promise<boolean> {
    try {
      productName = productName.replace(/ /g, '-');
      const blob = await firstValueFrom(
        this.http.get(
          `${environment.apiUrl}/products/${productName.toLowerCase()}/picture`,
          {
            responseType: 'blob',
          }
        )
      );
      const formData = new FormData();
      formData.append('file', blob, `${productName}.jpg`);
      return true;
    } catch (e) {
      console.error('Error al obtener la imagen:', e);
      return false;
    }
  }
}
